"use server";

import { redirect } from "next/navigation";
import { cerrarSesion, iniciarSesion, registrar } from "@/lib/cuenta/cuentas";
import { rutaSegura, validarEntrar, validarRegistro } from "@/lib/cuenta/validacion";
import { borrarSesion, guardarSesion, leerSesion } from "@/lib/sesion/sesion";

export type EstadoFormulario =
  | { error?: string; errores?: Record<string, string | undefined>; valores?: Record<string, string> }
  | undefined;

export async function entrar(_estado: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const correo = String(formulario.get("correo") ?? "");
  const validacion = validarEntrar(formulario);
  if (!validacion.ok) return { errores: validacion.errores, valores: { correo } };

  const resultado = await iniciarSesion(validacion.datos.correo, validacion.datos.contrasena);
  if (!resultado.ok) return { error: resultado.error, valores: { correo } };

  await guardarSesion(resultado.sesion);
  redirect(rutaSegura(formulario.get("siguiente") as string | null));
}

export async function registrarse(_estado: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const valores = {
    nombre: String(formulario.get("nombre") ?? ""),
    apellidos: String(formulario.get("apellidos") ?? ""),
    correo: String(formulario.get("correo") ?? ""),
  };
  const validacion = validarRegistro(formulario);
  if (!validacion.ok) return { errores: validacion.errores, valores };

  const resultado = await registrar(validacion.datos);
  if (!resultado.ok) return { error: resultado.error, errores: resultado.errores, valores };

  await guardarSesion(resultado.sesion);
  redirect(rutaSegura(formulario.get("siguiente") as string | null));
}

export async function salir(): Promise<void> {
  await cerrarSesion(await leerSesion());
  await borrarSesion();
  redirect("/");
}
