"use client";

import { guardarEleccion, useEleccionCookies } from "@/lib/consentimiento";

/* El mapa de Google solo se carga si la persona aceptó las cookies. */
export default function MapaGoogle({ src, titulo, enlace }: { src: string; titulo: string; enlace: string }) {
  const eleccion = useEleccionCookies();

  if (eleccion === "si") {
    return (
      <iframe
        title={titulo}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 size-full border-0"
      />
    );
  }

  return (
    <div className="absolute inset-0 grid place-items-center bg-white/5 p-5 text-center">
      <div className="max-w-md">
        <p className="text-sm leading-relaxed text-calido/85">
          Para ver el mapa aquí, acepta las cookies de Google Maps. También puedes abrirlo directamente en Google.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => guardarEleccion("si")}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-tomate-btn px-5 whitespace-nowrap py-2.5 text-sm font-bold text-calido transition hover:bg-tomate-osc"
          >
            Aceptar y ver el mapa
          </button>
          <a
            href={enlace}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/30 px-5 py-2.5 text-sm font-bold whitespace-nowrap text-calido transition hover:bg-white/10"
          >
            Abrir en Google Maps
          </a>
        </div>
      </div>
    </div>
  );
}
