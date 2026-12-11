import { describe, expect, it } from "vitest";
import { productosDemo } from "@/lib/catalogo/datos-demo";
import { leerLineas, lineasParaApi, valorarLineas } from "./calculo";

const bota = productosDemo.find((p) => p.slug === "bota-vignemale-gtx-mujer")!;
const guantes = productosDemo.find((p) => p.slug === "guantes-tozal-alpine")!;

describe("leer las líneas que manda el navegador", () => {
  it("acepta líneas bien formadas", () => {
    expect(leerLineas(JSON.stringify([{ productoId: bota.id, talla: "38", color: null, cantidad: 2 }]))).toHaveLength(1);
  });
  it.each([
    ["no es JSON", "{"],
    ["vacío", "[]"],
    ["cantidad 0", JSON.stringify([{ productoId: bota.id, talla: null, color: null, cantidad: 0 }])],
    ["cantidad 11", JSON.stringify([{ productoId: bota.id, talla: null, color: null, cantidad: 11 }])],
    ["id raro", JSON.stringify([{ productoId: "1; DROP TABLE", talla: null, color: null, cantidad: 1 }])],
  ])("rechaza: %s", (_motivo, json) => expect(leerLineas(json)).toBeNull());
});

describe("valorar con precios del catálogo", () => {
  it("ignora cualquier precio del navegador y calcula el envío", () => {
    const r = valorarLineas([{ productoId: guantes.id, talla: null, color: null, cantidad: 1, precio: 0.01 } as never], productosDemo);
    expect(r.ok && r.subtotal).toBe(guantes.precio);
    expect(r.ok && r.envio).toBe(guantes.precio >= 100 ? 0 : 4.95);
  });
  it("con 100 € o más el envío es gratis", () => {
    const r = valorarLineas([{ productoId: bota.id, talla: "38", color: null, cantidad: 1 }], productosDemo);
    expect(r.ok && r.envio).toBe(0);
    expect(r.ok && r.total).toBe(bota.precio);
  });
  it("rechaza tallas que el producto no tiene", () => {
    const r = valorarLineas([{ productoId: bota.id, talla: "XL", color: null, cantidad: 1 }], productosDemo);
    expect(r.ok).toBe(false);
  });
  it("manda cada talla en su propia línea y suma las variantes repetidas", () => {
    expect(
      lineasParaApi([
        { productoId: bota.id, talla: "38", color: null, cantidad: 1 },
        { productoId: bota.id, talla: "39", color: null, cantidad: 2 },
        { productoId: bota.id, talla: "38", color: null, cantidad: 1 },
      ]),
    ).toEqual([
      { productoId: bota.id, talla: "38", color: null, cantidad: 2 },
      { productoId: bota.id, talla: "39", color: null, cantidad: 2 },
    ]);
  });
});
