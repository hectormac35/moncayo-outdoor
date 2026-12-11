import Link from "next/link";
import { Logotipo } from "./Logotipo";
import { BotonCarrito } from "./BotonCarrito";

const ENLACES = [
  { texto: "Hombre", href: "/productos?genero=Hombre", destacado: true },
  { texto: "Mujer", href: "/productos?genero=Mujer", destacado: true },
  { texto: "Calzado", href: "/productos?categoria=Calzado" },
  { texto: "Mochilas", href: "/productos?categoria=Mochilas" },
  { texto: "Acampada", href: "/productos?categoria=Acampada" },
  { texto: "Accesorios", href: "/productos?categoria=Accesorios" },
  { texto: "Novedades", href: "/productos?orden=novedades" },
];

export function Cabecera() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-grafito/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 sm:gap-6">
        <Link href="/" aria-label="Moncayo Outdoor, inicio">
          <Logotipo className="h-5 w-auto min-[400px]:h-6 sm:h-8" />
        </Link>
        <nav aria-label="Categorías" className="hidden lg:block">
          <ul className="flex gap-7">
            {ENLACES.map((enlace) => (
              <li key={enlace.texto}>
                <Link
                  href={enlace.href}
                  className={`etiqueta transition hover:text-hielo ${enlace.destacado ? "text-hielo" : ""}`}
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <nav aria-label="Secciones" className="flex gap-3 max-[379px]:hidden sm:gap-4 lg:hidden">
            <Link href="/productos?genero=Hombre" className="etiqueta text-hielo">Hombre</Link>
            <Link href="/productos?genero=Mujer" className="etiqueta text-hielo">Mujer</Link>
          </nav>
          <Link
            href="/cuenta"
            aria-label="Mi cuenta"
            className="grid size-9 place-items-center rounded-full border border-grafito-3 transition hover:border-hielo sm:size-10"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
          </Link>
          <BotonCarrito />
        </div>
      </div>
    </header>
  );
}
