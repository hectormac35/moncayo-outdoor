import "server-only";
import { cookies } from "next/headers";
import { abrir, sellar } from "./cifrado";
import { COOKIE_SESION, DURACION_SESION_SEGUNDOS, opcionesCookie, type Sesion } from "./tipos";

/** Lee la sesión de la cookie cifrada. Se puede llamar desde cualquier componente de servidor. */
export async function leerSesion(): Promise<Sesion | null> {
  const valor = (await cookies()).get(COOKIE_SESION)?.value;
  const sesion = await abrir<Sesion>(valor);
  return sesion?.usuario ? sesion : null;
}

/** Solo desde acciones de servidor o manejadores de ruta: son los únicos que pueden escribir cookies. */
export async function guardarSesion(sesion: Sesion): Promise<void> {
  const valor = await sellar({ ...sesion }, DURACION_SESION_SEGUNDOS);
  (await cookies()).set(COOKIE_SESION, valor, opcionesCookie());
}

export async function borrarSesion(): Promise<void> {
  (await cookies()).delete(COOKIE_SESION);
}
