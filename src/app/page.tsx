import Image from "next/image";
import Reveal from "@/components/Reveal";
import SectionNav from "@/components/SectionNav";
import { getCarta, type Item } from "@/lib/carta";

const clp = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

const CATEGORIAS_BEBIDAS = [
  { valor: "cocteles", titulo: "Coctelería" },
  { valor: "whisky", titulo: "Whisky y Bourbon" },
  { valor: "piscolones", titulo: "Piscolones" },
  { valor: "shots", titulo: "Shots" },
  { valor: "cervezas", titulo: "Shop y Cervezas" },
  { valor: "sin-alcohol", titulo: "Sin Alcohol" },
];

const CATEGORIAS_SUSHI = [
  { valor: "rolls", titulo: "Rolls" },
  { valor: "nigiris", titulo: "Nigiris" },
  { valor: "entradas", titulo: "Entradas" },
  { valor: "especiales", titulo: "Especiales" },
];

const CINTA = ["Masa casera", "A la piedra", "Salsa pomodoro", "Queso mozzarella"];

function formatearTelefono(t: string) {
  const limpio = t.replace(/\s+/g, "");
  const m = limpio.match(/^\+56(9)(\d{4})(\d{4})$/);
  return m ? `+56 ${m[1]} ${m[2]} ${m[3]}` : t;
}

function Encabezado({ n, eyebrow, titulo }: { n: string; eyebrow: string; titulo: string }) {
  return (
    <Reveal className="mb-8 flex items-end gap-5">
      <div>
        <p className="text-xs font-semibold tracking-[0.3em] text-ambar uppercase">
          {n} — {eyebrow}
        </p>
        <h2 className="font-script mt-1 text-5xl text-crema sm:text-6xl">{titulo}</h2>
      </div>
      <span
        aria-hidden
        className="mb-3 hidden h-px flex-1 bg-gradient-to-r from-ambar/50 to-transparent sm:block"
      />
    </Reveal>
  );
}

