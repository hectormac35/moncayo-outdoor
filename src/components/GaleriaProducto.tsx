"use client";

import Image from "next/image";
import { useState } from "react";

export function GaleriaProducto({ imagenes, nombre }: { imagenes: string[]; nombre: string }) {
  const [activa, setActiva] = useState(0);

  if (imagenes.length === 0) {
    return <div className="aspect-[4/5] bg-grafito-2" />;
  }

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {imagenes.length > 1 && (
        <ul className="flex gap-3 md:flex-col" aria-label="Fotos del producto">
          {imagenes.map((imagen, indice) => (
            <li key={imagen}>
              <button
                type="button"
                onClick={() => setActiva(indice)}
                aria-label={`Ver foto ${indice + 1} de ${imagenes.length}`}
                aria-current={indice === activa}
                className={`relative block h-24 w-20 overflow-hidden border-2 transition ${
                  indice === activa ? "border-senal" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={imagen} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative aspect-[4/5] flex-1 overflow-hidden bg-grafito-2">
        {imagenes.map((imagen, indice) => (
          <Image
            key={imagen}
            src={imagen}
            alt={indice === 0 ? nombre : `${nombre}, foto ${indice + 1}`}
            fill
            preload={indice === 0}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={`object-cover transition duration-700 ${
              indice === activa ? "scale-100 opacity-100" : "scale-105 opacity-0"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
