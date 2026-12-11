import "server-only";
import { urlApi, type Problema } from "@/lib/api-base";
import type { Sesion } from "@/lib/sesion/tipos";
import { aSesion, cerrarSesionApi, iniciarSesionApi, registrarApi } from "./api-identidad";
import type { DatosRegistro } from "./validacion";

export type ResultadoCuenta = { ok: true; sesion: Sesion } | { ok: false; error: string; errores?: Record<string, string> };

const SIN_CONEXION = "No se ha podido conectar con el servicio de cuentas. Inténtalo de nuevo en un momento.";

export function modoCuentas(): "api" | "demo" {
  return urlApi() ? "api" : "demo";
}

export async function iniciarSesion(correo: string, contrasena: string): Promise<ResultadoCuenta> {
  if (modoCuentas() === "demo") {
    // Sin API no hay base de datos de usuarios: cualquier correo válido entra como cuenta de demostración.
    return { ok: true, sesion: await sesionDemo(correo, nombreDesdeCorreo(correo), "") };
  }

  const respuesta = await iniciarSesionApi(correo, contrasena);
  if (respuesta.ok) return { ok: true, sesion: aSesion(respuesta.datos) };
  if (respuesta.estado === 401) return { ok: false, error: "El correo o la contraseña no son correctos." };
  if (respuesta.estado === 0) return { ok: false, error: SIN_CONEXION };
  return { ok: false, error: mensajeDe(respuesta.problema) };
}

export async function registrar(datos: DatosRegistro): Promise<ResultadoCuenta> {
  if (modoCuentas() === "demo") {
    return { ok: true, sesion: await sesionDemo(datos.correo, datos.nombre, datos.apellidos) };
  }

  const registro = await registrarApi(datos);
  if (!registro.ok) {
    if (registro.estado === 409) return { ok: false, error: "Ya hay una cuenta con ese correo. Prueba a entrar.", errores: { correo: "Este correo ya está registrado." } };
    if (registro.estado === 0) return { ok: false, error: SIN_CONEXION };
    return { ok: false, error: mensajeDe(registro.problema), errores: erroresDeCampos(registro.problema) };
  }

  // Tras registrarse, se inicia sesión directamente.
  return iniciarSesion(datos.correo, datos.contrasena);
}

export async function cerrarSesion(sesion: Sesion | null): Promise<void> {
  // Se revoca el token de refresco en el servidor; si falla, la cookie se borra igualmente.
  if (sesion?.modo === "api" && sesion.tokens) await cerrarSesionApi(sesion.tokens.refresco);
}

async function sesionDemo(correo: string, nombre: string, apellidos: string): Promise<Sesion> {
  return { modo: "demo", usuario: { id: await idDesde(correo), nombre, apellidos, correo } };
}

function nombreDesdeCorreo(correo: string): string {
  const parte = correo.split("@")[0].split(/[._-]/)[0] ?? "";
  return parte ? parte[0].toUpperCase() + parte.slice(1) : "Montañero";
}

/** Identificador estable a partir del correo, con forma de GUID. */
async function idDesde(correo: string): Promise<string> {
  const resumen = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(correo)));
  const hex = [...resumen.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function mensajeDe(problema: Problema | null): string {
  return problema?.detail ?? problema?.title ?? "No se ha podido completar la operación.";
}

/** Pasa los errores de validación de la API (Nombre, Correo…) a los nombres de campo del formulario. */
function erroresDeCampos(problema: Problema | null): Record<string, string> | undefined {
  if (!problema?.errors) return undefined;
  const nombres: Record<string, string> = { nombre: "nombre", apellidos: "apellidos", correo: "correo", contrasena: "contrasena", confirmacioncontrasena: "confirmacion" };
  const errores: Record<string, string> = {};
  for (const [campo, mensajes] of Object.entries(problema.errors)) {
    const destino = nombres[campo.toLowerCase()];
    if (destino && mensajes[0]) errores[destino] = mensajes[0];
  }
  return errores;
}
