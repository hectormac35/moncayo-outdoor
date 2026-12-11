/**
 * Cliente del servicio de identidad de NexusCommerce (a través del gateway).
 * Sin "server-only" porque también lo usa el proxy para renovar el token.
 */
import { llamarApi } from "@/lib/api-base";
import type { Sesion } from "@/lib/sesion/tipos";

interface SesionIniciada {
  accessToken: string;
  refreshToken: string;
  expiraEnSegundos: number;
  usuario: { id: string; nombre: string; apellidos: string; correo: string; rol: string };
}

export function aSesion(datos: SesionIniciada): Sesion {
  return {
    modo: "api",
    usuario: { id: datos.usuario.id, nombre: datos.usuario.nombre, apellidos: datos.usuario.apellidos, correo: datos.usuario.correo },
    tokens: { acceso: datos.accessToken, refresco: datos.refreshToken, caducaEn: Date.now() + datos.expiraEnSegundos * 1000 },
  };
}

export function iniciarSesionApi(correo: string, contrasena: string) {
  return llamarApi<SesionIniciada>("/api/autenticacion/login", { cuerpo: { correo, contrasena } });
}

export function registrarApi(datos: { nombre: string; apellidos: string; correo: string; contrasena: string; confirmacion: string }) {
  return llamarApi<unknown>("/api/autenticacion/registro", {
    cuerpo: {
      nombre: datos.nombre,
      apellidos: datos.apellidos,
      correo: datos.correo,
      contrasena: datos.contrasena,
      confirmacionContrasena: datos.confirmacion,
    },
  });
}

export function refrescarApi(refreshToken: string) {
  return llamarApi<SesionIniciada>("/api/autenticacion/refresh", { cuerpo: { refreshToken } });
}

export function cerrarSesionApi(refreshToken: string) {
  return llamarApi<unknown>("/api/autenticacion/logout", { cuerpo: { refreshToken } });
}
