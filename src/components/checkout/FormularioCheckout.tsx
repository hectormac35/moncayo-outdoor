"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { confirmarPedido } from "@/app/checkout/acciones";
import { BotonEnviar, Campo, MensajeError } from "@/components/formulario/Campo";
import { claveLinea, costeEnvio, subtotal } from "@/lib/carrito/logica";
import { useCarrito } from "@/lib/carrito/tienda-carrito";
import { useCarritoCargado } from "@/lib/carrito/usar-carrito-cargado";
import { euros } from "@/lib/formato";

export function FormularioCheckout({ nombre, apellidos, demo }: { nombre: string; apellidos: string; demo: boolean }) {
  const cargado = useCarritoCargado();
  const lineas = useCarrito((estado) => estado.lineas);
  const [estado, accion, pendiente] = useActionState(confirmarPedido, undefined);
  const v = estado?.valores;
  const e = estado?.errores;

  if (!cargado) return <div className="mt-10 h-96 animate-pulse bg-grafito-2" aria-hidden="true" />;

  if (lineas.length === 0) {
    return (
      <div className="mt-10 border border-grafito-3 p-10 text-center">
        <p className="text-niebla">Tu carrito está vacío.</p>
        <Link href="/productos" className="mt-6 inline-block bg-senal px-8 py-4 font-display text-lg font-bold uppercase tracking-wider text-grafito hover:bg-senal-oscuro">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  // Solo viaja qué producto, cuántas unidades, talla y color. El precio lo decide el servidor.
  const lineasParaEnviar = JSON.stringify(lineas.map(({ productoId, talla, color, cantidad }) => ({ productoId, talla, color, cantidad })));
  const base = subtotal(lineas);
  const envio = costeEnvio(lineas);

  return (
    <form action={accion} noValidate className="mt-10 grid gap-12 lg:grid-cols-[1fr_24rem]">
      <input type="hidden" name="lineas" value={lineasParaEnviar} />

      <div className="space-y-10">
        <MensajeError mensaje={estado?.error} />

        <fieldset className="space-y-5">
          <legend className="titular mb-6 text-3xl">1 · Datos de envío</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo etiqueta="Nombre" name="nombre" autoComplete="given-name" required defaultValue={v?.nombre ?? nombre} error={e?.nombre} />
            <Campo etiqueta="Apellidos" name="apellidos" autoComplete="family-name" required defaultValue={v?.apellidos ?? apellidos} error={e?.apellidos} />
          </div>
          <Campo etiqueta="Dirección" name="direccion" autoComplete="street-address" required placeholder="Calle, número, piso" defaultValue={v?.direccion} error={e?.direccion} />
          <div className="grid gap-5 sm:grid-cols-3">
            <Campo etiqueta="Código postal" name="codigoPostal" autoComplete="postal-code" inputMode="numeric" maxLength={5} required defaultValue={v?.codigoPostal} error={e?.codigoPostal} />
            <Campo etiqueta="Ciudad" name="ciudad" autoComplete="address-level2" required defaultValue={v?.ciudad} error={e?.ciudad} />
            <Campo etiqueta="Provincia" name="provincia" autoComplete="address-level1" required defaultValue={v?.provincia} error={e?.provincia} />
          </div>
          <Campo etiqueta="Teléfono" name="telefono" type="tel" autoComplete="tel" required ayuda="Para que el transportista pueda avisarte." defaultValue={v?.telefono} error={e?.telefono} />
        </fieldset>

        <fieldset>
          <legend className="titular mb-6 text-3xl">2 · Pago</legend>
          <label className="flex cursor-pointer items-start gap-4 border border-senal p-5">
            <input type="radio" name="pago" value="demostracion" defaultChecked className="mt-1 accent-senal" />
            <span>
              <span className="block font-medium">Pago de demostración</span>
              <span className="mt-1 block text-sm text-niebla">
                Moncayo Outdoor es una tienda de portfolio: no se cobra nada ni se piden datos de tarjeta.
              </span>
            </span>
          </label>
        </fieldset>
      </div>

      <aside className="h-fit space-y-6 bg-grafito-2 p-6 lg:sticky lg:top-24">
        <h2 className="titular text-3xl">Tu pedido</h2>
        <ul className="divide-y divide-grafito-3">
          {lineas.map((linea) => (
            <li key={claveLinea(linea)} className="flex gap-4 py-4">
              {linea.imagen && <Image src={linea.imagen} alt="" width={64} height={80} className="h-20 w-16 object-cover" />}
              <div className="flex-1 text-sm">
                <p className="font-medium">{linea.nombre}</p>
                <p className="text-niebla">
                  {[linea.talla && `Talla ${linea.talla}`, linea.color, `${linea.cantidad} ud.`].filter(Boolean).join(" · ")}
                </p>
              </div>
              <p className="text-sm font-semibold">{euros(linea.precio * linea.cantidad)}</p>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-grafito-3 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{euros(base)}</dd></div>
          <div className="flex justify-between"><dt>Envío</dt><dd>{envio === 0 ? "Gratis" : euros(envio)}</dd></div>
          <div className="flex justify-between border-t border-grafito-3 pt-3 text-lg font-semibold"><dt>Total</dt><dd>{euros(base + envio)}</dd></div>
        </dl>
        <p className="text-xs text-niebla">
          {demo
            ? "El importe se vuelve a calcular en el servidor con los precios del catálogo."
            : "El importe final lo calcula NexusCommerce con los precios del catálogo."}
        </p>
        <BotonEnviar pendiente={pendiente}>Confirmar pedido</BotonEnviar>
      </aside>
    </form>
  );
}
