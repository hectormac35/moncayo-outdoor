import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DespertarApi } from "@/components/DespertarApi";
import { modoCuentas } from "@/lib/cuenta/cuentas";
import { euros } from "@/lib/formato";
import { listarPedidos } from "@/lib/pedidos/pedidos";
import { leerSesion } from "@/lib/sesion/sesion";
import { salir } from "./acciones";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false } };

export default function PaginaCuenta() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      {modoCuentas() === "api" && <DespertarApi />}
      <p className="etiqueta text-senal">Tu cuenta</p>
      <Suspense fallback={<div className="mt-6 h-80 animate-pulse bg-grafito-2" />}>
        <Cuenta />
      </Suspense>
    </div>
  );
}

async function Cuenta() {
  const sesion = await leerSesion();
  if (!sesion) redirect("/cuenta/entrar?siguiente=/cuenta");
  const { pedidos, error } = await listarPedidos(sesion);
  const { usuario } = sesion;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-grafito-3 pb-8">
        <div>
          <h1 className="titular mt-3 text-6xl md:text-7xl">Hola, {usuario.nombre}</h1>
          <p className="mt-3 text-niebla">
            {[usuario.nombre, usuario.apellidos].filter(Boolean).join(" ")} · {usuario.correo}
            {sesion.modo === "demo" && " · cuenta de demostración"}
          </p>
        </div>
        <form action={salir}>
          <button type="submit" className="border border-grafito-3 px-5 py-3 font-display uppercase tracking-wider transition hover:border-hielo">
            Cerrar sesión
          </button>
        </form>
      </div>

      <h2 className="titular mt-12 text-4xl">Mis pedidos</h2>
      {error && <p className="mt-4 text-senal">{error}</p>}
      {pedidos.length === 0 && !error ? (
        <div className="mt-6 border border-grafito-3 p-8 text-center">
          <p className="text-niebla">Todavía no has hecho ningún pedido.</p>
          <Link href="/productos" className="mt-6 inline-block bg-senal px-8 py-4 font-display text-lg font-bold uppercase tracking-wider text-grafito hover:bg-senal-oscuro">
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-grafito-3 border-y border-grafito-3">
          {pedidos.map((pedido) => (
            <li key={pedido.id}>
              <Link href={`/pedido/${pedido.id}`} className="flex flex-wrap items-center justify-between gap-4 py-5 transition hover:bg-grafito-2 sm:px-4">
                <div>
                  <p className="font-medium">Pedido {pedido.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-sm text-niebla">{fecha(pedido.fecha)}</p>
                </div>
                <span className="etiqueta rounded-full border border-grafito-3 px-3 py-1 text-xs">{pedido.estado}</span>
                <span className="font-semibold">{euros(pedido.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function fecha(iso: string) {
  return new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Madrid" }).format(new Date(iso));
}
