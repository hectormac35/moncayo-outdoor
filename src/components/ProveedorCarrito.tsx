"use client";

import { useEffect } from "react";
import { useCarrito } from "@/lib/carrito/tienda-carrito";

/** Carga el carrito guardado en el navegador después del primer render. */
export function ProveedorCarrito() {
  useEffect(() => {
    void useCarrito.persist.rehydrate();
  }, []);

  return null;
}
