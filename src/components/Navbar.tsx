"use client";

import Image from "next/image";
import { useState } from "react";
import EstadoLocal from "@/components/EstadoLocal";
import type { Tramo } from "@/lib/horario";

const ENLACES = [
  { href: "#inicio", texto: "Inicio" },
  { href: "#carta", texto: "Carta" },
  { href: "#nosotros", texto: "Nosotros" },
  { href: "#contacto", texto: "Contacto" },
];

export default function Navbar({ tramos = null }: { tramos?: Tramo[] | null }) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-noche/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <a
          href="#inicio"
          onClick={cerrar}
          aria-label="Nahuel Pizzas, ir al inicio"
          className="flex min-w-0 items-center gap-3"
        >
          <Image
            src="/images/logo-nahuel.webp"
            alt=""
            width={80}
            height={80}
            priority
            className="size-11 shrink-0"
          />
          <span className="flex min-w-0 flex-col leading-none">
            <span className="font-display text-xl font-bold tracking-tight text-calido sm:text-2xl">
              Nahuel Pizzas
            </span>
            <span className="mt-1 text-[10px] font-medium tracking-[0.2em] whitespace-nowrap text-humo uppercase">
              Pizzería artesanal
            </span>
          </span>
        </a>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm font-medium text-calido/80">
            {ENLACES.map((e) => (
              <li key={e.href}>
                <a href={e.href} className="transition hover:text-calido">
                  {e.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {tramos ? (
          <div className="hidden lg:block">
            <EstadoLocal tramos={tramos} />
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          aria-controls="menu-movil"
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-white/15 md:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5" aria-hidden>
            {abierto ? (
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {tramos ? (
        <div className="border-t border-white/[.06] lg:hidden">
          <EstadoLocal tramos={tramos} variante="franja" />
        </div>
      ) : null}

      {abierto ? (
        <nav id="menu-movil" aria-label="Menú móvil" className="border-t border-white/10 bg-noche md:hidden">
          <ul className="mx-auto max-w-6xl px-5 py-3">
            {ENLACES.map((e) => (
              <li key={e.href}>
                <a
                  href={e.href}
                  onClick={cerrar}
                  className="block border-b border-white/[.06] py-3.5 text-lg font-medium last:border-0"
                >
                  {e.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
