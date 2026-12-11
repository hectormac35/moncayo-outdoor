import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DespertarApi } from "@/components/DespertarApi";
import { modoCuentas } from "@/lib/cuenta/cuentas";
import { FormularioCheckout } from "@/components/checkout/FormularioCheckout";
import { leerSesion } from "@/lib/sesion/sesion";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };

export default function PaginaCheckout() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      {modoCuentas() === "api" && <DespertarApi />}
      <p className="etiqueta text-senal">Finalizar compra</p>
      <h1 className="titular mt-3 border-b border-grafito-3 pb-6 text-6xl md:text-7xl">Checkout</h1>
      <Suspense fallback={<div className="mt-10 h-96 animate-pulse bg-grafito-2" />}>
        <Checkout />
      </Suspense>
    </div>
  );
}

async function Checkout() {
  const sesion = await leerSesion();
  if (!sesion) redirect("/cuenta/entrar?siguiente=/checkout");
  return <FormularioCheckout nombre={sesion.usuario.nombre} apellidos={sesion.usuario.apellidos} demo={sesion.modo === "demo"} />;
}
