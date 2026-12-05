"use client";

import { useEffect, useRef, useState } from "react";

type Enlace = { id: string; texto: string };

export default function SectionNav({ enlaces }: { enlaces: Enlace[] }) {
  const [activo, setActivo] = useState<string>("");
  const lista = useRef<HTMLUListElement>(null);
  const barra = useRef<HTMLDivElement>(null);

  // Sección visible según el scroll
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
      { rootMargin: "-40% 0px -55% 0px" },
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

  // Barra de progreso de lectura
  useEffect(() => {
    let raf = 0;
    const actualizar = () => {
      raf = 0;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, window.scrollY / total) : 0;
      if (barra.current) barra.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(actualizar);
    };
    actualizar();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <nav
      aria-label="Categorías de la carta"
      className="sticky top-0 z-40 border-b border-white/10 bg-noche/70 backdrop-blur-xl"
    >
      <div
        ref={barra}
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-ambar to-brasa"
      />
      <ul
        ref={lista}
        className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden"
      >
        {enlaces.map((e) => {
          const esActivo = activo === e.id;
          return (
            <li key={e.id} className="shrink-0">
              <a
                href={`#${e.id}`}
                data-id={e.id}
                aria-current={esActivo ? "true" : undefined}
                className={`block rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-300 ${
                  esActivo
                    ? "border-transparent bg-gradient-to-r from-ambar to-brasa text-noche shadow-[0_0_24px_-4px_rgba(245,166,35,.6)]"
                    : "border-white/15 text-crema/80 hover:border-ambar/60 hover:text-ambar"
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
