/** Dirección del gateway de NexusCommerce, o null si no hay API configurada (modo demo). */
export function urlApi(): string | null {
  const url = process.env.NEXUS_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

export type RespuestaApi<T> = { ok: true; estado: number; datos: T } | { ok: false; estado: number; problema: Problema | null };

/** Formato ProblemDetails que devuelve ASP.NET Core en los errores. */
export interface Problema {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string[]>;
}

const TIEMPO_ESPERA_MS = 5000;

/** Llamada JSON a la API. estado 0 = no se ha podido conectar. */
export async function llamarApi<T>(
  ruta: string,
  opciones: { metodo?: "GET" | "POST"; cuerpo?: unknown; token?: string } = {},
): Promise<RespuestaApi<T>> {
  const base = urlApi();
  if (!base) return { ok: false, estado: 0, problema: null };

  try {
    const respuesta = await fetch(`${base}${ruta}`, {
      method: opciones.metodo ?? (opciones.cuerpo === undefined ? "GET" : "POST"),
      headers: {
        Accept: "application/json",
        ...(opciones.cuerpo !== undefined && { "Content-Type": "application/json" }),
        ...(opciones.token && { Authorization: `Bearer ${opciones.token}` }),
      },
      body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo),
      cache: "no-store",
      signal: AbortSignal.timeout(TIEMPO_ESPERA_MS),
    });

    const texto = await respuesta.text();
    const json = texto ? (JSON.parse(texto) as unknown) : null;
    if (respuesta.ok) return { ok: true, estado: respuesta.status, datos: json as T };
    return { ok: false, estado: respuesta.status, problema: (json as Problema) ?? null };
  } catch (error) {
    // Cuando Next.js termina un prerenderizado cancela los fetch pendientes: no es un fallo de conexión.
    if ((error as { digest?: string })?.digest === "HANGING_PROMISE_REJECTION") throw error;
    console.warn(`[api] No se pudo conectar con ${ruta}`, error);
    return { ok: false, estado: 0, problema: null };
  }
}
