"use client";

import { useCarrito } from "@/lib/carrito/tienda-carrito";
import { totalUnidades } from "@/lib/carrito/logica";

export function BotonCarrito() {
  const unidades = useCarrito((estado) => totalUnidades(estado.lineas));
  const abrir = useCarrito((estado) => estado.abrir);

  return (
    <button
      type="button"
      onClick={abrir}
      className="relative inline-flex h-9 items-center gap-2 rounded-full border border-grafito-3 px-2.5 text-sm font-medium sm:h-10 sm:px-4 transition hover:border-hielo"
      aria-label={`Abrir carrito, ${unidades} ${unidades === 1 ? "artículo" : "artículos"}`}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      <span className="hidden sm:inline">Carrito</span>
      {unidades > 0 && (
        <span className="grid size-5 place-items-center rounded-full bg-senal text-xs font-bold text-grafito">
          {unidades}
        </span>
      )}
    </button>
  );
}
