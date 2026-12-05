"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

/* Carrito de pedido sin servidor: vive en el navegador y termina en un mensaje de WhatsApp.
   No cobra ni guarda pedidos; el local confirma total, promociones y despacho por el chat. */

const clp = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

type Linea = { id: string; nombre: string; detalle: string; precio: number; cant: number };
type NuevaLinea = Omit<Linea, "cant">;

type Ctx = {
  habilitado: boolean;
  cantidad: number;
  agregar: (l: NuevaLinea) => void;
};

const CarritoCtx = createContext<Ctx>({ habilitado: false, cantidad: 0, agregar: () => {} });
export const useCarrito = () => useContext(CarritoCtx);

const CLAVE = "nahuel-pedido-v1";
const VIGENCIA_MS = 12 * 60 * 60 * 1000; // los precios pueden cambiar: el pedido guardado caduca
const MAX_CANT = 20;

function lineaValida(x: unknown): x is Linea {
  if (!x || typeof x !== "object") return false;
  const l = x as Record<string, unknown>;
  return (
    typeof l.id === "string" &&
    typeof l.nombre === "string" &&
    typeof l.detalle === "string" &&
    typeof l.precio === "number" &&
    Number.isFinite(l.precio) &&
    l.precio >= 0 &&
    typeof l.cant === "number" &&
    Number.isInteger(l.cant) &&
    l.cant >= 1 &&
    l.cant <= MAX_CANT
  );
}

function leerGuardado(): Linea[] {
  try {
    const raw = window.localStorage.getItem(CLAVE);
    if (!raw) return [];
    const d = JSON.parse(raw) as { t?: unknown; l?: unknown };
    if (typeof d.t !== "number" || Date.now() - d.t > VIGENCIA_MS || !Array.isArray(d.l)) return [];
    return d.l.filter(lineaValida).slice(0, 60);
  } catch {
    return [];
  }
}

function guardar(lineas: Linea[]) {
  try {
    if (lineas.length === 0) window.localStorage.removeItem(CLAVE);
    else window.localStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), l: lineas }));
  } catch {
    /* almacenamiento no disponible: el carrito sigue funcionando en memoria */
  }
}

type Datos = {
  nombre: string;
  tipo: "retiro" | "delivery";
  direccion: string;
  referencia: string;
  comentarios: string;
};

// Quita saltos y caracteres de control para que un campo no rompa el formato del mensaje.
const limpio = (s: string, max: number) =>
  s.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

function armarMensaje(lineas: Linea[], subtotal: number, d: Datos) {
  const m: string[] = ["Hola, quiero hacer un pedido en Nahuel Pizzas:", "", "*Pedido*"];
  for (const l of lineas) {
    m.push(`• ${l.cant} × ${l.nombre}${l.detalle ? ` (${l.detalle})` : ""} — ${clp.format(l.precio * l.cant)}`);
  }
  m.push("", `*Subtotal referencial:* ${clp.format(subtotal)}`);
  m.push("_No incluye promociones ni despacho; los confirmamos por este chat._", "");
  m.push(`*Nombre:* ${limpio(d.nombre, 80)}`);
  m.push(`*Entrega:* ${d.tipo === "delivery" ? "Delivery" : "Retiro en el local"}`);
  if (d.tipo === "delivery") {
    m.push(`*Dirección:* ${limpio(d.direccion, 160)}`);
    if (limpio(d.referencia, 160)) m.push(`*Referencia:* ${limpio(d.referencia, 160)}`);
  }
  if (limpio(d.comentarios, 300)) m.push(`*Comentarios:* ${limpio(d.comentarios, 300)}`);
  return m.join("\n");
}

function IconoBolsa({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M6 7h12l-1 13H7L6 7Z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  );
}

const campo =
  "w-full rounded-xl border border-noche/20 bg-white px-3.5 py-3 text-base text-noche placeholder:text-noche/40 focus:border-tomate-txt focus:outline-none focus-visible:ring-2 focus-visible:ring-tomate-txt/30";

