/**
 * Cifrado de las cookies de sesión (JWE con A256GCM). Lo usan las acciones de servidor y el proxy,
 * por eso no depende de nada exclusivo de React ni de Next.js.
 */
import { EncryptJWT, jwtDecrypt } from "jose";

const SECRETO_DEMO = "moncayo-outdoor-secreto-solo-para-el-modo-demo";
let avisado = false;

function secreto(): string {
  const valor = process.env.SESSION_SECRET?.trim();
  if (valor && valor.length >= 32) return valor;

  // Con la API real conectada, las cookies guardan tokens de verdad: el secreto es obligatorio.
  if (process.env.NEXUS_API_URL?.trim()) {
    throw new Error("Falta SESSION_SECRET (32 caracteres o más) para cifrar las sesiones con la API conectada.");
  }
  if (!avisado) {
    console.warn("[sesión] SESSION_SECRET no está definido: se usa un secreto de demo. No lo uses con la API real.");
    avisado = true;
  }
  return SECRETO_DEMO;
}

let claveEnCache: { origen: string; clave: Uint8Array } | null = null;
async function clave(): Promise<Uint8Array> {
  const origen = secreto();
  if (claveEnCache?.origen === origen) return claveEnCache.clave;
  const resumen = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(origen));
  claveEnCache = { origen, clave: new Uint8Array(resumen) };
  return claveEnCache.clave;
}

export async function sellar(datos: Record<string, unknown>, duracionSegundos: number): Promise<string> {
  return new EncryptJWT(datos)
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(`${duracionSegundos}s`)
    .encrypt(await clave());
}

/** Devuelve null si la cookie no existe, está manipulada o ha caducado. */
export async function abrir<T>(valor: string | undefined): Promise<T | null> {
  if (!valor) return null;
  try {
    const { payload } = await jwtDecrypt(valor, await clave());
    return payload as T;
  } catch {
    return null;
  }
}
