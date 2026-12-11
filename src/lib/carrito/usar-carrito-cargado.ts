"use client";

import { useSyncExternalStore } from "react";
import { useCarrito } from "./tienda-carrito";

/** true cuando el carrito guardado en el navegador ya se ha cargado. */
export function useCarritoCargado() {
  return useSyncExternalStore(
    (avisar) => useCarrito.persist.onFinishHydration(avisar),
    () => useCarrito.persist.hasHydrated(),
    () => false,
  );
}
