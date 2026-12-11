"use client";

import Image from "next/image";
import Link from "next/link";
import { useCarrito } from "@/lib/carrito/tienda-carrito";
import { useCarritoCargado } from "@/lib/carrito/usar-carrito-cargado";
import { UMBRAL_ENVIO_GRATIS, claveLinea, costeEnvio, subtotal } from "@/lib/carrito/logica";
import { euros } from "@/lib/formato";

export function ResumenCarrito() {
  const cargado = useCarritoCargado();
  const { lineas, cambiarCantidad, quitar } = useCarrito();

  if (!cargado) {
    return <div className="mt-10 h-40 animate-pulse bg-grafito-2" aria-hidden="true" />;
  }

  if (lineas.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-niebla">Tu carrito está vacío.</p>
        <Link href="/productos" className="mt-8 inline-block bg-senal px-8 py-4 font-display text-lg font-bold uppercase tracking-wider text-grafito hover:bg-senal-oscuro">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  const base = subtotal(lineas);
  const envio = costeEnvio(lineas);
  const faltaParaGratis = UMBRAL_ENVIO_GRATIS - base;

  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_20rem]">
      <ul className="divide-y divide-grafito-3">
        {lineas.map((linea) => {
          const clave = claveLinea(linea);
          return (
            <li key={clave} className="flex gap-5 py-6">
              {linea.imagen && (
                <Image src={linea.imagen} alt="" width={112} height={140} className="h-35 w-28 object-cover" />
              )}
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <Link href={`/producto/${linea.slug}`} className="text-lg font-medium hover:text-senal">{linea.nombre}</Link>
                  <span className="font-semibold">{euros(linea.precio * linea.cantidad)}</span>
                </div>
                <p className="text-sm text-niebla">
                  {[linea.talla && `Talla ${linea.talla}`, linea.color].filter(Boolean).join(" · ")} · {euros(linea.precio)} / ud.
                </p>
                <div className="mt-auto flex items-center gap-4 pt-4">
                  <div className="flex items-center border border-grafito-3">
                    <button type="button" onClick={() => cambiarCantidad(clave, linea.cantidad - 1)} className="px-3 py-1.5 hover:bg-grafito-2" aria-label="Quitar una unidad">−</button>
                    <span className="w-8 text-center" aria-live="polite">{linea.cantidad}</span>
                    <button type="button" onClick={() => cambiarCantidad(clave, linea.cantidad + 1)} className="px-3 py-1.5 hover:bg-grafito-2" aria-label="Añadir una unidad">+</button>
                  </div>
                  <button type="button" onClick={() => quitar(clave)} className="text-sm text-niebla underline hover:text-hielo">Quitar</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit bg-grafito-2 p-6 lg:sticky lg:top-24">
        <h2 className="titular text-3xl">Resumen</h2>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{euros(base)}</dd></div>
          <div className="flex justify-between"><dt>Envío</dt><dd>{envio === 0 ? "Gratis" : euros(envio)}</dd></div>
          <div className="flex justify-between border-t border-grafito-3 pt-3 text-lg font-semibold"><dt>Total</dt><dd>{euros(base + envio)}</dd></div>
        </dl>
        {faltaParaGratis > 0 && (
          <p className="mt-4 text-sm text-niebla">Te faltan {euros(faltaParaGratis)} para el envío gratis.</p>
        )}
        <Link href="/checkout" className="mt-6 block w-full bg-senal py-4 text-center font-display text-lg font-bold uppercase tracking-wider text-grafito transition hover:bg-senal-oscuro">
          Tramitar pedido
        </Link>
      </aside>
    </div>
  );
}
