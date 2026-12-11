import type { Metadata } from "next";
import { Suspense } from "react";
import { AvisoCuentasDemo } from "@/components/AvisoCuentasDemo";
import { FormularioRegistro } from "@/components/cuenta/FormularioRegistro";
import { MarcoCuenta } from "@/components/cuenta/MarcoCuenta";
import { rutaSegura } from "@/lib/cuenta/validacion";

export const metadata: Metadata = { title: "Crear cuenta", robots: { index: false } };

export default function PaginaRegistro({ searchParams }: PageProps<"/cuenta/registro">) {
  return (
    <MarcoCuenta titulo="Crear cuenta" subtitulo="Un minuto y ya puedes comprar y seguir tus pedidos.">
      <div className="space-y-6">
        <AvisoCuentasDemo />
        <Suspense fallback={<div className="h-96 animate-pulse bg-grafito-2" />}>
          <Formulario searchParams={searchParams} />
        </Suspense>
      </div>
    </MarcoCuenta>
  );
}

async function Formulario({ searchParams }: { searchParams: PageProps<"/cuenta/registro">["searchParams"] }) {
  const { siguiente } = await searchParams;
  return <FormularioRegistro siguiente={rutaSegura(typeof siguiente === "string" ? siguiente : null)} />;
}
