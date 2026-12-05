import { useSyncExternalStore } from "react";

/* Elección de cookies de la persona (aceptar o rechazar), guardada en su navegador.
   Solo se usa para no volver a preguntar y para decidir si se carga el mapa de Google. */

const CLAVE = "nahuel-cookies-v1";
const VIGENCIA_MS = 180 * 24 * 60 * 60 * 1000; // se vuelve a preguntar cada ~6 meses
const EVENTO = "nahuel-cookies-cambio";

export type Eleccion = "si" | "no" | "pendiente";

// Respaldo por si el navegador no permite almacenamiento: la elección vale mientras la página siga abierta.
let enMemoria: Eleccion | null = null;

function leer(): Eleccion {
  if (enMemoria) return enMemoria;
  try {
    const raw = window.localStorage.getItem(CLAVE);
    if (!raw) return "pendiente";
    const d = JSON.parse(raw) as { t?: unknown; v?: unknown };
    if (typeof d.t !== "number" || Date.now() - d.t > VIGENCIA_MS) return "pendiente";
    return d.v === "si" || d.v === "no" ? d.v : "pendiente";
  } catch {
    return "pendiente";
  }
}

export function guardarEleccion(v: Eleccion) {
  enMemoria = v === "pendiente" ? null : v;
  try {
    if (v === "pendiente") window.localStorage.removeItem(CLAVE);
    else window.localStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), v }));
  } catch {
    /* sin almacenamiento: queda solo en memoria */
  }
  window.dispatchEvent(new Event(EVENTO));
}

function suscribir(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENTO, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENTO, cb);
  };
}

/** "cargando" solo en el servidor y en la primera pintura; después "si" | "no" | "pendiente". */
export function useEleccionCookies(): Eleccion | "cargando" {
  return useSyncExternalStore<Eleccion | "cargando">(suscribir, leer, () => "cargando");
}
