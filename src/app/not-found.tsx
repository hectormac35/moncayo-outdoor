import Image from "next/image";
import Link from "next/link";

export default function NoEncontrado() {
  return (
    <section className="relative -mt-16 flex min-h-[90svh] items-center justify-center overflow-hidden">
      <Image src="/imagenes/pagina-no-encontrada.jpg" alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-grafito/60" />
      <div className="relative mx-auto max-w-3xl px-5 py-32 text-center">
        <p className="etiqueta text-senal">Error 404</p>
        <h1 className="titular mt-4 text-7xl md:text-8xl">Te has salido del sendero</h1>
        <p className="mt-6 text-hielo/80">La página que buscas no existe o el producto ya no está disponible.</p>
        <Link href="/productos" className="mt-10 inline-block bg-senal px-8 py-4 font-display text-lg font-bold uppercase tracking-wider text-grafito hover:bg-senal-oscuro">
          Volver al catálogo
        </Link>
      </div>
    </section>
  );
}
