import type { Metadata } from "next";
import { Suspense } from "react";
import { AvisoCuentasDemo } from "@/components/AvisoCuentasDemo";
import { FormularioEntrar } from "@/components/cuenta/FormularioEntrar";
import { MarcoCuenta } from "@/components/cuenta/MarcoCuenta";
import { rutaSegura } from "@/lib/cuenta/validacion";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default function PaginaEntrar({ searchParams }: PageProps<"/cuenta/entrar">) {
  return (
    <MarcoCuenta titulo="Entrar" subtitulo="Accede para tramitar tus pedidos y ver su estado.">
      <div className="space-y-6">
        <AvisoCuentasDemo />
        <Suspense fallback={<div className="h-72 animate-pulse bg-grafito-2" />}>
          <Formulario searchParams={searchParams} />
        </Suspense>
      </div>
    </MarcoCuenta>
  );
}

async function Formulario({ searchParams }: { searchParams: PageProps<"/cuenta/entrar">["searchParams"] }) {
  const { siguiente } = await searchParams;
  return <FormularioEntrar siguiente={rutaSegura(typeof siguiente === "string" ? siguiente : null)} />;
}