function TablaTamanos({
  titulo,
  filas,
  destacada = false,
}: {
  titulo: string;
  filas: { etiqueta: string; precio: number }[];
  destacada?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl p-5 ${
        destacada
          ? "bg-gradient-to-br from-ambar to-brasa text-noche shadow-[0_20px_60px_-20px_rgba(232,86,30,.7)]"
          : "border border-white/10 bg-white/[.04] backdrop-blur"
      }`}
    >
      <p className="font-nombre text-sm font-bold tracking-[0.2em] uppercase">{titulo}</p>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {filas.map((f) => (
          <div key={f.etiqueta}>
            <dt className="text-[11px] tracking-widest uppercase opacity-70">{f.etiqueta}</dt>
            <dd className="font-nombre mt-1 text-xl font-bold tabular-nums sm:text-2xl">
              {clp.format(f.precio)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function PizzaCard({ item, n, premium }: { item: Item; n: number; premium: boolean }) {
  return (
    <li>
      <Reveal delay={(n % 2) * 90} className="h-full">
        <article
          className={`group relative h-full overflow-hidden rounded-2xl border bg-white/[.03] p-5 transition duration-300 hover:-translate-y-1 hover:bg-white/[.07] hover:shadow-[0_18px_50px_-20px_rgba(245,166,35,.45)] ${
            premium ? "border-ambar/25 hover:border-ambar/70" : "border-white/10 hover:border-ambar/50"
          }`}
        >
          <span
            aria-hidden
            className="font-nombre absolute top-2 right-4 text-6xl font-bold text-white/[.05] transition-colors duration-300 group-hover:text-ambar/25"
          >
            {String(n).padStart(2, "0")}
          </span>
          <h4 className="font-nombre bg-gradient-to-r from-ambar to-brasa bg-clip-text text-xl font-bold tracking-wide text-transparent uppercase">
            {item.nombre}
          </h4>
          <p className="mt-2 pr-8 text-[15px] leading-relaxed text-humo">{item.ingredientes}</p>
        </article>
      </Reveal>
    </li>
  );
}

function ListaPizzas({ items, premium }: { items: Item[]; premium: boolean }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((p, i) => (
        <PizzaCard key={p.slug} item={p} n={i + 1} premium={premium} />
      ))}
    </ul>
  );
}

function Fila({ item }: { item: Item }) {
  return (
    <li className="flex items-baseline gap-3 py-2.5">
      <span className="min-w-0">
        {item.nombre}
        {item.detalle ? <span className="block text-sm text-humo">{item.detalle}</span> : null}
      </span>
      <span aria-hidden className="mb-1 min-w-4 flex-1 border-b border-dotted border-white/20" />
      <span className="font-semibold text-ambar tabular-nums">{clp.format(item.precio)}</span>
    </li>
  );
}

function Tarjeta({
  titulo,
  id,
  children,
}: {
  titulo: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id}>
      <Reveal className="h-full">
        <div className="h-full rounded-3xl border border-white/10 bg-white/[.04] p-6 backdrop-blur">
          <h3 className="font-script text-3xl text-ambar">{titulo}</h3>
          <ul className="mt-2 divide-y divide-white/[.07]">{children}</ul>
        </div>
      </Reveal>
    </section>
  );
}

function IconoTelefono() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden>
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
    </svg>
  );
}

export default async function Home() {
  const { clasicas, premium, completos, papas, bebidas, sushi, precios, config } =
    await getCarta();

  const hayPizzas = clasicas.length + premium.length > 0;
  const enlaces = [
    { id: "pizzas", texto: "Pizzas", visible: hayPizzas },
    { id: "completos", texto: "Completos", visible: completos.length > 0 },
    { id: "papas", texto: "Papas", visible: papas.length > 0 },
    { id: "bebidas", texto: "Bebidas", visible: bebidas.length > 0 },
    { id: "sushi", texto: "Sushi", visible: sushi.length > 0 },
  ]
    .filter((e) => e.visible)
    .map(({ id, texto }) => ({ id, texto }));

  const tel = config?.telefono?.replace(/\s+/g, "") ?? "";
  const instagram = config?.instagram?.replace(/^@/, "") ?? "";
  const dosCategoriasBebida = CATEGORIAS_BEBIDAS.map((c) => ({
    ...c,
    items: bebidas.filter((b) => b.categoria === c.valor),
  })).filter((c) => c.items.length > 0);

  let numeroSeccion = 0;
  const num = () => String(++numeroSeccion).padStart(2, "0");

  return (
    <>
      {/* HERO */}
      <header className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
        <Image
          src="/images/hero-pizza.webp"
          alt="Pizza a la piedra con champiñones, aceitunas negras, pimentón y brócoli"
          fill
          priority
          sizes="100vw"
          className="-z-20 animate-ken-burns object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-noche/50 via-noche/15 to-noche" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_55%_at_50%_42%,transparent,rgba(11,11,12,.5))]" />

        <h1 className="sr-only">Nahuel Pizzas</h1>

        <div className="animate-fade-up relative" style={{ animationDelay: "0.1s" }}>
          <div aria-hidden className="absolute -inset-8 rounded-full bg-ambar/25 blur-3xl" />
          <Image
            src="/images/logo-nahuel.webp"
            alt="Logo de Nahuel Pizzas, desde 2017: la calidad no se transa"
            width={260}
            height={260}
            priority
            className="relative size-56 rounded-full ring-2 ring-ambar/70 shadow-[0_0_70px_-10px_rgba(245,166,35,.6)] sm:size-72"
          />
        </div>

        <p
          className="animate-fade-up mt-8 text-xs font-semibold tracking-[0.35em] text-ambar uppercase [text-shadow:0_2px_14px_rgba(0,0,0,.85)]"
          style={{ animationDelay: "0.35s" }}
        >
          Pizzería artesanal · Cañete
        </p>
        <p
          className="animate-fade-up mt-3 max-w-md text-base text-crema sm:text-lg [text-shadow:0_2px_16px_rgba(0,0,0,.85)]"
          style={{ animationDelay: "0.5s" }}
        >
          Masa casera, a la piedra, con salsa pomodoro y queso mozzarella.
        </p>

        <div
          className="animate-fade-up mt-9 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "0.65s" }}
        >
          <a
            href="#pizzas"
            className="rounded-full bg-gradient-to-r from-ambar to-brasa px-7 py-3 text-sm font-bold tracking-wide text-noche shadow-[0_10px_40px_-10px_rgba(232,86,30,.8)] transition hover:scale-105 hover:shadow-[0_14px_50px_-8px_rgba(245,166,35,.9)]"
          >
            Ver la carta
          </a>
          {tel ? (
            <a
              href={`tel:${tel}`}
              className="rounded-full border border-white/30 px-7 py-3 text-sm font-semibold tracking-wide text-crema backdrop-blur transition hover:border-ambar hover:text-ambar"
            >
              Llamar
            </a>
          ) : null}
        </div>

        <a
          href="#pizzas"
          aria-label="Ir a la carta"
          className="animate-float absolute bottom-6 text-crema/60 transition hover:text-ambar"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-7" aria-hidden>
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </header>

      {/* CINTA */}
      <div aria-hidden className="overflow-hidden bg-gradient-to-r from-ambar to-brasa py-3 text-noche">
        <div className="animate-marquee font-nombre flex w-max gap-10 text-sm font-bold tracking-[0.25em] whitespace-nowrap uppercase">
          {[0, 1, 2, 3].flatMap((rep) =>
            CINTA.map((t) => (
              <span key={`${rep}-${t}`} className="flex items-center gap-10">
                {t}
                <span>✦</span>
              </span>
            )),
          )}
        </div>
      </div>

      <SectionNav enlaces={enlaces} />

      <main className="mx-auto max-w-4xl px-5 pb-24">
        {/* PIZZAS */}
        {hayPizzas && (
          <section id="pizzas" className="pt-16">
            <Encabezado n={num()} eyebrow="A la piedra" titulo="Pizzas" />

            {clasicas.length > 0 && (
              <div>
                <Reveal>
                  <h3 className="font-nombre mb-4 text-lg font-bold tracking-[0.25em] text-crema uppercase">
                    Clásicas
                  </h3>
                </Reveal>
                {precios && (
                  <Reveal className="mb-6 grid gap-4 sm:grid-cols-2">
                    <TablaTamanos
                      titulo="Precio"
                      filas={[
                        { etiqueta: "Normal", precio: precios.clasicas_normal ?? 0 },
                        { etiqueta: "Familiar", precio: precios.clasicas_familiar ?? 0 },
                        { etiqueta: "XL", precio: precios.clasicas_xl ?? 0 },
                      ]}
                    />
                    <TablaTamanos
                      destacada
                      titulo="Promoción 2x"
                      filas={[
                        { etiqueta: "Normal", precio: precios.clasicas_promo_normal ?? 0 },
                        { etiqueta: "Familiar", precio: precios.clasicas_promo_familiar ?? 0 },
                        { etiqueta: "XL", precio: precios.clasicas_promo_xl ?? 0 },
                      ]}
                    />
                  </Reveal>
                )}
                <ListaPizzas items={clasicas} premium={false} />
              </div>
            )}

            {premium.length > 0 && (
              <div className="mt-14">
                <Reveal>
                  <h3 className="font-nombre mb-4 text-lg font-bold tracking-[0.25em] text-crema uppercase">
                    Premium <span className="text-ambar">✦</span>
                  </h3>
                </Reveal>
                {precios && (
                  <Reveal className="mb-6 max-w-md">
                    <TablaTamanos
                      titulo="Precio"
                      filas={[
                        { etiqueta: "Normal", precio: precios.premium_normal ?? 0 },
                        { etiqueta: "Familiar", precio: precios.premium_familiar ?? 0 },
                        { etiqueta: "XL", precio: precios.premium_xl ?? 0 },
                      ]}
                    />
                  </Reveal>
                )}
                <ListaPizzas items={premium} premium />
              </div>
            )}
          </section>
        )}

        {/* COMPLETOS + PAPAS */}
        {(completos.length > 0 || papas.length > 0) && (
          <div className="mt-24 grid gap-6 md:grid-cols-2">
            {completos.length > 0 && (
              <Tarjeta id="completos" titulo="Completos">
                {completos.map((i) => (
                  <Fila key={i.slug} item={i} />
                ))}
              </Tarjeta>
            )}
            {papas.length > 0 && (
              <Tarjeta id="papas" titulo="Papas Fritas">
                {papas.map((i) => (
                  <Fila key={i.slug} item={i} />
                ))}
              </Tarjeta>
            )}
          </div>
        )}

        {/* BEBIDAS */}
        {bebidas.length > 0 && (
          <section id="bebidas" className="pt-24">
            <Encabezado n={num()} eyebrow="Para acompañar" titulo="Bebidas" />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
              <Reveal className="lg:sticky lg:top-24 lg:self-start">
                <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-white/10 lg:aspect-[4/5]">
                  <Image
                    src="/images/cocteleria.webp"
                    alt="Cóctel de naranja con hielo y cítricos"
                    fill
                    sizes="(min-width: 1024px) 340px, 90vw"
                    className="object-cover object-center transition duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-noche/70 via-transparent to-transparent" />
                </div>
              </Reveal>
              <div className="grid gap-6">
                {dosCategoriasBebida.map((c) => (
                  <Reveal key={c.valor}>
                    <div className="rounded-3xl border border-white/10 bg-white/[.04] p-6 backdrop-blur">
                      <h3 className="font-script text-3xl text-ambar">{c.titulo}</h3>
                      <ul className="mt-2 divide-y divide-white/[.07]">
                        {c.items.map((i) => (
                          <Fila key={i.slug} item={i} />
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SUSHI (aparece cuando se carguen productos) */}
        {sushi.length > 0 && (
          <section id="sushi" className="pt-24">
            <Encabezado n={num()} eyebrow="Carta de sushi" titulo="Sushi" />
            <div className="grid gap-6">
              {CATEGORIAS_SUSHI.map((c) => {
                const items = sushi.filter((s) => s.categoria === c.valor);
                if (items.length === 0) return null;
                return (
                  <Reveal key={c.valor}>
                    <div className="rounded-3xl border border-white/10 bg-white/[.04] p-6 backdrop-blur">
                      <h3 className="font-script text-3xl text-ambar">{c.titulo}</h3>
                      <ul className="mt-2 divide-y divide-white/[.07]">
                        {items.map((s) => (
                          <li key={s.slug} className="flex items-baseline justify-between gap-4 py-3">
                            <span>
                              <span className="font-nombre font-bold text-crema">{s.nombre}</span>
                              {s.ingredientes ? (
                                <span className="block text-sm leading-snug text-humo">
                                  {s.ingredientes}
                                </span>
                              ) : null}
                            </span>
                            <span className="font-semibold text-ambar tabular-nums">
                              {clp.format(s.precio)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-carbon px-6 py-14">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
          <div className="flex items-center gap-4">
            <Image
              src="/images/logo-nahuel.webp"
              alt=""
              width={72}
              height={72}
              className="size-[72px] rounded-full ring-1 ring-ambar/60"
            />
            <div>
              <p className="font-script text-2xl text-ambar">Nahuel pizzas</p>
              <p className="text-sm text-humo">La calidad no se transa · desde 2017</p>
            </div>
          </div>
          <address className="space-y-1 text-sm text-crema/80 not-italic">
            {config?.direccion ? <p>{config.direccion}</p> : null}
            {config?.horario ? <p>{config.horario}</p> : null}
            {tel ? (
              <p>
                <a className="underline-offset-4 hover:text-ambar hover:underline" href={`tel:${tel}`}>
                  {formatearTelefono(config?.telefono ?? tel)}
                </a>
              </p>
            ) : null}
            {instagram ? (
              <p>
                <a
                  className="underline-offset-4 hover:text-ambar hover:underline"
                  href={`https://instagram.com/${instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @{instagram}
                </a>
              </p>
            ) : null}
            {config?.email ? (
              <p>
                <a
                  className="underline-offset-4 hover:text-ambar hover:underline"
                  href={`mailto:${config.email}`}
                >
                  {config.email}
                </a>
              </p>
            ) : null}
          </address>
        </div>
      </footer>

      {/* BOTÓN FLOTANTE DE LLAMADA */}
      {tel ? (
        <a
          href={`tel:${tel}`}
          aria-label="Llamar a Nahuel Pizzas"
          className="fixed right-5 bottom-5 z-50 grid size-14 place-items-center rounded-full bg-gradient-to-br from-ambar to-brasa text-noche shadow-[0_10px_40px_-8px_rgba(232,86,30,.9)] transition hover:scale-110"
        >
          <span aria-hidden className="absolute inset-0 animate-pulso rounded-full bg-ambar/60" />
          <span className="relative">
            <IconoTelefono />
          </span>
        </a>
      ) : null}
    </>
  );
}
