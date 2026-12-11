/**
 * Logotipo PROVISIONAL: símbolo sencillo (la M del Moncayo cortada por el cierzo)
 * hasta tener el definitivo de Illustrator. Al cambiarlo, solo se toca este archivo.
 */
export function Logotipo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 28" className="h-7 w-10" aria-hidden="true">
        <path d="M2 26 L13 6 L20 17 L27 6 L38 26 Z" fill="currentColor" />
        <path d="M6 15 H34" stroke="var(--color-grafito)" strokeWidth="2.2" />
        <path d="M9 20 H31" stroke="var(--color-senal)" strokeWidth="2.2" />
      </svg>
      <span className="titular text-2xl leading-none">
        Moncayo <span className="hidden font-medium text-niebla sm:inline">Outdoor</span>
      </span>
    </span>
  );
}
