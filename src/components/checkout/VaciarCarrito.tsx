"use client";

import { useEffect } from "react";
import { useCarrito } from "@/lib/carrito/tienda-carrito";

/** Tras confirmar el pedido, el carrito se vacía (una sola vez, al llegar a la confirmación). */
export function VaciarCarrito() {
  useEffect(() => {
    const vaciar = () => useCarrito.getState().vaciar();
    if (useCarrito.persist.hasHydrated()) vaciar();
    else return useCarrito.persist.onFinishHydration(vaciar);
  }, []);
  return null;
}
