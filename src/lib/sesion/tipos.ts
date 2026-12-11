export interface UsuarioSesion {
  id: string;
  nombre: string;
  apellidos: string;
  correo: string;
}

export interface TokensSesion {
  acceso: string;
  refresco: string;
  /** Momento (ms) en que caduca el token de acceso. */
  caducaEn: number;
}

export interface Sesion {
  modo: "api" | "demo";
  usuario: UsuarioSesion;
  /** Solo con la API real. En modo demo no hay tokens. */
  tokens?: TokensSesion;
}

export const COOKIE_SESION = "moncayo_sesion";
/** Lo que dura el token de refresco de NexusCommerce: 7 días. */
export const DURACION_SESION_SEGUNDOS = 7 * 24 * 60 * 60;

export function opcionesCookie(duracionSegundos = DURACION_SESION_SEGUNDOS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: duracionSegundos,
  };
}
