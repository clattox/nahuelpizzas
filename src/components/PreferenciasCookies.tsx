"use client";

import { guardarEleccion } from "@/lib/consentimiento";

export default function PreferenciasCookies({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => guardarEleccion("pendiente")} className={className}>
      Preferencias de cookies
    </button>
  );
}
