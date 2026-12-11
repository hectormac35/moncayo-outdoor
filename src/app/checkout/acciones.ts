"use server";

import { redirect } from "next/navigation";
import { validarEnvio } from "@/lib/cuenta/validacion";
import { leerLineas } from "@/lib/pedidos/calculo";
import { crearPedido } from "@/lib/pedidos/pedidos";
import { borrarSesion, leerSesion } from "@/lib/sesion/sesion";
import type { EstadoFormulario } from "@/app/cuenta/acciones";

export async function confirmarPedido(_estado: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  // La acción se autoriza sola: no basta con que la página estuviera protegida.
  const sesion = await leerSesion();
  if (!sesion) redirect("/cuenta/entrar?siguiente=/checkout");

  const valores = Object.fromEntries(
    ["nombre", "apellidos", "direccion", "codigoPostal", "ciudad", "provincia", "telefono"].map((campo) => [campo, String(formulario.get(campo) ?? "")]),
  );

  const lineas = leerLineas(formulario.get("lineas"));
  if (!lineas) return { error: "Tu carrito está vacío o no se ha podido leer. Vuelve al carrito e inténtalo de nuevo.", valores };

  const envio = validarEnvio(formulario);
  if (!envio.ok) return { error: "Revisa los datos de envío marcados.", errores: envio.errores, valores };

  const resultado = await crearPedido(sesion, lineas, envio.datos);
  if (!resultado.ok) {
    if (resultado.sesionCaducada) {
      await borrarSesion();
      redirect("/cuenta/entrar?siguiente=/checkout");
    }
    return { error: resultado.error, valores };
  }

  redirect(`/pedido/${resultado.pedido.id}?nuevo=1`);
}