export function CarritoProvider({ telefono, children }: { telefono: string; children: ReactNode }) {
  const habilitado = telefono.length > 0;
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [listo, setListo] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const dialogo = useRef<HTMLDialogElement>(null);

  const [datos, setDatos] = useState<Datos>({
    nombre: "",
    tipo: "retiro",
    direccion: "",
    referencia: "",
    comentarios: "",
  });
  const [errores, setErrores] = useState<{ nombre?: string; direccion?: string }>({});
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    setLineas(leerGuardado());
    setListo(true);
  }, []);
  useEffect(() => {
    if (listo) guardar(lineas);
  }, [lineas, listo]);

  const cantidad = useMemo(() => lineas.reduce((s, l) => s + l.cant, 0), [lineas]);
  const subtotal = useMemo(() => lineas.reduce((s, l) => s + l.precio * l.cant, 0), [lineas]);

  const agregar = useCallback((n: NuevaLinea) => {
    setLineas((prev) => {
      const i = prev.findIndex((l) => l.id === n.id);
      if (i === -1) return [...prev, { ...n, cant: 1 }];
      return prev.map((l, k) => (k === i ? { ...l, cant: Math.min(MAX_CANT, l.cant + 1) } : l));
    });
    setEnviado(false);
  }, []);

  const cambiar = (id: string, delta: number) =>
    setLineas((prev) =>
      prev
        .map((l) => (l.id === id ? { ...l, cant: Math.min(MAX_CANT, l.cant + delta) } : l))
        .filter((l) => l.cant > 0),
    );

  // El diálogo nativo da el foco atrapado y el cierre con Escape.
  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
    document.body.style.overflow = abierto ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [abierto]);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const err: { nombre?: string; direccion?: string } = {};
    if (!limpio(datos.nombre, 80)) err.nombre = "Escribe tu nombre.";
    if (datos.tipo === "delivery" && !limpio(datos.direccion, 160)) err.direccion = "Escribe la dirección de entrega.";
    setErrores(err);
    if (err.nombre || err.direccion) {
      const id = err.nombre ? "carrito-nombre" : "carrito-direccion";
      document.getElementById(id)?.focus();
      return;
    }
    const url = `https://wa.me/${telefono}?text=${encodeURIComponent(armarMensaje(lineas, subtotal, datos))}`;
    const w = window.open(url, "_blank", "noopener,noreferrer");
    if (!w) window.location.href = url; // ventana bloqueada: se abre en esta pestaña
    setEnviado(true);
  };

  const valor = useMemo(() => ({ habilitado, cantidad, agregar }), [habilitado, cantidad, agregar]);

  return (
    <CarritoCtx.Provider value={valor}>
      {children}

      {habilitado && cantidad > 0 && !abierto ? (
        <button
          type="button"
          onClick={() => setAbierto(true)}
          aria-label={`Ver mi pedido: ${cantidad} ${cantidad === 1 ? "producto" : "productos"}, ${clp.format(subtotal)}`}
          className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.25rem)] z-40 grid size-14 place-items-center rounded-full bg-tomate-btn/85 text-calido shadow-lg shadow-noche/30 backdrop-blur-sm transition duration-200 hover:scale-105 hover:bg-tomate-osc/90 active:scale-95"
        >
          <IconoBolsa />
          <span className="absolute -top-1 -right-1 grid h-6 min-w-6 place-items-center rounded-full bg-calido px-1 text-xs font-bold text-noche tabular-nums ring-2 ring-noche">
            {cantidad}
          </span>
        </button>
      ) : null}

      <dialog
        ref={dialogo}
        aria-labelledby="carrito-titulo"
        onClose={() => setAbierto(false)}
        onClick={(e) => {
          if (e.target === dialogo.current) setAbierto(false);
        }}
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-noche/70 open:flex open:items-end sm:open:items-stretch sm:open:justify-end"
      >
        <form
          onSubmit={enviar}
          noValidate
          className="flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-calido text-noche shadow-2xl sm:max-h-none sm:max-w-md sm:rounded-none"
        >
          <div className="flex items-center justify-between gap-3 border-b border-noche/10 px-5 py-4">
            <h2 id="carrito-titulo" className="font-display text-2xl font-bold">
              Tu pedido
            </h2>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar pedido"
              className="grid size-11 place-items-center rounded-full border border-noche/15 transition hover:bg-noche/5"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {lineas.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-tinta">Aún no agregas productos.</p>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="mt-5 rounded-full bg-noche px-6 py-3 text-sm font-bold text-calido transition hover:bg-tomate-btn"
              >
                Volver a la carta
              </button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
                <ul className="divide-y divide-noche/10">
                  {lineas.map((l) => (
                    <li key={l.id} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{l.nombre}</p>
                        {l.detalle ? <p className="text-sm text-tinta">{l.detalle}</p> : null}
                        <p className="mt-0.5 text-sm font-bold text-tomate-txt tabular-nums">
                          {clp.format(l.precio * l.cant)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 rounded-full border border-noche/15 bg-white">
                        <button
                          type="button"
                          onClick={() => cambiar(l.id, -1)}
                          aria-label={l.cant === 1 ? `Quitar ${l.nombre}` : `Quitar una unidad de ${l.nombre}`}
                          className="grid size-10 place-items-center rounded-full text-lg font-bold transition hover:bg-noche/5"
                        >
                          {l.cant === 1 ? "×" : "−"}
                        </button>
                        <span className="min-w-5 text-center font-bold tabular-nums" aria-label={`${l.cant} unidades`}>
                          {l.cant}
                        </span>
                        <button
                          type="button"
                          onClick={() => cambiar(l.id, 1)}
                          disabled={l.cant >= MAX_CANT}
                          aria-label={`Agregar una unidad de ${l.nombre}`}
                          className="grid size-10 place-items-center rounded-full text-lg font-bold transition hover:bg-noche/5 disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 grid gap-4">
                  <div>
                    <label htmlFor="carrito-nombre" className="mb-1.5 block text-sm font-semibold">
                      Tu nombre
                    </label>
                    <input
                      id="carrito-nombre"
                      name="nombre"
                      autoComplete="name"
                      maxLength={80}
                      value={datos.nombre}
                      onChange={(e) => {
                        setDatos({ ...datos, nombre: e.target.value });
                        if (errores.nombre) setErrores({ ...errores, nombre: undefined });
                      }}
                      aria-invalid={errores.nombre ? true : undefined}
                      aria-describedby={errores.nombre ? "carrito-nombre-error" : undefined}
                      className={campo}
                    />
                    {errores.nombre ? (
                      <p id="carrito-nombre-error" role="alert" className="mt-1 text-sm font-medium text-tomate-txt">
                        {errores.nombre}
                      </p>
                    ) : null}
                  </div>

                  <fieldset>
                    <legend className="mb-1.5 text-sm font-semibold">¿Cómo lo recibes?</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ["retiro", "Retiro en el local"],
                          ["delivery", "Delivery"],
                        ] as const
                      ).map(([v, t]) => (
                        <label
                          key={v}
                          className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 text-center text-sm font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-tomate-txt/40 ${
                            datos.tipo === v
                              ? "border-transparent bg-noche text-calido"
                              : "border-noche/20 bg-white hover:border-noche/50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="tipo"
                            value={v}
                            checked={datos.tipo === v}
                            onChange={() => {
                              setDatos({ ...datos, tipo: v });
                              if (v === "retiro" && errores.direccion) setErrores({ ...errores, direccion: undefined });
                            }}
                            className="sr-only"
                          />
                          {t}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {datos.tipo === "delivery" ? (
                    <>
                      <div>
                        <label htmlFor="carrito-direccion" className="mb-1.5 block text-sm font-semibold">
                          Dirección de entrega
                        </label>
                        <input
                          id="carrito-direccion"
                          name="direccion"
                          autoComplete="street-address"
                          maxLength={160}
                          value={datos.direccion}
                          onChange={(e) => {
                            setDatos({ ...datos, direccion: e.target.value });
                            if (errores.direccion) setErrores({ ...errores, direccion: undefined });
                          }}
                          placeholder="Calle y número"
                          aria-invalid={errores.direccion ? true : undefined}
                          aria-describedby={errores.direccion ? "carrito-direccion-error" : undefined}
                          className={campo}
                        />
                        {errores.direccion ? (
                          <p id="carrito-direccion-error" role="alert" className="mt-1 text-sm font-medium text-tomate-txt">
                            {errores.direccion}
                          </p>
                        ) : null}
                      </div>
                      <div>
                        <label htmlFor="carrito-referencia" className="mb-1.5 block text-sm font-semibold">
                          Referencia <span className="font-normal text-tinta">(opcional)</span>
                        </label>
                        <input
                          id="carrito-referencia"
                          name="referencia"
                          maxLength={160}
                          value={datos.referencia}
                          onChange={(e) => setDatos({ ...datos, referencia: e.target.value })}
                          placeholder="Sector, casa o depto, color del portón…"
                          className={campo}
                        />
                      </div>
                    </>
                  ) : null}

                  <div>
                    <label htmlFor="carrito-comentarios" className="mb-1.5 block text-sm font-semibold">
                      Comentarios <span className="font-normal text-tinta">(opcional)</span>
                    </label>
                    <textarea
                      id="carrito-comentarios"
                      name="comentarios"
                      rows={2}
                      maxLength={300}
                      value={datos.comentarios}
                      onChange={(e) => setDatos({ ...datos, comentarios: e.target.value })}
                      placeholder="Alergias, forma de pago, la promoción 2x que quieres…"
                      className={`${campo} resize-none`}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-noche/10 bg-calido px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold">Subtotal referencial</span>
                  <span className="font-display text-2xl font-bold tabular-nums">{clp.format(subtotal)}</span>
                </div>
                <p className="mt-1 text-xs leading-snug text-tinta">
                  Precios de la carta. No incluye promociones ni despacho: el local los confirma por WhatsApp.
                </p>
                <p className="mt-1 text-xs leading-snug text-tinta">
                  Pagas con débito o crédito. Efectivo o transferencia tienen 10% de descuento.
                </p>
                <button
                  type="submit"
                  className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-tomate-btn px-6 text-base font-bold text-calido transition hover:bg-tomate-osc active:scale-[.98]"
                >
                  Enviar pedido por WhatsApp
                </button>
                {enviado ? (
                  <p role="status" className="mt-2 text-center text-xs text-tinta">
                    Se abrió WhatsApp con tu pedido. Envía el mensaje desde allá para confirmarlo.
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setLineas([]);
                    setEnviado(false);
                  }}
                  className="mt-2 w-full rounded-full py-2 text-sm font-medium text-tinta underline-offset-4 transition hover:text-noche hover:underline"
                >
                  Vaciar pedido
                </button>
              </div>
            </>
          )}
        </form>
      </dialog>
    </CarritoCtx.Provider>
  );
}

// Aviso breve de "agregado" en el propio botón, sin ventanas ni toasts.
function useAgregado() {
  const [ok, setOk] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (t.current) clearTimeout(t.current);
  }, []);
  const marcar = () => {
    setOk(true);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setOk(false), 1400);
  };
  return [ok, marcar] as const;
}

