"use client";

import { useState } from "react";

/* El mapa de Google solo se carga cuando la persona lo pide: así Google no recibe datos de la visita antes. */
export default function MapaGoogle({ src, titulo, enlace }: { src: string; titulo: string; enlace: string }) {
  const [cargado, setCargado] = useState(false);

  if (cargado) {
    return (
      <iframe
        title={titulo}
        src={src}
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 size-full border-0"
      />
    );
  }

  return (
    <div className="absolute inset-0 grid place-items-center bg-white/5 p-5 text-center">
      <div className="max-w-md">
        <p className="text-sm leading-relaxed text-calido/85">
          El mapa lo entrega Google, que puede usar cookies. Solo se carga si lo pides.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setCargado(true)}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-tomate-btn px-5 py-2.5 text-sm font-bold whitespace-nowrap text-calido transition hover:bg-tomate-osc"
          >
            Ver el mapa aquí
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
