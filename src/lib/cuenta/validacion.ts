/**
 * Validaciones de los formularios de cuenta y de envío como funciones puras.
 * Las de la contraseña son las mismas que aplica el servicio de identidad de NexusCommerce,
 * así el usuario ve el error antes de enviar y el servidor nunca recibe datos que va a rechazar.
 */

export type Errores<C extends string> = Partial<Record<C, string>>;
export type Resultado<T, C extends string> = { ok: true; datos: T } | { ok: false; errores: Errores<C> };

const texto = (valor: FormDataEntryValue | null | undefined) => (typeof valor === "string" ? valor.trim() : "");

export function validarCorreo(correo: string): string | null {
  if (!correo) return "El correo electrónico es obligatorio.";
  if (correo.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return "El correo electrónico no tiene un formato válido.";
  return null;
}

/** Devuelve todos los requisitos que faltan, para mostrarlos a la vez. */
export function requisitosContrasena(contrasena: string): string[] {
  const faltan: string[] = [];
  if (contrasena.length < 10) faltan.push("al menos 10 caracteres");
  if (!/[A-Z]/.test(contrasena)) faltan.push("una mayúscula");
  if (!/[a-z]/.test(contrasena)) faltan.push("una minúscula");
  if (!/[0-9]/.test(contrasena)) faltan.push("un número");
  if (!/[^a-zA-Z0-9]/.test(contrasena)) faltan.push("un símbolo");
  return faltan;
}

export type CampoEntrar = "correo" | "contrasena";
export function validarEntrar(formulario: FormData): Resultado<{ correo: string; contrasena: string }, CampoEntrar> {
  const correo = texto(formulario.get("correo")).toLowerCase();
  const contrasena = typeof formulario.get("contrasena") === "string" ? (formulario.get("contrasena") as string) : "";
  const errores: Errores<CampoEntrar> = {};

  const errorCorreo = validarCorreo(correo);
  if (errorCorreo) errores.correo = errorCorreo;
  if (!contrasena) errores.contrasena = "La contraseña es obligatoria.";

  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, datos: { correo, contrasena } };
}

export type CampoRegistro = "nombre" | "apellidos" | "correo" | "contrasena" | "confirmacion";
export interface DatosRegistro {
  nombre: string;
  apellidos: string;
  correo: string;
  contrasena: string;
  confirmacion: string;
}
export function validarRegistro(formulario: FormData): Resultado<DatosRegistro, CampoRegistro> {
  const datos: DatosRegistro = {
    nombre: texto(formulario.get("nombre")),
    apellidos: texto(formulario.get("apellidos")),
    correo: texto(formulario.get("correo")).toLowerCase(),
    contrasena: typeof formulario.get("contrasena") === "string" ? (formulario.get("contrasena") as string) : "",
    confirmacion: typeof formulario.get("confirmacion") === "string" ? (formulario.get("confirmacion") as string) : "",
  };
  const errores: Errores<CampoRegistro> = {};

  if (!datos.nombre) errores.nombre = "El nombre es obligatorio.";
  else if (datos.nombre.length > 100) errores.nombre = "El nombre no puede superar los 100 caracteres.";
  if (!datos.apellidos) errores.apellidos = "Los apellidos son obligatorios.";
  else if (datos.apellidos.length > 150) errores.apellidos = "Los apellidos no pueden superar los 150 caracteres.";

  const errorCorreo = validarCorreo(datos.correo);
  if (errorCorreo) errores.correo = errorCorreo;

  const faltan = requisitosContrasena(datos.contrasena);
  if (faltan.length) errores.contrasena = `La contraseña necesita ${unirLista(faltan)}.`;
  if (datos.confirmacion !== datos.contrasena) errores.confirmacion = "Las contraseñas no coinciden.";

  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, datos };
}

export type CampoEnvio = "nombre" | "apellidos" | "direccion" | "codigoPostal" | "ciudad" | "provincia" | "telefono";
export interface DatosEnvio {
  nombre: string;
  apellidos: string;
  direccion: string;
  codigoPostal: string;
  ciudad: string;
  provincia: string;
  telefono: string;
}
export function validarEnvio(formulario: FormData): Resultado<DatosEnvio, CampoEnvio> {
  const datos: DatosEnvio = {
    nombre: texto(formulario.get("nombre")),
    apellidos: texto(formulario.get("apellidos")),
    direccion: texto(formulario.get("direccion")),
    codigoPostal: texto(formulario.get("codigoPostal")),
    ciudad: texto(formulario.get("ciudad")),
    provincia: texto(formulario.get("provincia")),
    telefono: texto(formulario.get("telefono")).replace(/[\s.-]/g, "").replace(/^(\+34|0034)/, ""),
  };
  const errores: Errores<CampoEnvio> = {};
  const obligatorio = (campo: CampoEnvio, nombre: string, maximo: number) => {
    if (!datos[campo]) errores[campo] = `${nombre} es obligatorio.`;
    else if (datos[campo].length > maximo) errores[campo] = `${nombre} no puede superar los ${maximo} caracteres.`;
  };

  obligatorio("nombre", "El nombre", 100);
  obligatorio("apellidos", "El campo apellidos", 150);
  obligatorio("direccion", "La dirección", 200);
  obligatorio("ciudad", "La ciudad", 100);
  obligatorio("provincia", "La provincia", 100);

  // Códigos postales de España: 01000 a 52999.
  if (!/^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(datos.codigoPostal)) errores.codigoPostal = "Escribe un código postal español de 5 cifras.";
  if (!/^[6-9]\d{8}$/.test(datos.telefono)) errores.telefono = "Escribe un teléfono español de 9 cifras.";

  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, datos };
}

/** Solo se permiten rutas internas al volver tras iniciar sesión (evita redirecciones a otras webs). */
export function rutaSegura(ruta: string | null | undefined, porDefecto = "/cuenta"): string {
  if (!ruta || !ruta.startsWith("/") || ruta.startsWith("//") || ruta.includes("\\")) return porDefecto;
  return ruta;
}

function unirLista(elementos: string[]): string {
  if (elementos.length <= 1) return elementos.join("");
  return `${elementos.slice(0, -1).join(", ")} y ${elementos.at(-1)}`;
}
