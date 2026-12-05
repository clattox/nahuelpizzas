"use client";

import { useEffect, useRef, useState } from "react";

type Enlace = { id: string; texto: string };

// Menú de categorías de la carta: queda fijo bajo el navbar mientras se recorre la carta.
export default function CartaNav({ enlaces }: { enlaces: Enlace[] }) {
  const [activo, setActivo] = useState("");
  const lista = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const secciones = enlaces
      .map((e) => document.getElementById(e.id))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) setActivo(e.target.id);
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    secciones.forEach((s) => io.observe(s));
    return () => io.disconnect();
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
      className="sticky top-16 z-30 border-b border-noche/10 bg-crema/90 backdrop-blur-lg"
    >
      <ul ref={lista} className="mx-auto flex max-w-5xl gap-2 px-5 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {enlaces.map((e) => {
          const esActivo = activo === e.id;
          return (
            <li key={e.id} className="shrink-0">
              <a
                href={`#${e.id}`}
                data-id={e.id}
                aria-current={esActivo ? "true" : undefined}
                className={`flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold transition-all duration-200 ${
                  esActivo
                    ? "border-transparent bg-noche text-calido shadow-sm"
                    : "border-noche/20 bg-transparent text-noche hover:border-noche/60 hover:bg-noche/5"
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
