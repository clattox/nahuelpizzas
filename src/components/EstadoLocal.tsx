"use client";

import { useEffect, useState } from "react";
import { estadoAhora, type Estado, type Tramo } from "@/lib/horario";

const DIAS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function ahoraEnChile() {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => partes.find((p) => p.type === t)?.value ?? "0";
  return { dia: DIAS_EN.indexOf(get("weekday")), min: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** Aviso «Abierto ahora / Cerrado ahora» según el horario, con la hora de Chile. Se calcula en el navegador. */
export default function EstadoLocal({ tramos }: { tramos: Tramo[] }) {
  const [estado, setEstado] = useState<Estado | null>(null);

  useEffect(() => {
    const calcular = () => {
      const { dia, min } = ahoraEnChile();
      setEstado(dia < 0 ? null : estadoAhora(tramos, dia, min));
    };
    calcular();
    const id = setInterval(calcular, 60_000);
    return () => clearInterval(id);
  }, [tramos]);

  if (!estado) return <div className="mt-6 h-8" aria-hidden />;

  return (
    <p
      role="status"
      className="mx-auto mt-6 inline-flex min-h-8 items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-1.5 text-sm font-semibold text-calido"
    >
      <span
        aria-hidden
        className={`size-2.5 rounded-full ${estado.abierto ? "bg-emerald-400" : "bg-humo"}`}
      />
      {estado.texto}
    </p>
  );
}
