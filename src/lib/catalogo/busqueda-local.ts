/**
 * Búsqueda y filtros en memoria para el modo demo.
 * Reproducen las reglas de la API de NexusCommerce para que la tienda
 * se comporte igual con datos de ejemplo que con la API real.
 */
import {
  GENEROS,
  ORDENES,
  TAMANO_PAGINA_MAXIMO,
  TAMANO_PAGINA_POR_DEFECTO,
  type FiltroBusqueda,
  type FiltrosCatalogo,
  type Genero,
  type Orden,
  type PaginaResultado,
  type Producto,
} from "./tipos";

const ORDEN_TALLAS_ROPA = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];

const comparadorTexto = new Intl.Collator("es", { sensitivity: "base" });

function contieneSinMayusculas(texto: string, buscado: string): boolean {
  return texto.toLocaleLowerCase("es").includes(buscado.toLocaleLowerCase("es"));
}

export function buscarLocal(
  productos: Producto[],
  filtro: FiltroBusqueda,
): PaginaResultado<Producto> {
  const pagina = Math.max(1, filtro.pagina ?? 1);
  const tamanoPagina = Math.min(
    TAMANO_PAGINA_MAXIMO,
    Math.max(1, filtro.tamanoPagina ?? TAMANO_PAGINA_POR_DEFECTO),
  );

  const q = filtro.q?.trim();
  const categoria = filtro.categoria?.trim();
  const talla = filtro.talla?.trim().toUpperCase();
  const color = filtro.color?.trim();

  const filtrados = productos.filter(
    (producto) =>
      producto.estaActivo &&
      (!q ||
        contieneSinMayusculas(producto.nombre, q) ||
        contieneSinMayusculas(producto.descripcion, q) ||
        contieneSinMayusculas(producto.categoria, q)) &&
      (!categoria || comparadorTexto.compare(producto.categoria, categoria) === 0) &&
      (!talla || producto.tallas.includes(talla)) &&
      (!color || producto.colores.includes(color)) &&
      cumpleGenero(producto.genero, filtro.genero) &&
      (filtro.precioMin === undefined || producto.precio >= filtro.precioMin) &&
      (filtro.precioMax === undefined || producto.precio <= filtro.precioMax) &&
      (!filtro.conStock || producto.stock > 0),
  );

  const ordenados = ordenar(filtrados, filtro.orden ?? "nombre");
  const inicio = (pagina - 1) * tamanoPagina;

  return {
    elementos: ordenados.slice(inicio, inicio + tamanoPagina),
    pagina,
    tamanoPagina,
    totalElementos: filtrados.length,
    totalPaginas: filtrados.length === 0 ? 0 : Math.ceil(filtrados.length / tamanoPagina),
  };
}

/** La sección de hombre o de mujer incluye también lo unisex, como en la API. */
export function cumpleGenero(generoProducto: Genero, filtro?: Genero): boolean {
  if (!filtro) return true;
  if (filtro === "Unisex") return generoProducto === "Unisex";
  return generoProducto === filtro || generoProducto === "Unisex";
}

function ordenar(productos: Producto[], orden: Orden): Producto[] {
  const copia = [...productos];
  const porId = (a: Producto, b: Producto) => a.id.localeCompare(b.id);

  switch (orden) {
    case "precio-asc":
      return copia.sort((a, b) => a.precio - b.precio || porId(a, b));
    case "precio-desc":
      return copia.sort((a, b) => b.precio - a.precio || porId(a, b));
    case "novedades":
      return copia.sort(
        (a, b) =>
          (b.fechaCreacionUtc ?? "").localeCompare(a.fechaCreacionUtc ?? "") || porId(a, b),
      );
    default:
      return copia.sort((a, b) => comparadorTexto.compare(a.nombre, b.nombre) || porId(a, b));
  }
}

