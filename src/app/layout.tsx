import type { Metadata } from "next";
import { Suspense } from "react";
import "@fontsource-variable/inter";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/700.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import { Cabecera } from "@/components/Cabecera";
import { CarritoLateral } from "@/components/CarritoLateral";
import { EfectosScroll } from "@/components/EfectosScroll";
import { PieDePagina } from "@/components/PieDePagina";
import { ProveedorCarrito } from "@/components/ProveedorCarrito";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Moncayo Outdoor · Material técnico de montaña",
    template: "%s · Moncayo Outdoor",
  },
  description:
    "Chaquetas, calzado, mochilas y material de acampada para alta montaña. Diseñado para el cierzo, desde Zaragoza.",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Moncayo Outdoor",
    images: [{ url: "/imagenes/compartir.jpg", width: 1200, height: 630, alt: "Alpinista en una cresta nevada del Pirineo al amanecer" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        {/* Se marca antes de pintar para que lo que aparece al hacer scroll no parpadee. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('con-movimiento')",
          }}
        />
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-senal focus:px-4 focus:py-2 focus:text-grafito">
          Saltar al contenido
        </a>
        <ProveedorCarrito />
        <Cabecera />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <PieDePagina />
        <CarritoLateral />
        {/* Lee la ruta actual: en rutas dinámicas necesita su propio límite de Suspense. */}
        <Suspense fallback={null}>
          <EfectosScroll />
        </Suspense>
      </body>
    </html>
  );
}
