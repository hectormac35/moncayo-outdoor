import "server-only";
import { cookies } from "next/headers";
import { llamarApi } from "@/lib/api-base";
import { productosDemo } from "@/lib/catalogo/datos-demo";
import type { DatosEnvio } from "@/lib/cuenta/validacion";
import { abrir, sellar } from "@/lib/sesion/cifrado";
import { opcionesCookie, type Sesion } from "@/lib/sesion/tipos";
import { costeEnvioDe, lineasParaApi, valorarLineas } from "./calculo";
import type { LineaSolicitada, Pedido, ResumenPedido } from "./tipos";

/** Detalle completo del último pedido hecho desde este navegador (para la confirmación). */
const COOKIE_ULTIMO = "moncayo_ultimo_pedido";
/** Lista de pedidos de demostración (sin API no hay dónde guardarlos). */
const COOKIE_DEMO = "moncayo_pedidos_demo";
const MAXIMO_PEDIDOS_DEMO = 10;
const TREINTA_DIAS = 30 * 24 * 60 * 60;

export type ResultadoPedido = { ok: true; pedido: Pedido } | { ok: false; error: string; sesionCaducada?: boolean };

interface PedidoCreadoApi {
  pedidoId: string;
  total: number;
  fechaCreacionUtc: string;
}
interface PedidoApi {
  pedidoId: string;
  clienteId: string;
  estado: string;
  total: number;
  fechaCreacionUtc: string;
  lineas: { productoId: string; nombreProducto: string; precioUnitario: number; cantidad: number; talla?: string | null; color?: string | null }[];
  /** Null en pedidos anteriores a que NexusCommerce guardara la dirección. */
  direccionEnvio?: DatosEnvio | null;
}

/**
 * Crea el pedido. Viaja qué producto, en qué talla y color, cuántas unidades y a dónde se envía:
 * el precio lo pone el servidor.
 * Con la API, el usuario sale del token y NexusCommerce lee los precios del catálogo.
 * En modo demo, el servidor de Next.js hace lo mismo con el catálogo de ejemplo.
 */
export async function crearPedido(sesion: Sesion, lineas: LineaSolicitada[], envio: DatosEnvio): Promise<ResultadoPedido> {
  // Precios y existencias del catálogo de ejemplo: sirven para el modo demo y para mostrar tallas y colores.
  const valoracion = valorarLineas(lineas, productosDemo);

  let pedido: Pedido;
  if (sesion.modo === "api" && sesion.tokens) {
    const respuesta = await llamarApi<PedidoCreadoApi>("/api/pedidos", {
      cuerpo: { lineas: lineasParaApi(lineas), direccionEnvio: envio },
      token: sesion.tokens.acceso,
    });
    if (!respuesta.ok) {
      if (respuesta.estado === 401) return { ok: false, error: "Tu sesión ha caducado. Vuelve a entrar.", sesionCaducada: true };
      if (respuesta.estado === 0) return { ok: false, error: "No se ha podido conectar con el servicio de pedidos. Tu carrito sigue intacto." };
      return { ok: false, error: respuesta.problema?.detail ?? "El servicio de pedidos ha rechazado el pedido." };
    }
    const subtotal = respuesta.datos.total;
    const coste = costeEnvioDe(subtotal);
    pedido = {
      id: respuesta.datos.pedidoId,
      fecha: respuesta.datos.fechaCreacionUtc,
      estado: "Pendiente",
      lineas: valoracion.ok ? valoracion.lineas : lineas.map((l) => ({ ...l, nombre: "Producto", precioUnitario: 0 })),
      subtotal,
      envio: coste,
      total: Math.round((subtotal + coste) * 100) / 100,
      datosEnvio: envio,
      modo: "api",
    };
  } else {
    if (!valoracion.ok) return { ok: false, error: valoracion.error };
    pedido = {
      id: crypto.randomUUID(),
      fecha: new Date().toISOString(),
      estado: "Pendiente",
      lineas: valoracion.lineas,
      subtotal: valoracion.subtotal,
      envio: valoracion.envio,
      total: valoracion.total,
      datosEnvio: envio,
      modo: "demo",
    };
    const anteriores = await listaDemoCompleta();
    const resumen: ResumenDemo = { id: pedido.id, fecha: pedido.fecha, estado: pedido.estado, total: pedido.total, usuarioId: sesion.usuario.id };
    (await cookies()).set(COOKIE_DEMO, await sellar({ pedidos: [resumen, ...anteriores].slice(0, MAXIMO_PEDIDOS_DEMO) }, TREINTA_DIAS), opcionesCookie(TREINTA_DIAS));
  }

  (await cookies()).set(COOKIE_ULTIMO, await sellar({ pedido, usuarioId: sesion.usuario.id }, TREINTA_DIAS), opcionesCookie(TREINTA_DIAS));
  return { ok: true, pedido };
}

