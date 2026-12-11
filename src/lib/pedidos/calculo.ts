import { CANTIDAD_MAXIMA_POR_LINEA, COSTE_ENVIO, UMBRAL_ENVIO_GRATIS } from "@/lib/carrito/logica";
import type { Producto } from "@/lib/catalogo/tipos";
import type { LineaPedido, LineaSolicitada } from "./tipos";

const MAXIMO_LINEAS = 30;

/** Lee las líneas que manda el navegador y descarta cualquier cosa que no tenga la forma esperada. */
export function leerLineas(json: unknown): LineaSolicitada[] | null {
  let valor: unknown = json;
  if (typeof json === "string") {
    try {
      valor = JSON.parse(json);
    } catch {
      return null;
    }
  }
  if (!Array.isArray(valor) || valor.length === 0 || valor.length > MAXIMO_LINEAS) return null;

  const lineas: LineaSolicitada[] = [];
  for (const elemento of valor) {
    if (typeof elemento !== "object" || elemento === null) return null;
    const { productoId, talla, color, cantidad } = elemento as Record<string, unknown>;
    if (typeof productoId !== "string" || !/^[0-9a-f-]{36}$/i.test(productoId)) return null;
    if (!Number.isInteger(cantidad) || (cantidad as number) < 1 || (cantidad as number) > CANTIDAD_MAXIMA_POR_LINEA) return null;
    const textoOpcional = (v: unknown) => (typeof v === "string" && v.length <= 40 ? v : v == null ? null : undefined);
    const tallaLeida = textoOpcional(talla);
    const colorLeido = textoOpcional(color);
    if (tallaLeida === undefined || colorLeido === undefined) return null;
    lineas.push({ productoId, talla: tallaLeida, color: colorLeido, cantidad: cantidad as number });
  }
  return lineas;
}

/**
 * Líneas tal y como las espera el servicio de pedidos: una por variante (producto, talla y color).
 * Si la misma variante aparece dos veces, se suman las unidades. El precio nunca viaja.
 */
export function lineasParaApi(lineas: LineaSolicitada[]): LineaSolicitada[] {
  const variantes = new Map<string, LineaSolicitada>();
  for (const linea of lineas) {
    const clave = JSON.stringify([linea.productoId, linea.talla, linea.color]);
    const existente = variantes.get(clave);
    variantes.set(clave, existente ? { ...existente, cantidad: existente.cantidad + linea.cantidad } : { ...linea });
  }
  return [...variantes.values()];
}

export function costeEnvioDe(subtotal: number): number {
  return subtotal >= UMBRAL_ENVIO_GRATIS ? 0 : COSTE_ENVIO;
}

/**
 * Pone nombre y precio a cada línea con los datos del catálogo, como hace el servicio de pedidos:
 * el precio que diga el navegador no cuenta. Falla si un producto no existe o está agotado.
 */
export function valorarLineas(
  lineas: LineaSolicitada[],
  catalogo: Producto[],
): { ok: true; lineas: LineaPedido[]; subtotal: number; envio: number; total: number } | { ok: false; error: string } {
  const valoradas: LineaPedido[] = [];
  let centimos = 0;

  for (const linea of lineas) {
    const producto = catalogo.find((p) => p.id === linea.productoId);
    if (!producto) return { ok: false, error: "Uno de los productos del carrito ya no existe." };
    if (!producto.tieneStock) return { ok: false, error: `${producto.nombre} está agotado.` };
    if (linea.talla && !producto.tallas.includes(linea.talla)) return { ok: false, error: `${producto.nombre} no tiene la talla ${linea.talla}.` };
    if (linea.color && producto.colores.length && !producto.colores.includes(linea.color)) return { ok: false, error: `${producto.nombre} no tiene el color ${linea.color}.` };

    valoradas.push({ ...linea, nombre: producto.nombre, precioUnitario: producto.precio });
    centimos += Math.round(producto.precio * 100) * linea.cantidad;
  }

  const subtotal = centimos / 100;
  const envio = costeEnvioDe(subtotal);
  return { ok: true, lineas: valoradas, subtotal, envio, total: Math.round((subtotal + envio) * 100) / 100 };
}
