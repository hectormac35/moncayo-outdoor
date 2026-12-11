import { describe, expect, it } from "vitest";
import { requisitosContrasena, rutaSegura, validarEnvio, validarRegistro } from "./validacion";

const formulario = (datos: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(datos)) f.set(k, v);
  return f;
};

describe("contraseña (mismas reglas que NexusCommerce)", () => {
  it("acepta una contraseña que cumple todo", () => expect(requisitosContrasena("Cierzo-2026!")).toEqual([]));
  it("lista todo lo que falta", () =>
    expect(requisitosContrasena("abc")).toEqual(["al menos 10 caracteres", "una mayúscula", "un número", "un símbolo"]));
});

describe("registro", () => {
  it("avisa si las contraseñas no coinciden y normaliza el correo", () => {
    const r = validarRegistro(formulario({ nombre: "Ana", apellidos: "Gil", correo: " ANA@Ejemplo.com ", contrasena: "Cierzo-2026!", confirmacion: "otra" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores.confirmacion).toBe("Las contraseñas no coinciden.");
    const bien = validarRegistro(formulario({ nombre: "Ana", apellidos: "Gil", correo: " ANA@Ejemplo.com ", contrasena: "Cierzo-2026!", confirmacion: "Cierzo-2026!" }));
    expect(bien.ok && bien.datos.correo).toBe("ana@ejemplo.com");
  });
});

describe("envío", () => {
  const base = { nombre: "Ana", apellidos: "Gil", direccion: "Calle Mayor 1", codigoPostal: "50001", ciudad: "Zaragoza", provincia: "Zaragoza", telefono: "+34 612 345 678" };

  it("acepta una dirección española y limpia el teléfono", () => {
    const r = validarEnvio(formulario(base));
    expect(r.ok && r.datos.telefono).toBe("612345678");
  });
  it.each(["99999", "00123", "5000", "ABCDE"])("rechaza el código postal %s", (codigoPostal) => {
    const r = validarEnvio(formulario({ ...base, codigoPostal }));
    expect(r.ok).toBe(false);
  });
  it("rechaza teléfonos que no son españoles", () => {
    expect(validarEnvio(formulario({ ...base, telefono: "12345" })).ok).toBe(false);
  });
});

describe("ruta segura tras entrar", () => {
  it.each([
    ["/checkout", "/checkout"],
    ["https://otra-web.com", "/cuenta"],
    ["//otra-web.com", "/cuenta"],
    ["/\\otra-web.com", "/cuenta"],
    [null, "/cuenta"],
  ])("%s → %s", (entrada, salida) => expect(rutaSegura(entrada)).toBe(salida));
});
