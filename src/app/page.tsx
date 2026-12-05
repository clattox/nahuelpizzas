import { getCarta, type Item } from "@/lib/carta";

const clp = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

const CATEGORIAS_BEBIDAS: { valor: string; titulo: string }[] = [
  { valor: "cocteles", titulo: "Coctelería" },
  { valor: "whisky", titulo: "Whisky y Bourbon" },
  { valor: "piscolones", titulo: "Piscolones" },
  { valor: "shots", titulo: "Shots" },
  { valor: "cervezas", titulo: "Shop y Cervezas" },
  { valor: "sin-alcohol", titulo: "Sin Alcohol" },
];

const CATEGORIAS_SUSHI: { valor: string; titulo: string }[] = [
  { valor: "rolls", titulo: "Rolls" },
  { valor: "nigiris", titulo: "Nigiris" },
  { valor: "entradas", titulo: "Entradas" },
  { valor: "especiales", titulo: "Especiales" },
];

function Titulo({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-script text-4xl text-[#1a1a1a] sm:text-5xl">{children}</h2>
  );
}

function Subtitulo({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-nombre mt-8 mb-2 text-lg font-bold tracking-wide text-[#e8561e] uppercase">
      {children}
    </h3>
  );
}

function Tamanos({
  titulo,
  filas,
}: {
  titulo: string;
  filas: { etiqueta: string; precio: number }[];
}) {
  return (
    <div className="rounded-xl border border-[#f5a623]/40 bg-white p-4">
      <p className="font-nombre text-base font-bold text-[#e8561e]">{titulo}</p>
      <dl className="mt-2 space-y-1">
        {filas.map((f) => (
          <div key={f.etiqueta} className="flex justify-between gap-4">
            <dt>{f.etiqueta}</dt>
            <dd className="font-semibold tabular-nums">{clp.format(f.precio)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ListaPizzas({ items }: { items: Item[] }) {
  return (
    <ul className="divide-y divide-black/10">
      {items.map((p) => (
        <li key={p.slug} className="py-3">
          <p className="font-nombre text-lg font-bold tracking-wide text-[#e8561e] uppercase">
            {p.nombre}
          </p>
          <p className="text-[15px] leading-snug text-black/80">{p.ingredientes}</p>
        </li>
      ))}
    </ul>
  );
}

function ListaPrecios({ items }: { items: Item[] }) {
  return (
    <ul className="divide-y divide-black/10">
      {items.map((i) => (
        <li key={i.slug} className="flex items-baseline justify-between gap-4 py-2.5">
          <span>
            {i.nombre}
            {i.detalle ? (
              <span className="block text-sm text-black/55">{i.detalle}</span>
            ) : null}
          </span>
          <span className="font-semibold tabular-nums">{clp.format(i.precio)}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function Home() {
  const { clasicas, premium, completos, papas, bebidas, sushi, precios, config } =
    await getCarta();

  const enlaces = [
    { href: "#pizzas", texto: "Pizzas", visible: clasicas.length + premium.length > 0 },
    { href: "#completos", texto: "Completos", visible: completos.length > 0 },
    { href: "#papas", texto: "Papas", visible: papas.length > 0 },
    { href: "#bebidas", texto: "Bebidas", visible: bebidas.length > 0 },
    { href: "#sushi", texto: "Sushi", visible: sushi.length > 0 },
  ].filter((e) => e.visible);

  const tel = config?.telefono?.replace(/\s+/g, "") ?? "";
  const instagram = config?.instagram?.replace(/^@/, "") ?? "";

  return (
    <>
      <header className="bg-[#111] px-5 pt-10 pb-8 text-center">
        <p className="font-script text-sm text-[#f5a623]/80">desde 2017</p>
        <h1 className="font-script text-6xl leading-none text-[#f5a623] sm:text-7xl">
          Nahuel
        </h1>
        <p className="font-script -mt-1 text-2xl text-[#f5a623]">pizzas</p>
        <p className="mt-3 text-sm tracking-wide text-white/80">
          La calidad no se transa
        </p>
      </header>

      <nav
        aria-label="Categorías de la carta"
        className="sticky top-0 z-10 border-t border-white/10 bg-[#111]"
      >
        <ul className="mx-auto flex max-w-2xl gap-2 overflow-x-auto px-4 py-3">
          {enlaces.map((e) => (
            <li key={e.href} className="shrink-0">
              <a
                href={e.href}
                className="block rounded-full border border-[#f5a623]/60 px-4 py-1.5 text-sm font-medium text-[#f5a623] transition-colors hover:bg-[#f5a623] hover:text-[#111]"
              >
                {e.texto}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main className="mx-auto max-w-2xl px-5 pb-16">
        {clasicas.length + premium.length > 0 && (
          <section id="pizzas" className="pt-10">
            <Titulo>Pizzas</Titulo>
            <p className="mt-2 text-sm text-black/70">
              Todas nuestras pizzas son en base a masa casera, a la piedra, salsa
              pomodoro y queso mozzarella.
            </p>

            {clasicas.length > 0 && (
              <>
                <Subtitulo>Clásicas</Subtitulo>
                {precios && (
                  <div className="mb-3 grid gap-3 sm:grid-cols-2">
                    <Tamanos
                      titulo="Clásicas"
                      filas={[
                        { etiqueta: "Normal", precio: precios.clasicas_normal ?? 0 },
                        { etiqueta: "Familiar", precio: precios.clasicas_familiar ?? 0 },
                        { etiqueta: "XL", precio: precios.clasicas_xl ?? 0 },
                      ]}
                    />
                    <Tamanos
                      titulo="Promoción 2x"
                      filas={[
                        { etiqueta: "Normal", precio: precios.clasicas_promo_normal ?? 0 },
                        { etiqueta: "Familiar", precio: precios.clasicas_promo_familiar ?? 0 },
                        { etiqueta: "XL", precio: precios.clasicas_promo_xl ?? 0 },
                      ]}
                    />
                  </div>
                )}
                <ListaPizzas items={clasicas} />
              </>
            )}

            {premium.length > 0 && (
              <>
                <Subtitulo>Premium</Subtitulo>
                {precios && (
                  <div className="mb-3 max-w-xs">
                    <Tamanos
                      titulo="Premium"
                      filas={[
                        { etiqueta: "Normal", precio: precios.premium_normal ?? 0 },
                        { etiqueta: "Familiar", precio: precios.premium_familiar ?? 0 },
                        { etiqueta: "XL", precio: precios.premium_xl ?? 0 },
                      ]}
                    />
                  </div>
                )}
                <ListaPizzas items={premium} />
              </>
            )}
          </section>
        )}

        {completos.length > 0 && (
          <section id="completos" className="pt-12">
            <Titulo>Completos</Titulo>
            <div className="mt-3">
              <ListaPrecios items={completos} />
            </div>
          </section>
        )}

        {papas.length > 0 && (
          <section id="papas" className="pt-12">
            <Titulo>Papas Fritas</Titulo>
            <div className="mt-3">
              <ListaPrecios items={papas} />
            </div>
          </section>
        )}

        {bebidas.length > 0 && (
          <section id="bebidas" className="pt-12">
            <Titulo>Bebidas</Titulo>
            {CATEGORIAS_BEBIDAS.map((c) => {
              const items = bebidas.filter((b) => b.categoria === c.valor);
              if (items.length === 0) return null;
              return (
                <div key={c.valor}>
                  <Subtitulo>{c.titulo}</Subtitulo>
                  <ListaPrecios items={items} />
                </div>
              );
            })}
          </section>
        )}

        {sushi.length > 0 && (
          <section id="sushi" className="pt-12">
            <Titulo>Sushi</Titulo>
            {CATEGORIAS_SUSHI.map((c) => {
              const items = sushi.filter((s) => s.categoria === c.valor);
              if (items.length === 0) return null;
              return (
                <div key={c.valor}>
                  <Subtitulo>{c.titulo}</Subtitulo>
                  <ul className="divide-y divide-black/10">
                    {items.map((s) => (
                      <li key={s.slug} className="flex items-baseline justify-between gap-4 py-3">
                        <span>
                          <span className="font-nombre font-bold text-[#e8561e]">
                            {s.nombre}
                          </span>
                          {s.ingredientes ? (
                            <span className="block text-[15px] leading-snug text-black/80">
                              {s.ingredientes}
                            </span>
                          ) : null}
                        </span>
                        <span className="font-semibold tabular-nums">
                          {clp.format(s.precio)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        )}
      </main>

      <footer className="bg-[#111] px-5 py-10 text-center text-sm text-white/80">
        <p className="font-script text-2xl text-[#f5a623]">Nahuel pizzas</p>
        <address className="mt-4 space-y-1 not-italic">
          {config?.direccion ? <p>{config.direccion}</p> : null}
          {config?.horario ? <p>{config.horario}</p> : null}
          {tel ? (
            <p>
              <a className="underline underline-offset-2" href={`tel:${tel}`}>
                {config?.telefono}
              </a>
            </p>
          ) : null}
          {instagram ? (
            <p>
              <a
                className="underline underline-offset-2"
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
              <a className="underline underline-offset-2" href={`mailto:${config.email}`}>
                {config.email}
              </a>
            </p>
          ) : null}
        </address>
      </footer>
    </>
  );
}
