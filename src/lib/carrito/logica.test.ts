import { describe, expect, it } from "vitest";
import {
  agregarLinea,
  cambiarCantidad,
  claveLinea,
  costeEnvio,
  subtotal,
  totalUnidades,
  type LineaCarrito,
} from "./logica";

const chaqueta: Omit<LineaCarrito, "cantidad"> = {
  productoId: "1",
  slug: "chaqueta-aneto-gore-tex-pro",
  nombre: "Chaqueta Aneto GORE-TEX Pro",
  precio: 389,
  imagen: null,
  talla: "M",
  color: "Grafito",
};

describe("carrito", () => {
  it("suma unidades si es la misma prenda, talla y color", () => {
    const lineas = agregarLinea(agregarLinea([], chaqueta), chaqueta, 2);

    expect(lineas).toHaveLength(1);
    expect(lineas[0].cantidad).toBe(3);
  });

  it("otra talla es otra línea", () => {
    const lineas = agregarLinea(agregarLinea([], chaqueta), { ...chaqueta, talla: "L" });

    expect(lineas).toHaveLength(2);
    expect(totalUnidades(lineas)).toBe(2);
  });

  it("no pasa de 10 unidades por línea y quita la línea al llegar a 0", () => {
    let lineas = agregarLinea([], chaqueta, 25);
    expect(lineas[0].cantidad).toBe(10);

    lineas = cambiarCantidad(lineas, claveLinea(chaqueta), 0);
    expect(lineas).toHaveLength(0);
  });

  it("calcula el subtotal sin errores de redondeo y el envío gratis desde 100 €", () => {
    const barata = { ...chaqueta, productoId: "2", precio: 0.1, talla: null };
    const lineas = agregarLinea(agregarLinea([], barata, 3), { ...barata, productoId: "3", precio: 0.2 });

    expect(subtotal(lineas)).toBe(0.5);
    expect(costeEnvio(lineas)).toBe(4.95);
    expect(costeEnvio(agregarLinea([], chaqueta))).toBe(0);
    expect(costeEnvio([])).toBe(0);
  });
});
