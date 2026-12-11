import type { OrigenDatos } from "@/lib/catalogo/tipos";

/** Avisa cuando la página muestra datos de ejemplo en lugar de la API real. */
export function AvisoDemo({ origen }: { origen: OrigenDatos }) {
  if (origen !== "demo") return null;

  return (
    <p className="mx-auto mt-6 max-w-7xl px-5 text-xs text-niebla">
      <span className="mr-2 inline-block rounded-full border border-senal/50 px-2 py-0.5 font-display uppercase tracking-widest text-senal">
        Modo demo
      </span>
      Catálogo de ejemplo. Con la API de NexusCommerce conectada, los datos llegan en tiempo real.
    </p>
  );
}
