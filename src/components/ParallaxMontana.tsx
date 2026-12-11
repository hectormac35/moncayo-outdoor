"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, prefiereMenosMovimiento, useGSAP } from "@/lib/movimiento";

/**
 * Escena de montaña por capas. Al bajar, cada capa se mueve a una velocidad distinta
 * (el cielo casi no se mueve y el saliente del alpinista es el más rápido) y el titular
 * sube al cielo desde detrás de la cordillera.
 */
const CAPAS = [
  { archivo: "cielo", desplazamiento: -2, z: "z-0", arriba: "top-0" },
  { archivo: "fondo", desplazamiento: -6, z: "z-20", arriba: "top-[14%]" },
  { archivo: "medio", desplazamiento: -12, z: "z-30", arriba: "top-[14%]" },
  { archivo: "frente", desplazamiento: -20, z: "z-40", arriba: "top-[14%]" },
] as const;

export function ParallaxMontana() {
  const escena = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefiereMenosMovimiento()) return;
      const linea = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: escena.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      CAPAS.forEach((capa) => linea.to(`[data-capa="${capa.archivo}"]`, { yPercent: capa.desplazamiento }, 0));
      linea
        .fromTo("[data-titular-capas]", { yPercent: 260 }, { yPercent: 0, duration: 0.6, ease: "power1.out" }, 0)
        .fromTo("[data-cierre-capas]", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.2 }, 0.72);
    },
    { scope: escena },
  );

  return (
    <section ref={escena} className="relative mt-24 h-[260vh] motion-reduce:h-auto" aria-label="Del valle a la cumbre">
      <div className="sticky top-0 h-[100svh] overflow-hidden motion-reduce:relative">
        {CAPAS.map((capa) => (
          <div key={capa.archivo} data-capa={capa.archivo} className={`absolute inset-x-0 -bottom-[22%] ${capa.arriba} ${capa.z}`}>
            <Image
              src={`/imagenes/parallax/${capa.archivo}.webp`}
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-bottom"
            />
          </div>
        ))}

        {/* El titular vive entre el cielo y la cordillera, así parece salir de detrás de las montañas. */}
        <div data-titular-capas className="absolute inset-x-0 top-[13%] z-10 px-5 text-center">
          <p className="etiqueta text-grafito/80">Desde 1.000 m hasta 3.404 m</p>
          <h2 className="titular mt-3 text-[clamp(3.25rem,8vw,8rem)] text-grafito">
            Del valle <br className="md:hidden" />a la cumbre
          </h2>
        </div>

        <div className="pointer-events-none absolute inset-0 z-50 bg-gradient-to-t from-grafito via-transparent to-transparent" />

        <div data-cierre-capas className="absolute inset-x-0 bottom-0 z-50 mx-auto max-w-7xl px-5 pb-16 opacity-0 motion-reduce:opacity-100">
          <p className="max-w-xl text-lg text-hielo/85">
            Cada prenda se prueba donde el cierzo sopla más fuerte: en las laderas del Moncayo y en las crestas del Pirineo.
          </p>
          <Link
            href="/productos"
            className="mt-6 inline-block bg-senal px-8 py-4 font-display text-lg font-bold uppercase tracking-wider text-grafito transition hover:bg-senal-oscuro"
          >
            Equípate
          </Link>
        </div>
      </div>
    </section>
  );
}
