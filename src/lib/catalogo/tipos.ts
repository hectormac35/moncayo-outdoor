/** Producto tal como lo devuelve la API de NexusCommerce (ProductoDto). */
export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: string;
  estaActivo: boolean;
  tieneStock: boolean;
  slug: string;
  /** La primera es la foto principal y la segunda, la foto "en uso". */
  imagenesUrl: string[];
  tallas: string[];
  colores: string[];
  genero: Genero;
  /** Solo en los datos de demo, para ordenar por "novedades". */
  fechaCreacionUtc?: string;
}

export const GENEROS = ["Hombre", "Mujer", "Unisex"] as const;
export type Genero = (typeof GENEROS)[number];

export interface PaginaResultado<T> {
  elementos: T[];
  pagina: number;
  tamanoPagina: number;
  totalElementos: number;
  totalPaginas: number;
}

export interface CategoriaFiltro {
  nombre: string;
  totalProductos: number;
}

export interface FiltrosCatalogo {
  categorias: CategoriaFiltro[];
  /** Hombre y Mujer, contando también los productos unisex. */
  generos: CategoriaFiltro[];
  tallas: string[];
  colores: string[];
  precioMinimo: number | null;
  precioMaximo: number | null;
}

export const ORDENES = ["nombre", "precio-asc", "precio-desc", "novedades"] as const;
export type Orden = (typeof ORDENES)[number];

export interface FiltroBusqueda {
  q?: string;
  categoria?: string;
  talla?: string;
  color?: string;
  /** Hombre o Mujer incluyen también los productos unisex. */
  genero?: Genero;
  precioMin?: number;
  precioMax?: number;
  conStock?: boolean;
  orden?: Orden;
  pagina?: number;
  tamanoPagina?: number;
}

/** De dónde salen los datos: la API real o los datos de ejemplo. */
export type OrigenDatos = "api" | "demo";

export interface ConOrigen<T> {
  datos: T;
  origen: OrigenDatos;
}

export const TAMANO_PAGINA_POR_DEFECTO = 12;
export const TAMANO_PAGINA_MAXIMO = 48;
