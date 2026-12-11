const formatoEuros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export function euros(valor: number): string {
  return formatoEuros.format(valor);
}

/** Color aproximado de cada nombre de color para las muestras redondas. */
const MUESTRAS: Record<string, string> = {
  grafito: "#3a4048",
  negro: "#0d0f11",
  "naranja señal": "#ff5a1f",
  hielo: "#e8ecef",
  "azul glaciar": "#6f9fc0",
  "verde musgo": "#5d6b45",
};

export function muestraColor(color: string): string {
  return MUESTRAS[color.toLocaleLowerCase("es")] ?? "#8a949e";
}
