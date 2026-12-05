export type Tramo = { dias: number[]; abre: number; cierra: number };

const DIAS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

function indiceDia(texto: string): number {
  const t = texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  const i = DIAS.indexOf(t);
  return i >= 0 ? i : DIAS.indexOf(t.replace(/s$/, "")); // «domingos», «sábados»
}

function minutos(h: string, m: string) {
  return Number(h) * 60 + Number(m);
}

/** Lee líneas como «Lunes a sábado: 12:00 a 00:00 h». Si alguna no se entiende, devuelve null (no se muestra el aviso). */
export function leerHorario(lineas: string[]): Tramo[] | null {
  const tramos: Tramo[] = [];
  for (const linea of lineas) {
    const m = linea.match(/^(.+?):\s*(\d{1,2}):(\d{2})\s*(?:a|-|–)\s*(\d{1,2}):(\d{2})\s*(?:h|hrs)?\.?$/i);
    if (!m) return null;
    const dias: number[] = [];
    const bloques = m[1].split(/\s+y\s+|,\s*/i);
    for (const b of bloques) {
      const rango = b.split(/\s+a\s+/i);
      if (rango.length === 1) {
        const d = indiceDia(rango[0]);
        if (d < 0) return null;
        dias.push(d);
      } else if (rango.length === 2) {
        const d1 = indiceDia(rango[0]);
        const d2 = indiceDia(rango[1]);
        if (d1 < 0 || d2 < 0) return null;
        for (let d = d1; ; d = (d + 1) % 7) {
          dias.push(d);
          if (d === d2) break;
        }
      } else return null;
    }
    const abre = minutos(m[2], m[3]);
    const cierra = minutos(m[4], m[5]);
    if (abre > 1439 || cierra > 1440 || abre === cierra) return null;
    tramos.push({ dias, abre, cierra });
  }
  return tramos.length ? tramos : null;
}

const hhmm = (min: number) =>
  `${String(Math.floor((min % 1440) / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export type Estado = { abierto: boolean; texto: string };

/** dia: 0=domingo…6=sábado; min: minutos desde las 00:00, hora de Chile. */
export function estadoAhora(tramos: Tramo[], dia: number, min: number): Estado {
  const fin = (t: Tramo) => (t.cierra <= t.abre ? t.cierra + 1440 : t.cierra);
  // Tramos de hoy (ahora) y de ayer que cruzan la medianoche (ahora + 1440).
  for (const t of tramos) {
    if (t.dias.includes(dia) && min >= t.abre && min < fin(t))
      return { abierto: true, texto: `¡Estamos atendiendo! Cerramos a las ${hhmm(fin(t))} h` };
    if (t.dias.includes((dia + 6) % 7) && min + 1440 < fin(t))
      return { abierto: true, texto: `¡Estamos atendiendo! Cerramos a las ${hhmm(fin(t))} h` };
  }
  for (let i = 0; i < 8; i++) {
    const d = (dia + i) % 7;
    const abres = tramos
      .filter((t) => t.dias.includes(d) && (i > 0 || t.abre > min))
      .map((t) => t.abre)
      .sort((a, b) => a - b);
    if (abres.length) {
      const cuando = i === 0 ? "hoy" : i === 1 ? "mañana" : `el ${["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][d]}`;
      return { abierto: false, texto: `Ahora estamos cerrados · abrimos ${cuando} a las ${hhmm(abres[0])} h` };
    }
  }
  return { abierto: false, texto: "Ahora estamos cerrados" };
}
