import { direccionesParaDespertar } from "@/lib/api-base";

// Un servicio dormido de Render tarda alrededor de un minuto en arrancar.
export const maxDuration = 90;

/**
 * Despierta la API de NexusCommerce: llama a la vez al gateway y a cada servicio.
 * La página lo pide nada más abrirse, así la API ya está despierta al enviar el formulario.
 */
export async function POST() {
  const direcciones = direccionesParaDespertar();
  await Promise.allSettled(
    direcciones.map((url) => fetch(url, { cache: "no-store", signal: AbortSignal.timeout(85_000) })),
  );
  return new Response(null, { status: 204 });
}
