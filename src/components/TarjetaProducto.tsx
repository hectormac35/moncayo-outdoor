import Image from "next/image";
import Link from "next/link";
import type { Producto } from "@/lib/catalogo/tipos";
import { euros, muestraColor } from "@/lib/formato";

export function TarjetaProducto({ producto, prioridad = false }: { producto: Producto; prioridad?: boolean }) {
  const [principal, enUso] = producto.imagenesUrl;

  return (
    <article className="group relative">
      <Link href={`/producto/${producto.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-grafito-2">
          {principal && (
            <Image
              src={principal}
              alt={producto.nombre}
              fill
              preload={prioridad}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-700 ease-out group-hover:scale-105"
            />
          )}
          {/* Al pasar el ratón aparece la foto del producto en uso. */}
          {enUso && (
            <Image
              src={enUso}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover opacity-0 transition duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
            />
          )}
          {!producto.tieneStock && (
            <span className="absolute left-3 top-3 bg-grafito/90 px-2 py-1 font-display text-xs uppercase tracking-widest">
              Agotado
            </span>
          )}
        </div>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <p className="etiqueta text-xs">
              {producto.categoria}
              {producto.genero !== "Unisex" && ` · ${producto.genero}`}
            </p>
            <h3 className="mt-1 font-medium leading-snug transition group-hover:text-senal">
              {producto.nombre}
            </h3>
          </div>
          <p className="shrink-0 font-semibold">{euros(producto.precio)}</p>
        </div>
        {producto.colores.length > 0 && (
          <ul className="mt-2 flex gap-1.5" aria-label={`Colores: ${producto.colores.join(", ")}`}>
            {producto.colores.map((color) => (
              <li
                key={color}
                className="size-3 rounded-full ring-1 ring-white/20"
                style={{ backgroundColor: muestraColor(color) }}
              />
            ))}
          </ul>
        )}
      </Link>
    </article>
  );
}

export function RejillaProductos({ productos }: { productos: Producto[] }) {
  if (productos.length === 0) {
    return (
      <p className="py-20 text-center text-niebla">
        No hay productos con estos filtros. Prueba a quitar alguno.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {productos.map((producto, indice) => (
        <TarjetaProducto key={producto.id} producto={producto} prioridad={indice < 4} />
      ))}
    </div>
  );
}

export function RejillaCargando({ cantidad = 8 }: { cantidad?: number }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse bg-grafito-2" />
          <div className="mt-3 h-4 w-2/3 animate-pulse bg-grafito-2" />
        </div>
      ))}
    </div>
  );
}
