"use client";

import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import { filtroAQuery, leerFiltroDeUrl } from "@/lib/catalogo/busqueda-local";
import type { FiltroBusqueda, FiltrosCatalogo } from "@/lib/catalogo/tipos";

const ETIQUETAS_ORDEN = {
  nombre: "Nombre (A-Z)",
  "precio-asc": "Precio: de menor a mayor",
  "precio-desc": "Precio: de mayor a menor",
  novedades: "Novedades",
} as const;

const claseCampo =
  "w-full rounded-none border border-grafito-3 bg-grafito-2 px-3 py-2.5 text-sm transition hover:border-niebla";

/**
 * Formulario GET normal (funciona sin JavaScript); con JavaScript, cada cambio
 * navega al momento y la URL queda limpia, sin parámetros vacíos.
 */
export function FormularioFiltros({
  filtros,
  actual,
}: {
  filtros: FiltrosCatalogo;
  actual: FiltroBusqueda;
}) {
  const router = useRouter();
  const [pendiente, iniciarTransicion] = useTransition();

  function aplicar(formulario: HTMLFormElement) {
    const datos = Object.fromEntries(new FormData(formulario)) as Record<string, string>;
    // Al cambiar un filtro se vuelve siempre a la primera página.
    const filtro = { ...leerFiltroDeUrl(datos), pagina: undefined };
    iniciarTransicion(() => router.push(`/productos${filtroAQuery(filtro)}`, { scroll: false }));
  }

  function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    aplicar(evento.currentTarget);
  }

  return (
    <form
      action="/productos"
      method="get"
      onSubmit={alEnviar}
      onChange={(evento) => {
        // El buscador de texto se aplica al pulsar Intro, no con cada letra.
        if ((evento.target as HTMLElement).getAttribute("name") !== "q") aplicar(evento.currentTarget);
      }}
      className={`space-y-6 transition-opacity ${pendiente ? "opacity-60" : ""}`}
      aria-busy={pendiente}
    >
      <div>
        <label htmlFor="q" className="etiqueta mb-2 block">Buscar</label>
        <input id="q" name="q" type="search" defaultValue={actual.q} placeholder="Chaqueta, bota, Aneto…" className={claseCampo} />
      </div>

      <fieldset>
        <legend className="etiqueta mb-2">Sección</legend>
        <div className="grid grid-cols-3 border border-grafito-3">
          {[{ nombre: "", totalProductos: 0 }, ...filtros.generos].map((genero) => (
            <label
              key={genero.nombre || "todos"}
              className="cursor-pointer py-2 text-center font-display text-sm uppercase tracking-wider transition hover:bg-grafito-2 has-checked:bg-hielo has-checked:text-grafito has-focus-visible:outline-2 has-focus-visible:outline-senal"
            >
              <input type="radio" name="genero" value={genero.nombre} defaultChecked={(actual.genero ?? "") === genero.nombre} className="sr-only" />
              {genero.nombre || "Todo"}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="etiqueta mb-2">Categoría</legend>
        <div className="space-y-1.5">
          {[{ nombre: "", totalProductos: 0 }, ...filtros.categorias].map((categoria) => (
            <label key={categoria.nombre || "todas"} className="flex cursor-pointer items-center justify-between gap-2 text-sm hover:text-senal has-checked:text-senal">
              <span className="flex items-center gap-2">
                <input type="radio" name="categoria" value={categoria.nombre} defaultChecked={(actual.categoria ?? "") === categoria.nombre} className="accent-senal" />
                {categoria.nombre || "Todas"}
              </span>
              {categoria.nombre && <span className="text-niebla">{categoria.totalProductos}</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="talla" className="etiqueta mb-2 block">Talla</label>
          <select id="talla" name="talla" defaultValue={actual.talla ?? ""} className={claseCampo}>
            <option value="">Todas</option>
            {filtros.tallas.map((talla) => <option key={talla} value={talla}>{talla}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="color" className="etiqueta mb-2 block">Color</label>
          <select id="color" name="color" defaultValue={actual.color ?? ""} className={claseCampo}>
            <option value="">Todos</option>
            {filtros.colores.map((color) => <option key={color} value={color}>{color}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="precioMax" className="etiqueta mb-2 block">Precio máximo</label>
        <select id="precioMax" name="precioMax" defaultValue={actual.precioMax?.toString() ?? ""} className={claseCampo}>
          <option value="">Sin límite</option>
          {[50, 100, 150, 200, 300, 400].map((precio) => (
            <option key={precio} value={precio}>Hasta {precio} €</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="orden" className="etiqueta mb-2 block">Ordenar por</label>
        <select id="orden" name="orden" defaultValue={actual.orden ?? "nombre"} className={claseCampo}>
          {Object.entries(ETIQUETAS_ORDEN).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
        </select>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" name="conStock" value="true" defaultChecked={actual.conStock} className="accent-senal" />
        Solo con stock
      </label>

      <div className="flex gap-3">
        <button type="submit" className="flex-1 bg-hielo py-2.5 font-display font-bold uppercase tracking-wider text-grafito transition hover:bg-white">
          Aplicar
        </button>
        <a href="/productos" className="flex-1 border border-grafito-3 py-2.5 text-center font-display font-bold uppercase tracking-wider transition hover:border-hielo">
          Limpiar
        </a>
      </div>
    </form>
  );
}
