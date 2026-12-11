"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCarrito } from "@/lib/carrito/tienda-carrito";
import { claveLinea, subtotal } from "@/lib/carrito/logica";
import { euros } from "@/lib/formato";

export function CarritoLateral() {
  const { lineas, abierto, cerrar, cambiarCantidad, quitar } = useCarrito();

  useEffect(() => {
    if (!abierto) return;
    const alPulsar = (evento: KeyboardEvent) => evento.key === "Escape" && cerrar();
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [abierto, cerrar]);

  return (
    <div
      className={`fixed inset-0 z-50 ${abierto ? "" : "pointer-events-none"}`}
      aria-hidden={!abierto}
    >
      <div
        onClick={cerrar}
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${abierto ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        data-lenis-prevent
        role="dialog"
        aria-label="Carrito"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-grafito-2 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.1,1)] ${abierto ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="flex items-center justify-between border-b border-grafito-3 px-6 py-5">
          <h2 className="titular text-3xl">Tu carrito</h2>
          <button type="button" onClick={cerrar} className="etiqueta hover:text-hielo" tabIndex={abierto ? 0 : -1}>
            Cerrar ✕
          </button>
        </header>

        {lineas.length === 0 ? (
          <p className="flex-1 px-6 py-10 text-niebla">Todavía no has añadido nada.</p>
        ) : (
          <ul className="flex-1 divide-y divide-grafito-3 overflow-y-auto px-6">
            {lineas.map((linea) => {
              const clave = claveLinea(linea);
              return (
                <li key={clave} className="flex gap-4 py-5">
                  {linea.imagen && (
                    <Image src={linea.imagen} alt="" width={80} height={100} className="h-25 w-20 object-cover" />
                  )}
                  <div className="flex flex-1 flex-col">
                    <Link href={`/producto/${linea.slug}`} onClick={cerrar} className="font-medium hover:text-senal" tabIndex={abierto ? 0 : -1}>
                      {linea.nombre}
                    </Link>
                    <p className="text-sm text-niebla">
                      {[linea.talla && `Talla ${linea.talla}`, linea.color].filter(Boolean).join(" · ")}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <label className="flex items-center gap-2 text-sm">
                        <span className="sr-only">Cantidad</span>
                        <select
                          value={linea.cantidad}
                          onChange={(evento) => cambiarCantidad(clave, Number(evento.target.value))}
                          className="rounded border border-grafito-3 bg-grafito px-2 py-1"
                          tabIndex={abierto ? 0 : -1}
                        >
                          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </label>
                      <span className="font-medium">{euros(linea.precio * linea.cantidad)}</span>
                    </div>
                    <button type="button" onClick={() => quitar(clave)} className="mt-2 self-start text-xs text-niebla underline hover:text-hielo" tabIndex={abierto ? 0 : -1}>
                      Quitar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <footer className="border-t border-grafito-3 px-6 py-5">
          <div className="mb-4 flex justify-between text-lg">
            <span>Subtotal</span>
            <span className="font-semibold">{euros(subtotal(lineas))}</span>
          </div>
          {lineas.length > 0 && (
            <Link
              href="/checkout"
              onClick={cerrar}
              tabIndex={abierto ? 0 : -1}
              className="block bg-senal py-4 text-center font-display text-lg font-bold uppercase tracking-wider text-grafito transition hover:bg-senal-oscuro"
            >
              Tramitar pedido
            </Link>
          )}
          <Link
            href="/carrito"
            onClick={cerrar}
            tabIndex={abierto ? 0 : -1}
            className="mt-3 block text-center text-sm text-niebla underline transition hover:text-hielo"
          >
            Ver carrito
          </Link>
        </footer>
      </aside>
    </div>
  );
}
