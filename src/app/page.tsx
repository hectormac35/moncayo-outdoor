import Image from "next/image";
import Link from "next/link";
import { AvisoDemo } from "@/components/AvisoDemo";
import { FranjaHorizontal } from "@/components/FranjaHorizontal";
import { ParallaxMontana } from "@/components/ParallaxMontana";
import { buscarProductos, obtenerFiltros } from "@/lib/catalogo/api";

export default async function Inicio() {
  const [novedades, filtros] = await Promise.all([
    buscarProductos({ orden: "novedades", tamanoPagina: 8 }),
    obtenerFiltros(),
  ]);

  return (
    <>
      {/* Portada a pantalla completa */}
      <section className="relative -mt-16 flex min-h-[100svh] items-end overflow-hidden">
        <div data-parallax="25" className="absolute inset-0">
          <div className="absolute inset-0 animate-acercar">
            <Image src="/imagenes/portada.jpg" alt="" fill preload sizes="100vw" className="object-cover" />
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-grafito via-grafito/30 to-transparent" />
        <div data-parallax="-30" className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-40">
          <p className="etiqueta animate-subir text-senal [animation-delay:200ms]">Colección invierno 2026</p>
          <h1 className="titular mt-4 animate-revelar text-[clamp(3.5rem,11vw,10rem)] [animation-delay:350ms]">
            Hecho para
            <br />
            el cierzo
          </h1>
          <p className="mt-6 max-w-lg animate-subir text-lg text-hielo/80 [animation-delay:700ms]">
            Material técnico de montaña probado en el Moncayo y el Pirineo. Impermeable, ligero y sin concesiones.
          </p>
          <div className="mt-10 flex animate-subir flex-wrap gap-4 [animation-delay:900ms]">
            <Link
              href="/productos"
              className="bg-senal px-8 py-4 font-display text-lg font-bold uppercase tracking-wider text-grafito transition hover:bg-senal-oscuro"
            >
              Ver catálogo
            </Link>
            <Link
              href="/productos?categoria=Chaquetas"
              className="border border-hielo/40 px-8 py-4 font-display text-lg font-bold uppercase tracking-wider transition hover:border-hielo"
            >
              Chaquetas
            </Link>
          </div>
        </div>
      </section>

      <AvisoDemo origen={novedades.origen} />

      {/* Secciones de hombre y de mujer */}
      <section className="mx-auto grid max-w-7xl gap-6 px-5 pt-16 md:grid-cols-2" aria-label="Comprar por sección">
        {filtros.datos.generos.map((genero) => (
          <Link
            key={genero.nombre}
            href={`/productos?genero=${genero.nombre}`}
            data-revelar
            className="group relative block aspect-[4/5] overflow-hidden md:aspect-[3/4]"
          >
            <Image
              src={`/imagenes/seccion-${genero.nombre.toLowerCase()}.jpg`}
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-grafito/90 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-8">
              <div>
                <p className="etiqueta text-hielo/70">{genero.totalProductos} productos</p>
                <h2 className="titular mt-2 text-6xl md:text-7xl">{genero.nombre}</h2>
              </div>
              <span className="border border-hielo/50 px-5 py-3 font-display font-bold uppercase tracking-wider transition group-hover:border-senal group-hover:bg-senal group-hover:text-grafito">
                Comprar
              </span>
            </div>
          </Link>
        ))}
      </section>

      {/* Escena de montaña por capas */}
      <ParallaxMontana />

      {/* Categorías */}
      <section className="mx-auto max-w-7xl px-5 pt-20">
        <h2 className="etiqueta">Explora por categoría</h2>
        <ul className="mt-6 grid grid-cols-2 border-l border-t border-grafito-3 md:grid-cols-3 lg:grid-cols-6">
          {filtros.datos.categorias.map((categoria) => (
            <li key={categoria.nombre} data-revelar className="border-b border-r border-grafito-3">
              <Link
                href={`/productos?categoria=${encodeURIComponent(categoria.nombre)}`}
                className="group flex h-32 flex-col justify-between p-5 transition hover:bg-grafito-2"
              >
                <span className="titular text-2xl transition group-hover:text-senal">{categoria.nombre}</span>
                <span className="text-sm text-niebla">{categoria.totalProductos} productos</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Novedades en una franja que se desplaza en horizontal */}
      <FranjaHorizontal titulo="Novedades" enlace="/productos?orden=novedades" productos={novedades.datos.elementos} />

      {/* Bloque editorial con dos colecciones */}
      <section className="mx-auto grid max-w-7xl gap-6 px-5 pt-8 md:grid-cols-2">
        {[
          { imagen: "/imagenes/coleccion-invierno.jpg", titulo: "Alta montaña invernal", texto: "Capas impermeables y plumón para las crestas del Pirineo.", enlace: "/productos?categoria=Chaquetas" },
          { imagen: "/imagenes/coleccion-trail.jpg", titulo: "Trail y velocidad", texto: "Zapatillas y chalecos ligeros para subir rápido y bajar mejor.", enlace: "/productos?categoria=Calzado" },
        ].map((coleccion) => (
          <Link key={coleccion.titulo} href={coleccion.enlace} data-revelar className="group relative block aspect-[4/3] overflow-hidden">
            <Image src={coleccion.imagen} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-grafito/90 to-transparent" />
            <div className="absolute bottom-0 p-8">
              <h3 className="titular text-4xl">{coleccion.titulo}</h3>
              <p className="mt-2 max-w-sm text-hielo/80">{coleccion.texto}</p>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
