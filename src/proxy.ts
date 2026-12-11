import { NextResponse, type NextRequest } from "next/server";
import { aSesion, refrescarApi } from "@/lib/cuenta/api-identidad";
import { abrir, sellar } from "@/lib/sesion/cifrado";
import { COOKIE_SESION, DURACION_SESION_SEGUNDOS, opcionesCookie, type Sesion } from "@/lib/sesion/tipos";

/** Margen para renovar el token de acceso antes de que caduque. */
const MARGEN_MS = 60_000;

/**
 * Protege las páginas de la cuenta, el checkout y los pedidos:
 * - Sin sesión, manda a «Entrar» y luego vuelve a donde se iba.
 * - Con la API real, si el token de acceso está a punto de caducar lo renueva con el de refresco,
 *   así las páginas siempre llegan con un token válido.
 */
export async function proxy(peticion: NextRequest) {
  const sesion = await abrir<Sesion>(peticion.cookies.get(COOKIE_SESION)?.value);
  if (!sesion?.usuario) return aEntrar(peticion);

  if (sesion.modo !== "api" || !sesion.tokens || sesion.tokens.caducaEn - Date.now() > MARGEN_MS) {
    return NextResponse.next();
  }

  // Las precargas de Next.js no renuevan: cada token de refresco sirve una sola vez (NexusCommerce los rota)
  // y varias precargas a la vez se pisarían. La renovación la hace la navegación de verdad.
  const esPrecarga = peticion.headers.has("next-router-prefetch") || peticion.headers.get("purpose") === "prefetch";
  const accesoVigente = sesion.tokens.caducaEn > Date.now();
  if (esPrecarga && accesoVigente) return NextResponse.next();

  const renovada = await refrescarApi(sesion.tokens.refresco);
  if (!renovada.ok) {
    // Si otra petición ya lo renovó a la vez, el token actual aún sirve: se deja pasar sin tocar la cookie.
    if (accesoVigente && renovada.estado !== 0) return NextResponse.next();
    // Token de refresco caducado o revocado (y el de acceso también): hay que volver a entrar.
    const respuesta = aEntrar(peticion);
    respuesta.cookies.delete(COOKIE_SESION);
    return respuesta;
  }

  const valor = await sellar({ ...aSesion(renovada.datos) }, DURACION_SESION_SEGUNDOS);
  // La cookie nueva va en la petición (para que la página la lea ya) y en la respuesta (para el navegador).
  peticion.cookies.set(COOKIE_SESION, valor);
  const respuesta = NextResponse.next({ request: { headers: peticion.headers } });
  respuesta.cookies.set(COOKIE_SESION, valor, opcionesCookie());
  return respuesta;
}

function aEntrar(peticion: NextRequest) {
  const destino = new URL("/cuenta/entrar", peticion.url);
  destino.searchParams.set("siguiente", peticion.nextUrl.pathname + peticion.nextUrl.search);
  return NextResponse.redirect(destino);
}

export const config = {
  // «/cuenta» y lo que cuelga de ella, salvo entrar y registro; el checkout y los pedidos.
  matcher: ["/cuenta", "/checkout", "/pedido/:path*"],
};
