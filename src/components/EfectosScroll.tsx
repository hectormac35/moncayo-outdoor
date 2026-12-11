"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useCarrito } from "@/lib/carrito/tienda-carrito";
import { gsap, prefiereMenosMovimiento, ScrollTrigger } from "@/lib/movimiento";

/**
 * Efectos de scroll comunes a toda la tienda:
 * - Scroll suave con Lenis, sincronizado con ScrollTrigger.
 * - Elementos con `data-revelar` que aparecen al llegar a ellos.
 * - Elementos con `data-parallax="20"` que se desplazan más despacio que la página (en %).
 * Con «reducir movimiento» activado no se aplica nada y todo se ve estático.
 */
export function EfectosScroll() {
  const ruta = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const carritoAbierto = useCarrito((estado) => estado.abierto);

  // Scroll suave: se crea una vez para toda la sesión.
  useEffect(() => {
    if (prefiereMenosMovimiento()) return;
    const instancia = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.current = instancia;
    instancia.on("scroll", ScrollTrigger.update);
    const avanzar = (tiempo: number) => instancia.raf(tiempo * 1000);
    gsap.ticker.add(avanzar);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(avanzar);
      instancia.destroy();
      lenis.current = null;
    };
  }, []);

  // Con el carrito abierto, la página de detrás no se mueve.
  useEffect(() => {
    if (carritoAbierto) lenis.current?.stop();
    else lenis.current?.start();
  }, [carritoAbierto]);

  // Revelados y parallax: se vuelven a montar en cada página.
  useEffect(() => {
    if (prefiereMenosMovimiento()) return;
    document.documentElement.classList.add("con-movimiento");

    const contexto = gsap.context(() => {
      ScrollTrigger.batch("[data-revelar]", {
        start: "top 88%",
        once: true,
        onEnter: (elementos) =>
          gsap.to(elementos, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.12, overwrite: true }),
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((elemento) => {
        const desplazamiento = Number(elemento.dataset.parallax) || 15;
        const contenedor = elemento.closest("section") ?? elemento.parentElement!;
        gsap.fromTo(
          elemento,
          { yPercent: 0 },
          {
            yPercent: desplazamiento,
            ease: "none",
            scrollTrigger: { trigger: contenedor, start: "top top", end: "bottom top", scrub: true },
          },
        );
      });
    });

    const refrescar = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      window.clearTimeout(refrescar);
      contexto.revert();
    };
  }, [ruta]);

  return null;
}
