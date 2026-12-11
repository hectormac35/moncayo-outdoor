import { LOGO_HORIZONTAL, LOGO_VERTICAL } from "./logotipo-trazos";

/**
 * Logotipo de Moncayo Outdoor: curvas de nivel de la cumbre y el nombre.
 * Versión principal: símbolo y «MONCAYO» en el color del texto, «OUTDOOR» en naranja señal.
 * `monocromo` pinta todo en el color del texto (por ejemplo, sobre fotos o en una sola tinta).
 */
export function Logotipo({
  variante = "horizontal",
  monocromo = false,
  etiqueta,
  className = "h-8 w-auto",
}: {
  variante?: "horizontal" | "vertical";
  monocromo?: boolean;
  /** Texto para lectores de pantalla. Sin él, el logo es decorativo (útil si ya va dentro de un enlace con nombre). */
  etiqueta?: string;
  className?: string;
}) {
  const logo = variante === "vertical" ? LOGO_VERTICAL : LOGO_HORIZONTAL;
  const acento = monocromo ? "currentColor" : "var(--color-senal)";

  return (
    <svg
      viewBox={logo.viewBox}
      className={className}
      role={etiqueta ? "img" : undefined}
      aria-label={etiqueta}
      aria-hidden={etiqueta ? undefined : true}
    >
      <path transform={logo.simbolo.transform} d={logo.simbolo.d} fill="currentColor" />
      <path transform={logo.nombre.transform} d={logo.nombre.d} fill="currentColor" />
      <path transform={logo.outdoor.transform} d={logo.outdoor.d} fill={acento} />
    </svg>
  );
}
