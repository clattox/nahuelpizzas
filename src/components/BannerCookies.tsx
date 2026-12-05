"use client";

import Link from "next/link";
import { guardarEleccion, useEleccionCookies } from "@/lib/consentimiento";

const boton =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-white/30 px-6 py-2.5 text-sm font-bold text-calido transition hover:bg-white/10 sm:flex-none";

export default function BannerCookies() {
  const eleccion = useEleccionCookies();
  if (eleccion !== "pendiente") return null;

  return (
    <section
      role="region"
      aria-label="Aviso de cookies"
      className="fixed inset-x-0 bottom-0 z-[45] border-t border-white/15 bg-noche/95 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-calido shadow-2xl shadow-black/50 backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <p className="text-sm leading-relaxed text-calido/85">
          Este sitio recuerda tu pedido en tu navegador. El mapa de Google solo se carga si lo aceptas, porque Google
          puede usar cookies.{" "}
          <Link href="/cookies" className="underline underline-offset-4">
            Más información
          </Link>
          .
        </p>
        <div className="flex gap-3">
          <button type="button" className={boton} onClick={() => guardarEleccion("no")}>
            Rechazar
          </button>
          <button type="button" className={boton} onClick={() => guardarEleccion("si")}>
            Aceptar
          </button>
        </div>
      </div>
    </section>
  );
}
