import type { ReactNode } from "react";

/* Íconos de línea del pie de página (todos con el mismo trazo, para que se vean como una familia). */

function Base({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export const IcPin = () => (
  <Base>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Base>
);
export const IcReloj = () => (
  <Base>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Base>
);
export const IcTelefono = () => (
  <Base>
    <path d="M5 4h3.5l1.5 4-2 1.3a11 11 0 0 0 5.7 5.7L15 13l4 1.5V18a2 2 0 0 1-2 2A13 13 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </Base>
);
export const IcSobre = () => (
  <Base>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </Base>
);
export const IcTarjeta = () => (
  <Base>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18M7 15h3" />
  </Base>
);
export const IcBilletes = () => (
  <Base>
    <rect x="3" y="7" width="18" height="10" rx="2" />
    <circle cx="12" cy="12" r="2.2" />
    <path d="M6.5 12h.01M17.5 12h.01" />
  </Base>
);
export const IcCarta = () => (
  <Base>
    <path d="M12 3 3 8l9 5 9-5-9-5Z" />
    <path d="m3 13 9 5 9-5" />
  </Base>
);
export const IcWhatsApp = () => (
  <Base>
    <path d="M20 11.5A8 8 0 0 1 8.4 18.6L4 20l1.4-4.2A8 8 0 1 1 20 11.5Z" />
    <path d="M9.5 9c.3 2 2.5 4.2 4.5 4.5l1.2-1.2-1.8-1-.8.7a3.7 3.7 0 0 1-1.6-1.6l.7-.8-1-1.8L9.5 9Z" />
  </Base>
);
export const IcInstagram = () => (
  <Base>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="3.8" />
    <path d="M17.2 6.8h.01" />
  </Base>
);
export const IcEscudo = () => (
  <Base>
    <path d="M12 3 5 6v5.5c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Base>
);
export const IcGalleta = () => (
  <Base>
    <path d="M21 12a9 9 0 1 1-9-9 3 3 0 0 0 3 3 3 3 0 0 0 3 3 3 3 0 0 0 3 3Z" />
    <path d="M9 10h.01M8.5 15h.01M13 14h.01M15 17h.01" />
  </Base>
);
export const IcAjustes = () => (
  <Base>
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </Base>
);

/** Fila con ícono a la izquierda y contenido a la derecha; todas comparten alineación y espaciado. */
export function FilaPie({ icono, children }: { icono: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-1.5">
      <span className="mt-[3px] shrink-0 text-tomate-claro">{icono}</span>
      <div className="min-w-0 leading-relaxed">{children}</div>
    </div>
  );
}
