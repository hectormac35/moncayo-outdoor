import type { InputHTMLAttributes } from "react";

/** Campo de formulario con etiqueta y mensaje de error enlazados para lectores de pantalla. */
export function Campo({
  etiqueta,
  error,
  ayuda,
  name,
  className = "",
  ...resto
}: InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; name: string; error?: string; ayuda?: string }) {
  const id = `campo-${name}`;
  const descripcion = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="etiqueta mb-2 block">
        {etiqueta}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={descripcion}
        className={`w-full rounded-none border bg-grafito-2 px-3 py-3 text-base transition hover:border-niebla ${error ? "border-senal" : "border-grafito-3"}`}
        {...resto}
      />
      {ayuda && (
        <p id={`${id}-ayuda`} className="mt-1.5 text-xs text-niebla">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-senal">
          {error}
        </p>
      )}
    </div>
  );
}

export function MensajeError({ mensaje }: { mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p role="alert" className="border border-senal/60 bg-senal/10 px-4 py-3 text-sm">
      {mensaje}
    </p>
  );
}

export function BotonEnviar({ pendiente, children }: { pendiente: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pendiente}
      className="w-full bg-senal py-4 font-display text-lg font-bold uppercase tracking-wider text-grafito transition hover:bg-senal-oscuro disabled:cursor-wait disabled:opacity-60"
    >
      {pendiente ? "Un momento…" : children}
    </button>
  );
}
