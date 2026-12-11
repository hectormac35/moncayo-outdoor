"use client";

import Link from "next/link";
import { useActionState } from "react";
import { entrar } from "@/app/cuenta/acciones";
import { BotonEnviar, Campo, MensajeError } from "@/components/formulario/Campo";

export function FormularioEntrar({ siguiente }: { siguiente: string }) {
  const [estado, accion, pendiente] = useActionState(entrar, undefined);

  return (
    <form action={accion} className="space-y-5" noValidate>
      <input type="hidden" name="siguiente" value={siguiente} />
      <MensajeError mensaje={estado?.error} />
      <Campo etiqueta="Correo electrónico" name="correo" type="email" autoComplete="email" required defaultValue={estado?.valores?.correo} error={estado?.errores?.correo} />
      <Campo etiqueta="Contraseña" name="contrasena" type="password" autoComplete="current-password" required error={estado?.errores?.contrasena} />
      <BotonEnviar pendiente={pendiente}>Entrar</BotonEnviar>
      <p className="text-center text-sm text-niebla">
        ¿No tienes cuenta?{" "}
        <Link href={`/cuenta/registro?siguiente=${encodeURIComponent(siguiente)}`} className="text-hielo underline hover:text-senal">
          Crea una
        </Link>
      </p>
    </form>
  );
}
