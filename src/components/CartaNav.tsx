"use client";

import { useEffect, useRef, useState } from "react";

type Enlace = { id: string; texto: string };

// Menú de categorías de la carta: queda fijo bajo el navbar mientras se recorre la carta.
export default function CartaNav({ enlaces }: { enlaces: Enlace[] }) {
  const [activo, setActivo] = useState("");
  const lista = useRef<HTMLUListElement>(null);

  // Sección activa: la última cuyo borde superior ya pasó la línea bajo el menú fijo.
  // Si el usuario acaba de tocar una categoría, se respeta su elección mientras dura el desplazamiento.
  const bloqueoHasta = useRef(0);
  const activoRef = useRef("");

  useEffect(() => {
    const LINEA = 190; // navbar (64) + menú de categorías (~48) + margen
    let raf = 0;
    const calcular = () => {
      raf = 0;
      if (Date.now() < bloqueoHasta.current) return;
      // Gana la sección que cruza la línea con el borde superior más bajo. Con empate (Completos y Papas
      // comparten fila en escritorio) se mantiene la que ya estaba activa, o si no, la primera de la lista.
      const cruzan: { id: string; top: number }[] = [];
      for (const e of enlaces) {
        const el = document.getElementById(e.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= LINEA && r.bottom > LINEA) cruzan.push({ id: e.id, top: r.top });
      }
      const mejor = Math.max(...cruzan.map((c) => c.top));
      const empatadas = cruzan.filter((c) => c.top >= mejor - 2);
      const actual = empatadas.some((c) => c.id === activoRef.current) ? activoRef.current : (empatadas[0]?.id ?? "");
      activoRef.current = actual;
      setActivo(actual); // pasada la última sección (nosotros, ubicación…) no se resalta nada
    };
    const alScroll = () => {
      if (!raf) raf = requestAnimationFrame(calcular);
    };
    calcular();
    window.addEventListener("scroll", alScroll, { passive: true });
    window.addEventListener("resize", alScroll);
    return () => {
      window.removeEventListener("scroll", alScroll);
      window.removeEventListener("resize", alScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [enlaces]);

  // Mantiene visible el botón activo en el carrusel horizontal (móvil)
  useEffect(() => {
    const cont = lista.current;
    if (!cont || !activo) return;
    const btn = cont.querySelector<HTMLElement>(`[data-id="${activo}"]`);
    if (!btn) return;
    cont.scrollTo({
      left: btn.offsetLeft - cont.clientWidth / 2 + btn.clientWidth / 2,
      behavior: "smooth",
    });
  }, [activo]);

  if (enlaces.length === 0) return null;

  return (
    <nav
      aria-label="Categorías de la carta"
      className="sticky top-[6.1rem] z-30 lg:top-16 border-b border-noche/10 bg-crema/90 backdrop-blur-lg"
    >
      <ul
        ref={lista}
        className="mx-auto flex max-w-5xl overflow-x-auto px-2 [scrollbar-width:none] sm:gap-2 sm:px-5 sm:py-2 [&::-webkit-scrollbar]:hidden"
      >
        {enlaces.map((e) => {
          const esActivo = activo === e.id;
          return (
            <li key={e.id} className="flex-auto sm:flex-none">
              <a
                href={`#${e.id}`}
                data-id={e.id}
                aria-current={esActivo ? "true" : undefined}
                onClick={() => {
                  setActivo(e.id);
                  activoRef.current = e.id;
                  bloqueoHasta.current = Date.now() + 900;
                }}
                className={`relative flex min-h-12 items-center justify-center px-2 text-[13px] max-[350px]:px-1 max-[350px]:text-xs font-bold tracking-wide whitespace-nowrap transition-all duration-200 after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-full after:transition-opacity sm:min-h-11 sm:rounded-full sm:border sm:px-5 sm:text-sm sm:font-semibold sm:tracking-normal sm:after:hidden ${
                  esActivo
                    ? "text-tomate-btn after:bg-tomate-btn sm:border-transparent sm:bg-noche sm:text-calido sm:shadow-sm"
                    : "text-noche/70 after:opacity-0 sm:border-noche/20 sm:bg-transparent sm:text-noche sm:hover:border-noche/60 sm:hover:bg-noche/5"
                }`}
              >
                {e.texto}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
