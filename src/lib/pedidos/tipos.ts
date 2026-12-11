import type { DatosEnvio } from "@/lib/cuenta/validacion";

/** Lo que el navegador manda al confirmar: qué producto, cuántas unidades y en qué talla y color. Nunca el precio. */
export interface LineaSolicitada {
  productoId: string;
  talla: string | null;
  color: string | null;
  cantidad: number;
}

export interface LineaPedido extends LineaSolicitada {
  nombre: string;
  precioUnitario: number;
}

export interface Pedido {
  id: string;
  fecha: string;
  estado: string;
  lineas: LineaPedido[];
  subtotal: number;
  envio: number;
  total: number;
  /** Con la API viene de NexusCommerce; en modo demo, del último pedido de este navegador. */
  datosEnvio: DatosEnvio | null;
  modo: "api" | "demo";
}

export interface ResumenPedido {
  id: string;
  fecha: string;
  estado: string;
  total: number;
}