// Botón "+" para los productos de precio único (completos, papas, bebidas).
export function AgregarFila({ id, nombre, detalle, precio }: NuevaLinea) {
  const { habilitado, agregar } = useCarrito();
  const [ok, marcar] = useAgregado();
  if (!habilitado || precio <= 0) return null;
  return (
    <button
      type="button"
      onClick={() => {
        agregar({ id, nombre, detalle, precio });
        marcar();
      }}
      aria-label={ok ? `${nombre} agregado al pedido` : `Agregar ${nombre} al pedido`}
      className={`-my-1.5 grid size-10 shrink-0 place-items-center rounded-full border text-lg font-bold transition active:scale-90 ${
        ok
          ? "border-transparent bg-noche text-calido"
          : "border-tomate-txt/40 text-tomate-txt hover:border-tomate-txt hover:bg-tomate-txt/5"
      }`}
    >
      <span aria-hidden>{ok ? "✓" : "+"}</span>
    </button>
  );
}

// Botón "Agregar al pedido" de ancho completo para productos de precio único (sushi).
export function AgregarSushi({ id, nombre, detalle, precio }: NuevaLinea) {
  const { habilitado, agregar } = useCarrito();
  const [ok, marcar] = useAgregado();
  if (!habilitado || precio <= 0) return null;
  return (
    <button
      type="button"
      onClick={() => {
        agregar({ id, nombre, detalle, precio });
        marcar();
      }}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-tomate-btn px-4 text-sm font-bold text-calido transition hover:bg-tomate-osc active:scale-[.98]"
    >
      {ok ? (
        <>
          <span aria-hidden>✓</span> Agregado al pedido
        </>
      ) : (
        <>Agregar al pedido · {clp.format(precio)}</>
      )}
    </button>
  );
}

