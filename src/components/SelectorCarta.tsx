import Image from "next/image";

const IMG = "/images/nahuel";

function Flecha() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Mitad({
  href,
  foto,
  posicion,
  eyebrow,
  titulo,
  texto,
  boton,
}: {
  href: string;
  foto: string;
  posicion: string;
  eyebrow: string;
  titulo: string;
  texto: string;
  boton: string;
}) {
  return (
    <section aria-label={titulo} className="mitad-carta relative min-h-[26rem] flex-1 md:min-h-0">
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src={foto}
          alt=""
          fill
          sizes="(min-width: 768px) 60vw, 100vw"
          className="mitad-foto object-cover"
          style={{ objectPosition: posicion }}
        />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-noche/90 via-noche/55 via-45% to-noche/15" />
      <div className="absolute inset-x-6 bottom-8 flex flex-col items-start gap-3 sm:inset-x-10 md:bottom-12 md:left-14">
        <p className="text-[11px] font-bold tracking-[0.3em] text-calido/85 uppercase">{eyebrow}</p>
        <h2 className="font-display text-6xl leading-none font-bold text-calido md:text-7xl lg:text-8xl">{titulo}</h2>
        <p className="max-w-md text-base leading-relaxed text-calido/90 md:text-lg">{texto}</p>
        <a
          href={href}
          className="mt-2 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-tomate-btn px-7 text-base font-bold text-calido transition hover:bg-tomate-osc active:scale-[.98]"
        >
          {boton}
          <Flecha />
        </a>
      </div>
    </section>
  );
}

// Selector de carta: dos mitades (Pizzas | Sushi). En escritorio la mitad con el mouse encima crece;
// en móvil se apilan y se entra con un toque. Funciona sin JavaScript.
export default function SelectorCarta({ hayPizzas, haySushi }: { hayPizzas: boolean; haySushi: boolean }) {
  if (!hayPizzas || !haySushi) return null;
  return (
    <div aria-label="Elige una carta" className="selector-carta relative flex flex-col bg-noche md:h-[34rem] md:flex-row lg:h-[38rem]">
      <Mitad
        href="#pizzas"
        foto={`${IMG}/09-hero-pizza-queso.jpg`}
        posicion="60% center"
        eyebrow="Carta 01"
        titulo="Pizzas"
        texto="Pizzas cañetinas, con masa casera, productos locales y hechas con amor. También completos, papas y bebidas."
        boton="Ver carta de pizzas"
      />
      <div aria-hidden className="h-0.5 shrink-0 bg-calido md:h-auto md:w-0.5" />
      <Mitad
        href="#sushi"
        foto={`${IMG}/sushi-selector.jpg`}
        posicion="center"
        eyebrow="Carta 02"
        titulo="Sushi"
        texto="Promos de 20 a 40 piezas y rolls Nahuel Classic."
        boton="Ver carta de sushi"
      />
    </div>
  );
}
