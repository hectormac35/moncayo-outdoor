import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { VaciarCarrito } from "@/components/checkout/VaciarCarrito";
import { euros } from "@/lib/formato";
import { obtenerPedido } from "@/lib/pedidos/pedidos";
import { leerSesion } from "@/lib/sesion/sesion";

export const metadata: Metadata = { title: "Pedido", robots: { index: false } };

export default function PaginaPedido(props: PageProps<"/pedido/[id]">) {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <Suspense fallback={<div className="h-96 animate-pulse bg-grafito-2" />}>
        <DetallePedido {...props} />
      </Suspense>
    </div>
  );
}

async function DetallePedido({ params, searchParams }: PageProps<"/pedido/[id]">) {
  const [{ id }, { nuevo }] = await Promise.all([params, searchParams]);
  const sesion = await leerSesion();
  if (!sesion) redirect(`/cuenta/entrar?siguiente=/pedido/${id}`);

  const pedido = await obtenerPedido(sesion, id);
  if (!pedido) notFound();
  const recienHecho = nuevo === "1";

  return (
    <>
      {recienHecho && <VaciarCarrito />}
      <p className="etiqueta text-senal">{recienHecho ? "Pedido confirmado" : "Detalle del pedido"}</p>
      <h1 className="titular mt-3 text-6xl md:text-7xl">{recienHecho ? `¡Gracias, ${sesion.usuario.nombre}!` : `Pedido ${pedido.id.slice(0, 8).toUpperCase()}`}</h1>
      {recienHecho && (
        <p className="mt-4 max-w-xl text-lg text-hielo/80">
          Hemos recibido tu pedido <strong className="text-hielo">{pedido.id.slice(0, 8).toUpperCase()}</strong>.
          {pedido.modo === "demo" ? " Es un pedido de demostración: no se envía nada ni se cobra nada." : " Te avisaremos cuando salga del almacén."}
        </p>
      )}

      <dl className="mt-10 grid gap-6 border-y border-grafito-3 py-6 text-sm sm:grid-cols-3">
        <div><dt className="etiqueta">Fecha</dt><dd className="mt-1">{fecha(pedido.fecha)}</dd></div>
        <div><dt className="etiqueta">Estado</dt><dd className="mt-1">{pedido.estado}</dd></div>
        <div><dt className="etiqueta">Total</dt><dd className="mt-1 text-lg font-semibold">{euros(pedido.total)}</dd></div>
      </dl>

      {pedido.lineas.length > 0 && (
        <section className="mt-10">
          <h2 className="titular text-3xl">Artículos</h2>
          <ul className="mt-4 divide-y divide-grafito-3">
            {pedido.lineas.map((linea, i) => (
              <li key={`${linea.productoId}-${linea.talla}-${linea.color}-${i}`} className="flex justify-between gap-4 py-4">
                <div>
                  <p className="font-medium">{linea.nombre}</p>
                  <p className="text-sm text-niebla">
                    {[linea.talla && `Talla ${linea.talla}`, linea.color, `${linea.cantidad} × ${euros(linea.precioUnitario)}`].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <p className="font-semibold">{euros(linea.precioUnitario * linea.cantidad)}</p>
              </li>
            ))}
          </ul>
          <dl className="ml-auto mt-4 max-w-xs space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{euros(pedido.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Envío</dt><dd>{pedido.envio === 0 ? "Gratis" : euros(pedido.envio)}</dd></div>
            <div className="flex justify-between border-t border-grafito-3 pt-2 text-base font-semibold"><dt>Total</dt><dd>{euros(pedido.total)}</dd></div>
          </dl>
        </section>
      )}

      {pedido.datosEnvio && (
        <section className="mt-10">
          <h2 className="titular text-3xl">Envío a</h2>
          <address className="mt-4 not-italic leading-relaxed text-hielo/85">
            {pedido.datosEnvio.nombre} {pedido.datosEnvio.apellidos}
            <br />
            {pedido.datosEnvio.direccion}
            <br />
            {pedido.datosEnvio.codigoPostal} {pedido.datosEnvio.ciudad} ({pedido.datosEnvio.provincia})
            <br />
            Tel. {pedido.datosEnvio.telefono}
          </address>
        </section>
      )}

      <div className="mt-12 flex flex-wrap gap-4">
        <Link href="/cuenta" className="border border-grafito-3 px-6 py-4 font-display uppercase tracking-wider transition hover:border-hielo">
          Mis pedidos
        </Link>
        <Link href="/productos" className="bg-senal px-6 py-4 font-display font-bold uppercase tracking-wider text-grafito transition hover:bg-senal-oscuro">
          Seguir comprando
        </Link>
      </div>
    </>
  );
}

function fecha(iso: string) {
  return new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Madrid" }).format(new Date(iso));
}