export type Tamano = { etiqueta: string; precio: number };

// Elección de tamaño + botón agregar para las pizzas.
export function AgregarPizza({ id, nombre, tamanos }: { id: string; nombre: string; tamanos: Tamano[] }) {
  const { habilitado, agregar } = useCarrito();
  const disponibles = tamanos.filter((t) => t.precio > 0);
  const [sel, setSel] = useState(0);
  const [ok, marcar] = useAgregado();
  if (!habilitado || disponibles.length === 0) return null;
  const t = disponibles[Math.min(sel, disponibles.length - 1)];

  return (
    <div className="mt-5">
      <div role="radiogroup" aria-label={`Tamaño de la pizza ${nombre}`} className="grid grid-cols-3 gap-2">
        {disponibles.map((d, i) => (
          <button
            key={d.etiqueta}
            type="button"
            role="radio"
            aria-checked={sel === i}
            onClick={() => setSel(i)}
            className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-1 py-1.5 leading-tight transition ${
              sel === i
                ? "border-transparent bg-noche text-calido"
                : "border-noche/20 bg-white text-noche hover:border-noche/50"
            }`}
          >
            <span className="text-[11px] tracking-wider uppercase opacity-80">{d.etiqueta}</span>
            <span className="text-sm font-bold tabular-nums">{clp.format(d.precio)}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          agregar({ id: `${id}|${t.etiqueta}`, nombre: `Pizza ${nombre}`, detalle: t.etiqueta, precio: t.precio });
          marcar();
        }}
        className="mt-2.5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-tomate-btn px-4 text-sm font-bold text-calido transition hover:bg-tomate-osc active:scale-[.98]"
      >
        {ok ? (
          <>
            <span aria-hidden>✓</span> Agregada al pedido
          </>
        ) : (
          <>Agregar al pedido · {clp.format(t.precio)}</>
        )}
      </button>
    </div>
  );
}
