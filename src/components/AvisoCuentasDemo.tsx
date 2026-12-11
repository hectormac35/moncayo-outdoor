import { DespertarApi } from "@/components/DespertarApi";
import { modoCuentas } from "@/lib/cuenta/cuentas";

/** En modo demo no hay base de datos de usuarios: se avisa para que nadie escriba una contraseña real. */
export function AvisoCuentasDemo() {
  // Con la API real no hay aviso: se aprovecha para despertarla mientras la persona escribe.
  if (modoCuentas() !== "demo") return <DespertarApi />;

  return (
    <p className="border border-senal/40 px-4 py-3 text-sm text-niebla">
      <span className="mr-2 inline-block rounded-full border border-senal/50 px-2 py-0.5 font-display text-xs uppercase tracking-widest text-senal">
        Modo demo
      </span>
      Sin la API de NexusCommerce no hay base de datos de usuarios: cualquier correo válido entra y los pedidos son de prueba. No uses una contraseña real.
    </p>
  );
}
