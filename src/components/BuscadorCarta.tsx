"use client";

import { useMemo, useState } from "react";
import { AgregarFila, AgregarPizza, AgregarSushi, type Tamano } from "@/components/Carrito";

export type EntradaBusqueda = {
  id: string;
  nombre: string;
  texto: string;
  seccion: string;
  ancla: string;
  tipo: "pizza" | "fila" | "sushi";
  precio?: number;
  detalle?: string;
  tamanos?: Tamano[];
};

const clp = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

const normalizar = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const MAX = 12;

/** Buscador de la carta: filtra por nombre, ingredientes y sección, y deja agregar al pedido desde el resultado. */
export default function BuscadorCarta({ entradas }: { entradas: EntradaBusqueda[] }) {
  const [q, setQ] = useState("");

  const indice = useMemo(
    () => entradas.map((e) => ({ e, clave: normalizar(`${e.nombre} ${e.texto} ${e.detalle ?? ""} ${e.seccion}`) })),
    [entradas],
  );

  const palabras = normalizar(q).split(/\s+/).filter(Boolean);
  const activo = normalizar(q).trim().length >= 2;
  const todos = activo ? indice.filter(({ clave }) => palabras.every((p) => clave.includes(p))).map(({ e }) => e) : [];
  const resultados = todos.slice(0, MAX);

  return (
    <div className="mx-auto mt-8 max-w-2xl">
      <label htmlFor="buscar-carta" className="sr-only">
        Buscar en la carta
      </label>
      <div className="relative">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-tinta"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          id="buscar-carta"
          type="search"
          value={q}
          onChange={(ev) => setQ(ev.target.value)}
          placeholder="Busca tu pizza, roll, completo o bebida…"
          autoComplete="off"
          enterKeyHint="search"
          className="min-h-12 w-full rounded-full border border-noche/20 bg-calido py-3 pr-12 pl-12 text-base text-noche placeholder:text-tinta/70 focus:border-tomate-btn focus:ring-2 focus:ring-tomate-btn/30 focus:outline-none"
        />
        {q ? (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label="Borrar búsqueda"
            className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-lg text-tinta transition hover:bg-noche/10"
          >
            ×
          </button>
        ) : null}
      </div>

      <p role="status" className="sr-only">
        {activo ? `${todos.length} resultado${todos.length === 1 ? "" : "s"}` : ""}
      </p>

      {activo ? (
        <div className="mt-4 text-left">
          {resultados.length === 0 ? (
            <p className="rounded-2xl border border-noche/10 bg-calido p-5 text-center text-[15px] text-tinta">
              No encontramos «{q.trim()}». Prueba con otra palabra, o mira la carta completa más abajo.
            </p>
          ) : (
            <ul className="grid gap-3">
              {resultados.map((e) => (
                <li key={e.id} className="rounded-2xl border border-noche/10 bg-calido p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-lg leading-tight font-bold text-noche">{e.nombre}</p>
                      <a href={`#${e.ancla}`} className="text-xs font-semibold tracking-wide text-tomate-txt uppercase hover:underline">
                        {e.seccion}
                      </a>
                    </div>
                    {e.tipo !== "pizza" && e.precio ? (
                      <span className="shrink-0 font-bold text-tomate-btn tabular-nums">{clp.format(e.precio)}</span>
                    ) : null}
                  </div>
                  {e.texto ? <p className="mt-2 text-[15px] leading-relaxed text-tinta">{e.texto}</p> : null}
                  {e.detalle ? <p className="mt-1 text-sm text-tinta">{e.detalle}</p> : null}
                  <div className="mt-3">
                    {e.tipo === "pizza" ? (
                      <AgregarPizza id={e.id} nombre={e.nombre} tamanos={e.tamanos ?? []} />
                    ) : e.tipo === "sushi" ? (
                      <AgregarSushi id={e.id} nombre={e.nombre} detalle={e.detalle ?? ""} precio={e.precio ?? 0} />
                    ) : (
                      <div className="flex justify-end">
                        <AgregarFila id={e.id} nombre={e.nombre} detalle={e.detalle ?? ""} precio={e.precio ?? 0} />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {todos.length > MAX ? (
            <p className="mt-3 text-center text-sm text-tinta">
              Hay {todos.length - MAX} resultados más: agrega una palabra para afinar la búsqueda.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
