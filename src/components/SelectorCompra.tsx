"use client";

import { useState } from "react";
import { useCarrito } from "@/lib/carrito/tienda-carrito";
import type { Producto } from "@/lib/catalogo/tipos";
import { muestraColor } from "@/lib/formato";

export function SelectorCompra({ producto }: { producto: Producto }) {
  const agregar = useCarrito((estado) => estado.agregar);
  const tallaUnica = producto.tallas.length === 1 ? producto.tallas[0] : null;
  const [talla, setTalla] = useState<string | null>(tallaUnica);
  const [color, setColor] = useState<string | null>(producto.colores[0] ?? null);
  const [aviso, setAviso] = useState<string | null>(null);

  function añadir() {
    if (producto.tallas.length > 0 && !talla) {
      setAviso("Elige una talla.");
      return;
    }
    setAviso(null);
    agregar({
      productoId: producto.id,
      slug: producto.slug,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagenesUrl[0] ?? null,
      talla,
      color,
    });
  }

  return (
    <div className="space-y-7">
      {producto.colores.length > 0 && (
        <fieldset>
          <legend className="etiqueta mb-3">
            Color: <span className="text-hielo">{color}</span>
          </legend>
          <div className="flex gap-3">
            {producto.colores.map((opcion) => (
              <button
                key={opcion}
                type="button"
                onClick={() => setColor(opcion)}
                aria-pressed={color === opcion}
                aria-label={opcion}
                className={`size-10 rounded-full ring-2 ring-offset-2 ring-offset-grafito transition ${
                  color === opcion ? "ring-senal" : "ring-transparent hover:ring-niebla"
                }`}
                style={{ backgroundColor: muestraColor(opcion) }}
              />
            ))}
          </div>
        </fieldset>
      )}

      {producto.tallas.length > 0 && !tallaUnica && (
        <fieldset>
          <legend className="etiqueta mb-3">Talla</legend>
          <div className="flex flex-wrap gap-2">
            {producto.tallas.map((opcion) => (
              <button
                key={opcion}
                type="button"
                onClick={() => {
                  setTalla(opcion);
                  setAviso(null);
                }}
                aria-pressed={talla === opcion}
                className={`min-w-14 border px-4 py-3 font-display text-lg transition ${
                  talla === opcion ? "border-senal bg-senal text-grafito" : "border-grafito-3 hover:border-hielo"
                }`}
              >
                {opcion}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <button
          type="button"
          onClick={añadir}
          disabled={!producto.tieneStock}
          className="w-full bg-senal py-5 font-display text-xl font-bold uppercase tracking-wider text-grafito transition hover:bg-senal-oscuro disabled:cursor-not-allowed disabled:bg-grafito-3 disabled:text-niebla"
        >
          {producto.tieneStock ? "Añadir al carrito" : "Agotado"}
        </button>
        <p role="alert" className="mt-2 min-h-5 text-sm text-senal">{aviso}</p>
      </div>
    </div>
  );
}
