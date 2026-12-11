import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AvisoDemo } from "@/components/AvisoDemo";
import { FormularioFiltros } from "@/components/FormularioFiltros";
import { RejillaCargando, RejillaProductos } from "@/components/TarjetaProducto";
import { buscarProductos, obtenerFiltros } from "@/lib/catalogo/api";
import { filtroAQuery, leerFiltroDeUrl } from "@/lib/catalogo/busqueda-local";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Todo el material técnico de montaña de Moncayo Outdoor.",
};

export default function PaginaProductos({ searchParams }: PageProps<"/productos">) {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-12">
      <Suspense fallback={<CatalogoCargando />}>
        <Catalogo searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Catalogo({ searchParams }: { searchParams: PageProps<"/productos">["searchParams"] }) {
  const filtro = leerFiltroDeUrl(await searchParams);
  const [resultado, filtros] = await Promise.all([buscarProductos(filtro), obtenerFiltros()]);
  const { elementos, pagina, totalElementos, totalPaginas } = resultado.datos;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-grafito-3 pb-6">
        <div>
          <p className="etiqueta">{filtro.genero && filtro.genero !== "Unisex" ? filtro.genero : "Catálogo"}</p>
          <h1 className="titular mt-2 text-6xl md:text-7xl">
            {filtro.categoria ?? (filtro.genero && filtro.genero !== "Unisex" ? `Todo ${filtro.genero.toLowerCase()}` : "Todo")}
          </h1>
        </div>
        <p className="text-niebla" aria-live="polite">
          {totalElementos} {totalElementos === 1 ? "producto" : "productos"}
          {filtro.q && <> para «{filtro.q}»</>}
        </p>
      </header>
      <AvisoDemo origen={resultado.origen} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[16rem_1fr]">
        <aside aria-label="Filtros">
          {/* key: el formulario se reinicia cuando cambia la URL (por ejemplo, desde el menú). */}
          <FormularioFiltros key={filtroAQuery(filtro)} filtros={filtros.datos} actual={filtro} />
        </aside>
        <section aria-label="Resultados">
          <RejillaProductos productos={elementos} />
          {totalPaginas > 1 && (
            <nav aria-label="Paginación" className="mt-14 flex justify-center gap-2">
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((numero) => (
                <Link
                  key={numero}
                  href={`/productos${filtroAQuery({ ...filtro, pagina: numero })}`}
                  aria-current={numero === pagina ? "page" : undefined}
                  className={`grid size-11 place-items-center border font-display text-lg transition ${
                    numero === pagina ? "border-senal bg-senal text-grafito" : "border-grafito-3 hover:border-hielo"
                  }`}
                >
                  {numero}
                </Link>
              ))}
            </nav>
          )}
        </section>
      </div>
    </>
  );
}

function CatalogoCargando() {
  return (
    <>
      <div className="border-b border-grafito-3 pb-6">
        <p className="etiqueta">Catálogo</p>
        <div className="mt-3 h-14 w-64 animate-pulse bg-grafito-2" />
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[16rem_1fr]">
        <div className="hidden h-96 animate-pulse bg-grafito-2 lg:block" />
        <RejillaCargando />
      </div>
    </>
  );
}
