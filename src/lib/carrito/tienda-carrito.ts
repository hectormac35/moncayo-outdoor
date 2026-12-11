"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  agregarLinea,
  cambiarCantidad,
  quitarLinea,
  type LineaCarrito,
} from "./logica";

interface EstadoCarrito {
  lineas: LineaCarrito[];
  abierto: boolean;
  agregar: (linea: Omit<LineaCarrito, "cantidad">, cantidad?: number) => void;
  cambiarCantidad: (clave: string, cantidad: number) => void;
  quitar: (clave: string) => void;
  vaciar: () => void;
  abrir: () => void;
  cerrar: () => void;
}

export const useCarrito = create<EstadoCarrito>()(
  persist(
    (set) => ({
      lineas: [],
      abierto: false,
      agregar: (linea, cantidad = 1) =>
        set((estado) => ({ lineas: agregarLinea(estado.lineas, linea, cantidad), abierto: true })),
      cambiarCantidad: (clave, cantidad) =>
        set((estado) => ({ lineas: cambiarCantidad(estado.lineas, clave, cantidad) })),
      quitar: (clave) => set((estado) => ({ lineas: quitarLinea(estado.lineas, clave) })),
      vaciar: () => set({ lineas: [] }),
      abrir: () => set({ abierto: true }),
      cerrar: () => set({ abierto: false }),
    }),
    {
      name: "moncayo-carrito",
      storage: createJSONStorage(() => localStorage),
      // Solo se guardan las líneas; el panel siempre empieza cerrado.
      partialize: (estado) => ({ lineas: estado.lineas }),
      // Se rehidrata en el cliente (ProveedorCarrito) para evitar diferencias con el HTML del servidor.
      skipHydration: true,
    },
  ),
);
