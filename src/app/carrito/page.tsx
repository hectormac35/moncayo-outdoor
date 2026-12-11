import type { Metadata } from "next";
import { ResumenCarrito } from "@/components/ResumenCarrito";

export const metadata: Metadata = { title: "Carrito" };

export default function PaginaCarrito() {
  return (
    <div className="mx-auto max-w-5xl px-5 pt-12">
      <h1 className="titular border-b border-grafito-3 pb-6 text-6xl md:text-7xl">Carrito</h1>
      <ResumenCarrito />
    </div>
  );
}
