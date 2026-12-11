/**
 * Acceso al catálogo desde el servidor de Next.js.
 *
 * Con NEXUS_API_URL definida (por ejemplo, http://localhost:5080, el gateway de
 * NexusCommerce) los datos salen de la API real. Sin ella, o si la API no responde,
 * la tienda usa los datos de ejemplo: así la web publicada funciona siempre.
 */
import { cacheLife } from "next/cache";
import { buscarLocal, calcularFiltros, filtroAQuery } from "./busqueda-local";
import { productosDemo } from "./datos-demo";
import type {
  ConOrigen,
  FiltroBusqueda,
  FiltrosCatalogo,
  PaginaResultado,
  Producto,
} from "./tipos";

const TIEMPO_ESPERA_MS = 3000;

function urlApi(): string | null {
  const url = process.env.NEXUS_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

/** null = no hay API configurada o no ha respondido bien: se usa el modo demo. */
async function pedirJson<T>(ruta: string): Promise<{ estado: number; datos: T | null } | null> {
  const base = urlApi();
  if (!base) return null;

  try {
    const respuesta = await fetch(`${base}${ruta}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIEMPO_ESPERA_MS),
    });

    if (respuesta.status === 404) return { estado: 404, datos: null };
    if (!respuesta.ok) {
      console.warn(`[catálogo] La API respondió ${respuesta.status} en ${ruta}; se usan datos de demo.`);
      return null;
    }

    return { estado: respuesta.status, datos: (await respuesta.json()) as T };
  } catch (error) {
    console.warn(`[catálogo] No se pudo conectar con la API (${ruta}); se usan datos de demo.`, error);
    return null;
  }
}

export async function buscarProductos(
  filtro: FiltroBusqueda,
): Promise<ConOrigen<PaginaResultado<Producto>>> {
  "use cache";
  cacheLife("minutes");

  const respuesta = await pedirJson<PaginaResultado<Producto>>(
    `/api/catalogo/productos/buscar${filtroAQuery(filtro)}`,
  );

  if (respuesta?.datos) return { datos: respuesta.datos, origen: "api" };

  return { datos: buscarLocal(productosDemo, filtro), origen: "demo" };
}

export async function obtenerProductoPorSlug(
  slug: string,
): Promise<ConOrigen<Producto | null>> {
  "use cache";
  cacheLife("minutes");

  const respuesta = await pedirJson<Producto>(
    `/api/catalogo/productos/slug/${encodeURIComponent(slug)}`,
  );

  if (respuesta) return { datos: respuesta.datos, origen: "api" };

  return {
    datos: productosDemo.find((producto) => producto.slug === slug) ?? null,
    origen: "demo",
  };
}

export async function obtenerFiltros(): Promise<ConOrigen<FiltrosCatalogo>> {
  "use cache";
  cacheLife("minutes");

  const respuesta = await pedirJson<FiltrosCatalogo>("/api/catalogo/filtros");

  if (respuesta?.datos) return { datos: respuesta.datos, origen: "api" };

  return { datos: calcularFiltros(productosDemo), origen: "demo" };
}

/** Slugs para generar las fichas en el build (las nuevas se generan al visitarlas). */
export function slugsDeEjemplo(): string[] {
  return productosDemo.map((producto) => producto.slug);
}
