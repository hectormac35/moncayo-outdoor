import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AvisoDemo } from "@/components/AvisoDemo";
import { GaleriaProducto } from "@/components/GaleriaProducto";
import { SelectorCompra } from "@/components/SelectorCompra";
import { obtenerProductoPorSlug, slugsDeEjemplo } from "@/lib/catalogo/api";
import { euros } from "@/lib/formato";

export function generateStaticParams() {
  return slugsDeEjemplo().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { datos: producto } = await obtenerProductoPorSlug(slug);

  if (!producto) return { title: "Producto no encontrado" };

  return {
    title: producto.nombre,
    description: producto.descripcion,
    openGraph: { images: producto.imagenesUrl.slice(0, 1) },
  };
}

export default function PaginaProducto({ params }: PageProps<"/producto/[slug]">) {
  return (
    <Suspense fallback={<FichaCargando />}>
      <Ficha params={params} />
    </Suspense>
  );
}

async function Ficha({ params }: { params: PageProps<"/producto/[slug]">["params"] }) {
  const { slug } = await params;
  const { datos: producto, origen } = await obtenerProductoPorSlug(slug);

  if (!producto) notFound();

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8">
      <nav aria-label="Ruta" className="etiqueta text-xs">
        <Link href="/productos" className="hover:text-hielo">Catálogo</Link>
        {producto.genero !== "Unisex" && (
          <>
            {" / "}
            <Link href={`/productos?genero=${producto.genero}`} className="hover:text-hielo">{producto.genero}</Link>
          </>
        )}
        {" / "}
        <Link
          href={`/productos?categoria=${encodeURIComponent(producto.categoria)}${producto.genero !== "Unisex" ? `&genero=${producto.genero}` : ""}`}
          className="hover:text-hielo"
        >
          {producto.categoria}
        </Link>
      </nav>
      <AvisoDemo origen={origen} />

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <GaleriaProducto imagenes={producto.imagenesUrl} nombre={producto.nombre} />

        <div className="lg:sticky lg:top-24 lg:self-start">
          <h1 className="titular text-5xl md:text-6xl">{producto.nombre}</h1>
          <p className="mt-4 text-3xl font-semibold">{euros(producto.precio)}</p>
          <p className="mt-6 leading-relaxed text-hielo/80">{producto.descripcion}</p>

          <div className="mt-10">
            <SelectorCompra producto={producto} />
          </div>

          <ul className="mt-8 space-y-2 border-t border-grafito-3 pt-6 text-sm text-niebla">
            <li>Envío gratis en pedidos de más de 100 €</li>
            <li>Devoluciones gratuitas durante 30 días</li>
            <li>{producto.stock > 5 ? "En stock" : producto.stock > 0 ? `Solo quedan ${producto.stock}` : "Sin stock ahora mismo"}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function FichaCargando() {
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-5 pt-16 lg:grid-cols-[1.2fr_1fr]" aria-hidden="true">
      <div className="aspect-[4/5] animate-pulse bg-grafito-2" />
      <div className="space-y-4">
        <div className="h-16 w-3/4 animate-pulse bg-grafito-2" />
        <div className="h-8 w-1/4 animate-pulse bg-grafito-2" />
        <div className="h-32 animate-pulse bg-grafito-2" />
      </div>
    </div>
  );
}