/** Pedidos del usuario: de la API, o de la cookie de demostración. */
export async function listarPedidos(sesion: Sesion): Promise<{ pedidos: ResumenPedido[]; error?: string }> {
  if (sesion.modo === "api" && sesion.tokens) {
    const respuesta = await llamarApi<PedidoApi[]>("/api/pedidos", { token: sesion.tokens.acceso });
    if (!respuesta.ok) return { pedidos: [], error: "No se han podido cargar tus pedidos ahora mismo." };
    return {
      pedidos: respuesta.datos
        .map((p) => ({ id: p.pedidoId, fecha: p.fechaCreacionUtc, estado: p.estado, total: p.total + costeEnvioDe(p.total) }))
        .sort((a, b) => b.fecha.localeCompare(a.fecha)),
    };
  }
  return { pedidos: await listaDemo(sesion.usuario.id) };
}

/** Un pedido concreto. Con la API, los importes y líneas salen de NexusCommerce. */
export async function obtenerPedido(sesion: Sesion, id: string): Promise<Pedido | null> {
  const ultimo = await abrir<{ pedido: Pedido; usuarioId: string }>((await cookies()).get(COOKIE_ULTIMO)?.value);
  const local = ultimo?.usuarioId === sesion.usuario.id && ultimo.pedido.id === id ? ultimo.pedido : null;

  if (sesion.modo === "api" && sesion.tokens) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const respuesta = await llamarApi<PedidoApi>(`/api/pedidos/${id}`, { token: sesion.tokens.acceso });
    if (!respuesta.ok) return null;
    const p = respuesta.datos;
    const envio = costeEnvioDe(p.total);
    return {
      id: p.pedidoId,
      fecha: p.fechaCreacionUtc,
      estado: p.estado,
      // NexusCommerce guarda talla, color y dirección. Los pedidos antiguos no los tienen:
      // para esos se usa lo que quedó en este navegador, si es el mismo pedido.
      lineas: p.lineas.some((l) => l.talla || l.color) || !local
        ? p.lineas.map((l) => ({ productoId: l.productoId, nombre: l.nombreProducto, precioUnitario: l.precioUnitario, cantidad: l.cantidad, talla: l.talla ?? null, color: l.color ?? null }))
        : local.lineas,
      subtotal: p.total,
      envio,
      total: Math.round((p.total + envio) * 100) / 100,
      datosEnvio: p.direccionEnvio ?? local?.datosEnvio ?? null,
      modo: "api",
    };
  }

  if (local) return local;
  const resumen = (await listaDemo(sesion.usuario.id)).find((p) => p.id === id);
  return resumen ? { ...resumen, lineas: [], subtotal: resumen.total, envio: 0, datosEnvio: null, modo: "demo" } : null;
}

type ResumenDemo = ResumenPedido & { usuarioId: string };

async function listaDemoCompleta(): Promise<ResumenDemo[]> {
  const datos = await abrir<{ pedidos: ResumenDemo[] }>((await cookies()).get(COOKIE_DEMO)?.value);
  return datos?.pedidos ?? [];
}

/** Solo los pedidos de este usuario: en un mismo navegador puede entrar más de una cuenta de demo. */
async function listaDemo(usuarioId: string): Promise<ResumenPedido[]> {
  return (await listaDemoCompleta())
    .filter((p) => p.usuarioId === usuarioId)
    .map(({ id, fecha, estado, total }) => ({ id, fecha, estado, total }));
}
