import Link from "next/link";
import { Logotipo } from "./Logotipo";

export function PieDePagina() {
  return (
    <footer className="mt-24 border-t border-grafito-3 bg-grafito-2">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logotipo variante="vertical" etiqueta="Moncayo Outdoor" className="h-24 w-auto" />
          <p className="mt-4 max-w-sm text-sm text-niebla">
            Material técnico de montaña diseñado para el cierzo, la nieve y la roca. Desde Zaragoza.
          </p>
        </div>
        <div>
          <h2 className="etiqueta mb-3">Tienda</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/productos" className="hover:text-senal">Todo el catálogo</Link></li>
            <li><Link href="/productos?orden=novedades" className="hover:text-senal">Novedades</Link></li>
            <li><Link href="/carrito" className="hover:text-senal">Carrito</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="etiqueta mb-3">Proyecto</h2>
          <p className="text-sm text-niebla">
            Marca ficticia creada para un portfolio de diseño y desarrollo frontend.
          </p>
        </div>
      </div>
    </footer>
  );
}