export function calcularFiltros(productos: Producto[]): FiltrosCatalogo {
  const activos = productos.filter((producto) => producto.estaActivo);
  const porCategoria = new Map<string, number>();

  for (const producto of activos) {
    porCategoria.set(producto.categoria, (porCategoria.get(producto.categoria) ?? 0) + 1);
  }

  const colores = new Map<string, string>();
  for (const color of activos.flatMap((producto) => producto.colores)) {
    const clave = color.toLocaleLowerCase("es");
    if (!colores.has(clave)) colores.set(clave, color);
  }

  const precios = activos.map((producto) => producto.precio);

  const generos = (["Hombre", "Mujer"] as const)
    .filter((genero) => activos.some((producto) => producto.genero === genero))
    .map((genero) => ({
      nombre: genero,
      totalProductos: activos.filter((producto) => cumpleGenero(producto.genero, genero)).length,
    }));

  return {
    generos,
    categorias: [...porCategoria]
      .map(([nombre, totalProductos]) => ({ nombre, totalProductos }))
      .sort((a, b) => comparadorTexto.compare(a.nombre, b.nombre)),
    tallas: ordenarTallas([...new Set(activos.flatMap((producto) => producto.tallas))]),
    colores: [...colores.values()].sort(comparadorTexto.compare),
    precioMinimo: precios.length ? Math.min(...precios) : null,
    precioMaximo: precios.length ? Math.max(...precios) : null,
  };
}

/** Ropa (XS…XXL), después números de calzado y al final el resto. */
export function ordenarTallas(tallas: string[]): string[] {
  const numero = (talla: string) => {
    const valor = Number(talla.replace(",", "."));
    return Number.isFinite(valor) ? valor : null;
  };
  const grupo = (talla: string) =>
    ORDEN_TALLAS_ROPA.includes(talla) ? 0 : numero(talla) !== null ? 1 : 2;

  return [...tallas].sort(
    (a, b) =>
      grupo(a) - grupo(b) ||
      ORDEN_TALLAS_ROPA.indexOf(a) - ORDEN_TALLAS_ROPA.indexOf(b) ||
      (numero(a) ?? 0) - (numero(b) ?? 0) ||
      a.localeCompare(b),
  );
}

/** Convierte los parámetros de la URL (?categoria=…&pagina=2) en un filtro válido. */
export function leerFiltroDeUrl(
  parametros: Record<string, string | string[] | undefined>,
): FiltroBusqueda {
  const texto = (clave: string) => {
    const valor = parametros[clave];
    const primero = Array.isArray(valor) ? valor[0] : valor;
    return primero?.trim() ? primero.trim() : undefined;
  };
  const numero = (clave: string) => {
    const valor = texto(clave);
    if (valor === undefined) return undefined;
    const convertido = Number(valor);
    return Number.isFinite(convertido) && convertido >= 0 ? convertido : undefined;
  };
  const orden = texto("orden");
  const genero = GENEROS.find((valor) => valor.toLowerCase() === texto("genero")?.toLowerCase());
  const pagina = numero("pagina");

  return {
    q: texto("q")?.slice(0, 100),
    categoria: texto("categoria"),
    talla: texto("talla"),
    color: texto("color"),
    genero,
    precioMin: numero("precioMin"),
    precioMax: numero("precioMax"),
    conStock: texto("conStock") === "true" || undefined,
    orden: ORDENES.includes(orden as Orden) ? (orden as Orden) : undefined,
    pagina: pagina && pagina >= 1 ? Math.floor(pagina) : undefined,
  };
}

/** Lo contrario: genera ?categoria=…&pagina=… sin los valores vacíos. */
export function filtroAQuery(filtro: FiltroBusqueda): string {
  const parametros = new URLSearchParams();

  for (const [clave, valor] of Object.entries(filtro)) {
    if (valor === undefined || valor === "" || valor === false) continue;
    if (clave === "pagina" && valor === 1) continue;
    if (clave === "orden" && valor === "nombre") continue;
    parametros.set(clave, String(valor));
  }

  const query = parametros.toString();
  return query ? `?${query}` : "";
}
