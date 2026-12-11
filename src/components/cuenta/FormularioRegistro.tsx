"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registrarse } from "@/app/cuenta/acciones";
import { BotonEnviar, Campo, MensajeError } from "@/components/formulario/Campo";

export function FormularioRegistro({ siguiente }: { siguiente: string }) {
  const [estado, accion, pendiente] = useActionState(registrarse, undefined);
  const v = estado?.valores;
  const e = estado?.errores;

  return (
    <form action={accion} className="space-y-5" noValidate>
      <input type="hidden" name="siguiente" value={siguiente} />
      <MensajeError mensaje={estado?.error} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Nombre" name="nombre" autoComplete="given-name" required defaultValue={v?.nombre} error={e?.nombre} />
        <Campo etiqueta="Apellidos" name="apellidos" autoComplete="family-name" required defaultValue={v?.apellidos} error={e?.apellidos} />
      </div>
      <Campo etiqueta="Correo electrónico" name="correo" type="email" autoComplete="email" required defaultValue={v?.correo} error={e?.correo} />
      <Campo
        etiqueta="Contraseña"
        name="contrasena"
        type="password"
        autoComplete="new-password"
        required
        ayuda="Al menos 10 caracteres, con mayúscula, minúscula, número y símbolo."
        error={e?.contrasena}
      />
      <Campo etiqueta="Repite la contraseña" name="confirmacion" type="password" autoComplete="new-password" required error={e?.confirmacion} />
      <BotonEnviar pendiente={pendiente}>Crear cuenta</BotonEnviar>
      <p className="text-center text-sm text-niebla">
        ¿Ya tienes cuenta?{" "}
        <Link href={`/cuenta/entrar?siguiente=${encodeURIComponent(siguiente)}`} className="text-hielo underline hover:text-senal">
          Entra
        </Link>
      </p>
    </form>
  );
}
