/** Reglas del carrito como funciones puras: fáciles de probar sin navegador. */

export interface LineaCarrito {
  productoId: string;
  slug: string;
  nombre: string;
  precio: number;
  imagen: string | null;
  talla: string | null;
  color: string | null;
  cantidad: number;
}

export const CANTIDAD_MAXIMA_POR_LINEA = 10;

/** Una misma prenda en otra talla o color es otra línea del carrito. */
export function claveLinea(linea: Pick<LineaCarrito, "productoId" | "talla" | "color">): string {
  return [linea.productoId, linea.talla ?? "", linea.color ?? ""].join("|");
}

export function agregarLinea(
  lineas: LineaCarrito[],
  nueva: Omit<LineaCarrito, "cantidad">,
  cantidad = 1,
): LineaCarrito[] {
  const clave = claveLinea(nueva);
  const existente = lineas.find((linea) => claveLinea(linea) === clave);

  if (!existente) {
    return [...lineas, { ...nueva, cantidad: limitar(cantidad) }];
  }

  return lineas.map((linea) =>
    claveLinea(linea) === clave
      ? { ...linea, cantidad: limitar(linea.cantidad + cantidad) }
      : linea,
  );
}

export function cambiarCantidad(
  lineas: LineaCarrito[],
  clave: string,
  cantidad: number,
): LineaCarrito[] {
  if (cantidad <= 0) return quitarLinea(lineas, clave);

  return lineas.map((linea) =>
    claveLinea(linea) === clave ? { ...linea, cantidad: limitar(cantidad) } : linea,
  );
}

export function quitarLinea(lineas: LineaCarrito[], clave: string): LineaCarrito[] {
  return lineas.filter((linea) => claveLinea(linea) !== clave);
}

export function totalUnidades(lineas: LineaCarrito[]): number {
  return lineas.reduce((total, linea) => total + linea.cantidad, 0);
}

export function subtotal(lineas: LineaCarrito[]): number {
  // Se suma en céntimos para evitar errores de redondeo (0,1 + 0,2).
  const centimos = lineas.reduce(
    (total, linea) => total + Math.round(linea.precio * 100) * linea.cantidad,
    0,
  );
  return centimos / 100;
}

export const UMBRAL_ENVIO_GRATIS = 100;
export const COSTE_ENVIO = 4.95;

export function costeEnvio(lineas: LineaCarrito[]): number {
  if (lineas.length === 0) return 0;
  return subtotal(lineas) >= UMBRAL_ENVIO_GRATIS ? 0 : COSTE_ENVIO;
}

function limitar(cantidad: number): number {
  return Math.min(CANTIDAD_MAXIMA_POR_LINEA, Math.max(1, Math.floor(cantidad)));
}
