import Image from "next/image";
import type { ReactNode } from "react";

/** Diseño a dos columnas de entrar y registro: formulario y foto de montaña. */
export function MarcoCuenta({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 lg:grid-cols-2 lg:py-20">
      <div className="mx-auto w-full max-w-md">
        <p className="etiqueta text-senal">Tu cuenta</p>
        <h1 className="titular mt-3 text-6xl">{titulo}</h1>
        <p className="mt-4 text-niebla">{subtitulo}</p>
        <div className="mt-10">{children}</div>
      </div>
      <div className="relative hidden min-h-[36rem] overflow-hidden lg:block">
        <Image src="/imagenes/coleccion-invierno.jpg" alt="" fill sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-grafito/80 to-transparent" />
        <p className="titular absolute bottom-8 left-8 right-8 text-4xl">Tus pedidos, tus tallas, tu ruta.</p>
      </div>
    </div>
  );
}
