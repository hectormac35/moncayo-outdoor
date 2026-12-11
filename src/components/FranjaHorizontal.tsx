"use client";

import Link from "next/link";
import { useRef } from "react";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import type { Producto } from "@/lib/catalogo/tipos";
import { gsap, useGSAP } from "@/lib/movimiento";

/**
 * Franja de productos que se desplaza en horizontal al hacer scroll vertical (en escritorio).
 * En el móvil, o con «reducir movimiento», es una fila normal que se desliza con el dedo.
 */
export function FranjaHorizontal({ titulo, enlace, productos }: { titulo: string; enlace: string; productos: Producto[] }) {
  const seccion = useRef<HTMLElement>(null);
  const ventana = useRef<HTMLDivElement>(null);
  const pista = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const medios = gsap.matchMedia();
      medios.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const distancia = () => pista.current!.scrollWidth - ventana.current!.clientWidth;
        // En escritorio la franja la mueve el scroll: sin deslizamiento propio ni «snap».
        gsap.set(ventana.current, { overflow: "hidden", scrollSnapType: "none" });
        ventana.current!.scrollLeft = 0;
        gsap.to(pista.current, {
          x: () => -distancia(),
          ease: "none",
          scrollTrigger: {
            trigger: seccion.current,
            start: "top top",
            end: () => `+=${distancia()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        // La barra de progreso avanza a la vez que la franja.
        gsap.fromTo(
          "[data-progreso-franja]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: seccion.current, start: "top top", end: () => `+=${distancia()}`, scrub: true, invalidateOnRefresh: true },
          },
        );
      });
      return () => medios.revert();
    },
    { scope: seccion },
  );

  return (
    <section ref={seccion} className="flex min-h-[100svh] flex-col justify-center overflow-hidden py-16" aria-label={titulo}>
      <div className="mx-auto mb-10 flex w-full max-w-7xl items-end justify-between gap-4 px-5">
        <div>
          <p className="etiqueta text-senal">Recién llegado</p>
          <h2 className="titular mt-2 text-5xl md:text-7xl">{titulo}</h2>
        </div>
        <Link href={enlace} className="etiqueta transition hover:text-hielo">
          Ver todo →
        </Link>
      </div>

      <div ref={ventana} className="snap-x snap-mandatory scroll-px-5 overflow-x-auto [scrollbar-width:none] md:scroll-px-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))]">
        <ul ref={pista} className="flex w-max gap-6 px-5 md:px-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))]">
          {productos.map((producto) => (
            <li key={producto.id} className="w-[75vw] shrink-0 snap-start sm:w-[42vw] md:w-[30vw] lg:w-[22vw]">
              <TarjetaProducto producto={producto} />
            </li>
          ))}
          <li className="flex w-[75vw] shrink-0 snap-start sm:w-[42vw] md:w-[30vw] lg:w-[22vw]">
            <Link
              href={enlace}
              className="group flex aspect-[4/5] w-full flex-col justify-end border border-grafito-3 p-8 transition hover:border-senal"
            >
              <span className="titular text-5xl transition group-hover:text-senal">
                Ver todo
                <br />
                el catálogo →
              </span>
            </Link>
          </li>
        </ul>
      </div>

      <div className="mx-auto mt-10 hidden w-full max-w-7xl px-5 md:block motion-reduce:hidden">
        <div className="h-px bg-grafito-3">
          <div data-progreso-franja className="h-px origin-left scale-x-0 bg-senal" />
        </div>
      </div>
    </section>
  );
}
