import { describe, expect, it } from "vitest";
import {
  buscarLocal,
  calcularFiltros,
  filtroAQuery,
  leerFiltroDeUrl,
  ordenarTallas,
} from "./busqueda-local";
import { productosDemo } from "./datos-demo";

describe("buscarLocal", () => {
  it("sin filtros devuelve la primera página de 12 ordenada por nombre", () => {
    const resultado = buscarLocal(productosDemo, {});

    expect(resultado.totalElementos).toBe(31);
    expect(resultado.elementos).toHaveLength(12);
    expect(resultado.totalPaginas).toBe(3);

    const nombres = resultado.elementos.map((producto) => producto.nombre);
    expect(nombres).toEqual([...nombres].sort((a, b) => a.localeCompare(b, "es")));
  });

  it("busca por texto sin distinguir mayúsculas", () => {
    const nombres = buscarLocal(productosDemo, { q: "ANETO" }).elementos.map((p) => p.nombre);

    expect(nombres).toEqual([
      "Chaqueta Aneto GORE-TEX Pro Hombre",
      "Chaqueta Aneto GORE-TEX Pro Mujer",
      "Mochila Aneto 45 L",
    ]);
  });

  it("combina categoría y talla", () => {
    const resultado = buscarLocal(productosDemo, { categoria: "calzado", talla: "42" });

    expect(resultado.totalElementos).toBe(6);
    for (const producto of resultado.elementos) {
      expect(producto.categoria).toBe("Calzado");
      expect(producto.tallas).toContain("42");
    }
  });

  it("filtra por rango de precio y ordena de menor a mayor", () => {
    const precios = buscarLocal(productosDemo, {
      precioMin: 100,
      precioMax: 200,
      orden: "precio-asc",
      tamanoPagina: 48,
    }).elementos.map((producto) => producto.precio);

    expect(precios.length).toBeGreaterThan(0);
    expect(precios.every((precio) => precio >= 100 && precio <= 200)).toBe(true);
    expect(precios).toEqual([...precios].sort((a, b) => a - b));
  });

  it("la segunda página no repite productos de la primera", () => {
    const primera = buscarLocal(productosDemo, { pagina: 1 }).elementos.map((p) => p.id);
    const segunda = buscarLocal(productosDemo, { pagina: 2 }).elementos.map((p) => p.id);

    expect(segunda).toHaveLength(12);
    expect(segunda.some((id) => primera.includes(id))).toBe(false);
  });
});

describe("calcularFiltros", () => {
  it("cuenta las 6 categorías y calcula el rango de precios", () => {
    const filtros = calcularFiltros(productosDemo);

    expect(filtros.categorias).toHaveLength(6);
    expect(filtros.categorias.find((c) => c.nombre === "Chaquetas")?.totalProductos).toBe(10);
    expect(filtros.precioMinimo).toBe(59);
    expect(filtros.precioMaximo).toBe(449);
  });
});

describe("ordenarTallas", () => {
  it("pone primero la ropa, luego los números y al final el resto", () => {
    expect(ordenarTallas(["ÚNICA", "42", "XL", "S", "39", "M", "125 CM"])).toEqual([
      "S",
      "M",
      "XL",
      "39",
      "42",
      "125 CM",
      "ÚNICA",
    ]);
  });
});

describe("URL ↔ filtro", () => {
  it("ignora valores no válidos de la URL", () => {
    const filtro = leerFiltroDeUrl({
      categoria: "Chaquetas",
      orden: "popularidad",
      pagina: "-3",
      precioMax: "abc",
      conStock: "true",
    });

    expect(filtro).toMatchObject({ categoria: "Chaquetas", conStock: true });
    expect(filtro.orden).toBeUndefined();
    expect(filtro.pagina).toBeUndefined();
    expect(filtro.precioMax).toBeUndefined();
  });

  it("genera la query sin valores vacíos ni la página 1", () => {
    expect(filtroAQuery({ categoria: "Calzado", talla: "42", pagina: 1, q: "" })).toBe(
      "?categoria=Calzado&talla=42",
    );
    expect(filtroAQuery({})).toBe("");
  });
});

describe("género", () => {
  it("la sección de mujer incluye lo de mujer y lo unisex, pero no lo de hombre", () => {
    const generos = buscarLocal(productosDemo, { genero: "Mujer", tamanoPagina: 48 }).elementos.map(
      (producto) => producto.genero,
    );

    expect(generos).toContain("Mujer");
    expect(generos).toContain("Unisex");
    expect(generos).not.toContain("Hombre");
    expect(generos).toHaveLength(20);
  });

  it("cada prenda existe en versión de hombre y de mujer", () => {
    const chaquetas = buscarLocal(productosDemo, { q: "Aneto GORE-TEX" }).elementos.map((p) => p.nombre);

    expect(chaquetas).toEqual(["Chaqueta Aneto GORE-TEX Pro Hombre", "Chaqueta Aneto GORE-TEX Pro Mujer"]);
  });

  it("lee el género de la URL sin distinguir mayúsculas e ignora valores raros", () => {
    expect(leerFiltroDeUrl({ genero: "mujer" }).genero).toBe("Mujer");
    expect(leerFiltroDeUrl({ genero: "niños" }).genero).toBeUndefined();
  });

  it("los filtros cuentan cada sección con sus productos unisex", () => {
    expect(calcularFiltros(productosDemo).generos).toEqual([
      { nombre: "Hombre", totalProductos: 20 },
      { nombre: "Mujer", totalProductos: 20 },
    ]);
  });
});
