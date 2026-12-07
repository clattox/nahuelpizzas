import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { AgregarFila, AgregarPizza, AgregarSushi, CarritoProvider, type Tamano } from "@/components/Carrito";
import BuscadorCarta, { type EntradaBusqueda } from "@/components/BuscadorCarta";
import CartaNav from "@/components/CartaNav";
import {
  FilaPie,
  IcBilletes,
  IcCarta,
  IcEscudo,
  IcGalleta,
  IcInstagram,
  IcPin,
  IcReloj,
  IcSobre,
  IcTarjeta,
  IcTelefono,
  IcWhatsApp,
} from "@/components/IconosPie";
import MapaGoogle from "@/components/MapaGoogle";
import Navbar from "@/components/Navbar";
import Reveal from "@/components/Reveal";
import SelectorCarta from "@/components/SelectorCarta";
import { getCarta, type Item } from "@/lib/carta";
import { leerHorario } from "@/lib/horario";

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

const CARACTERISTICAS = [
  {
    titulo: "Masa casera",
    texto: "Elaboración propia",
    icono: "M3 11h18a9 9 0 0 1-18 0Zm4 0a5 5 0 0 1 10 0",
  },
  {
    titulo: "Hechas con amor",
    texto: "Pizzas cañetinas",
    icono: "M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5c0 6.1-8 11-8 11Z",
  },
  {
    titulo: "Manos locales",
    texto: "Hechas en Cañete",
    icono: "m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9Z",
  },
];

const IMG = "/images/nahuel";

// La imagen de los ingredientes de la carta está oculta por ahora. Poner en true para volver a mostrarla.
const MOSTRAR_IMAGEN_INGREDIENTES = false;

function formatearTelefono(t: string) {
  const limpio = t.replace(/\s+/g, "");
  const m = limpio.match(/^\+56(9)(\d{4})(\d{4})$/);
  return m ? `+56 ${m[1]} ${m[2]} ${m[3]}` : t;
}

function Encabezado({
  eyebrow,
  titulo,
  texto,
  claro = false,
}: {
  eyebrow?: string;
  titulo: string;
  texto?: string;
  claro?: boolean;
}) {
  return (
    <Reveal className="mb-10 max-w-2xl">
      {eyebrow ? (
        <p
          className={`text-xs font-bold tracking-[0.3em] uppercase ${claro ? "text-tomate-txt" : "text-tomate-claro"}`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-display text-4xl leading-tight font-bold text-balance sm:text-5xl">
        {titulo}
      </h2>
      {texto ? (
        <p className={`mt-3 text-base sm:text-lg ${claro ? "text-tinta" : "text-humo"}`}>{texto}</p>
      ) : null}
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
      className={`rounded-2xl p-5 sm:p-6 ${
        destacada
          ? "bg-tomate-btn text-calido shadow-lg shadow-tomate/20"
          : "border border-noche/10 bg-calido"
      }`}
    >
      <p
        className={`text-xs font-bold tracking-[0.2em] uppercase ${destacada ? "text-calido" : "text-tomate-txt"}`}
      >
        {titulo}
      </p>
      <dl
        className={`mt-4 grid grid-cols-3 divide-x text-center ${destacada ? "divide-calido/25" : "divide-noche/10"}`}
      >
        {filas.map((f) => (
          <div key={f.etiqueta} className="px-1">
            <dt className="text-[11px] tracking-widest uppercase opacity-75">{f.etiqueta}</dt>
            <dd className="font-display mt-1 text-xl font-bold tabular-nums sm:text-2xl">
              {clp.format(f.precio)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// Tarjeta de pizza. Si el producto tiene `foto` (se carga desde Keystatic) se muestra esa fotografía en 16:9;
// mientras no exista una foto oficial se muestra un fondo crema con un detalle gráfico discreto,
// sin usar imágenes genéricas ni repetir el logotipo.
function PizzaCard({
  item,
  n,
  grupo,
  tamanos,
}: {
  item: Item;
  n: number;
  grupo: string;
  tamanos: Tamano[];
}) {
  return (
    <li>
      <Reveal delay={(n % 3) * 80} className="h-full">
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-noche/10 bg-calido transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-noche/10">
          <div className="relative aspect-video overflow-hidden bg-crema">
            {item.foto ? (
              <Image
                src={item.foto}
                alt={`Pizza ${item.nombre}`}
                fill
                sizes="(min-width: 1280px) 320px, (min-width: 640px) 45vw, 92vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div aria-hidden className="absolute inset-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  className="size-14 text-tomate-txt/35 transition duration-500 group-hover:rotate-12 sm:size-16"
                >
                  <circle cx="24" cy="24" r="19" />
                  <circle cx="24" cy="24" r="15" strokeDasharray="1 3.2" />
                  <path d="M24 5V43M5 24H43M10.6 10.6 37.4 37.4M37.4 10.6 10.6 37.4" />
                  <circle cx="29" cy="17" r="1.8" fill="currentColor" stroke="none" />
                  <circle cx="31" cy="30" r="1.8" fill="currentColor" stroke="none" />
                  <circle cx="18" cy="31" r="1.8" fill="currentColor" stroke="none" />
                  <circle cx="17" cy="18" r="1.8" fill="currentColor" stroke="none" />
                </svg>
              </div>
            )}
          </div>
          <div className="flex flex-1 flex-col p-5">
            <h4 className="font-display text-xl font-bold text-noche">{item.nombre}</h4>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-tinta">{item.ingredientes}</p>
            <AgregarPizza id={`${grupo}-${item.slug}`} nombre={item.nombre} tamanos={tamanos} />
          </div>
        </article>
      </Reveal>
    </li>
  );
}

function ListaPizzas({
  items,
  grupo,
  tamanos,
}: {
  items: Item[];
  grupo: string;
  tamanos: Tamano[];
}) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p, i) => (
        <PizzaCard key={p.slug} item={p} n={i} grupo={grupo} tamanos={tamanos} />
      ))}
    </ul>
  );
}

// Tarjeta de sushi (promos y rolls): foto 3:2, descripción tal como la entrega el cliente y botón de pedido.
function SushiCard({ item, n, prefijo }: { item: Item; n: number; prefijo: string }) {
  return (
    <li>
      <Reveal delay={(n % 3) * 80} className="h-full">
        <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-noche">
          <div className="relative aspect-[3/2] bg-carbon">
            {item.foto ? (
              <Image
                src={item.foto}
                alt={`${prefijo}${item.nombre}`}
                fill
                sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 100vw"
                className="object-cover"
              />
            ) : null}
          </div>
          <div className="flex flex-1 flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <h4 className="font-display text-xl font-bold text-calido">{item.nombre}</h4>
              {item.detalle ? (
                <span className="shrink-0 rounded-full border border-calido/25 px-2.5 py-1 text-xs whitespace-nowrap text-humo">
                  {item.detalle}
                </span>
              ) : null}
            </div>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-calido/80">{item.ingredientes}</p>
            <p className="font-display mt-4 text-2xl font-bold text-calido tabular-nums">{clp.format(item.precio)}</p>
            <div className="mt-3">
              <AgregarSushi
                id={`sushi-${item.slug}`}
                nombre={`${prefijo}${item.nombre}`}
                detalle={item.detalle}
                precio={item.precio}
              />
            </div>
          </div>
        </article>
      </Reveal>
    </li>
  );
}

function Fila({ item, grupo, compacto = false }: { item: Item; grupo: string; compacto?: boolean }) {
  return (
    <li className="flex items-baseline gap-3 py-2.5">
      <span className={`min-w-0 font-semibold ${compacto ? "xl:text-[15px]" : ""}`}>
        {item.nombre}
        {item.detalle ? <span className="block text-sm font-normal text-tinta">{item.detalle}</span> : null}
      </span>
      <span aria-hidden className={`mb-1 flex-1 border-b border-dotted border-noche/25 ${compacto ? "min-w-2" : "min-w-4"}`} />
      <span className="font-bold text-tomate-btn tabular-nums">{clp.format(item.precio)}</span>
      <AgregarFila id={`${grupo}-${item.slug}`} nombre={item.nombre} detalle={item.detalle} precio={item.precio} />
    </li>
  );
}

// Fotografías de la sección «Para acompañar»: si el archivo existe en
// public/images/acompanar/ (completos.webp|jpg, papas.webp|jpg) se usa; si no,
// la tarjeta muestra un panel de marca en su lugar. No se inventan fotos.
function fotoAcompanar(nombre: string): string | null {
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    if (existsSync(path.join(process.cwd(), "public", "images", "acompanar", `${nombre}.${ext}`))) {
      return `/images/acompanar/${nombre}.${ext}`;
    }
  }
  return null;
}

function IconoAcompanar({ tipo, className = "size-7" }: { tipo: "completo" | "papas" | "bebida"; className?: string }) {
  const trazo = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...trazo}>
      {tipo === "completo" ? (
        <g transform="rotate(-28 12 12)">
          <rect x="1.8" y="7.6" width="20.4" height="8.8" rx="4.4" />
          <path d="M5 12c1.7-1.8 3-1.8 4.7 0s3-1.8 4.7 0 3 1.8 4.6 0" />
        </g>
      ) : tipo === "papas" ? (
        <>
          <path d="M4.5 10h15l-1.5 10.2H6L4.5 10Z" />
          <path d="M8 10V5.2M10.7 10V3.2M13.4 10V4.6M16 10V6" />
        </>
      ) : (
        <>
          <path d="M6 8.2h12l-1.2 12H7.2L6 8.2Z" />
          <path d="M4.8 8.2h14.4M12.6 8.2l1.4-5h3.4" />
        </>
      )}
    </svg>
  );
}

function Tarjeta({
  titulo,
  id,
  tipo,
  foto,
  fotoAlt,
  children,
}: {
  titulo: string;
  id?: string;
  tipo: "completo" | "papas";
  foto?: string | null;
  fotoAlt: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id}>
      <Reveal className="h-full">
        <div className="grid h-full overflow-clip rounded-3xl bg-calido shadow-[0_18px_40px_-24px_rgba(120,70,20,0.45)] ring-1 ring-noche/5 sm:grid-cols-[43fr_57fr] xl:grid-cols-[40fr_60fr]">
          <div className="relative h-56 sm:h-auto sm:min-h-64">
            {foto ? (
              <Image
                src={foto}
                alt={fotoAlt}
                fill
                sizes="(min-width: 1280px) 270px, (min-width: 640px) 40vw, 100vw"
                className="object-cover object-center"
              />
            ) : (
              <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-carbon text-mostaza-vivo">
                <IconoAcompanar tipo={tipo} className="size-14" />
              </div>
            )}
          </div>
          <div className="p-6 sm:p-7 xl:py-6 xl:pr-5 xl:pl-6">
            <h3 className="font-display flex items-center gap-3 text-3xl font-bold">
              <span className="text-mostaza-vivo">
                <IconoAcompanar tipo={tipo} className="size-10" />
              </span>
              {titulo}
            </h3>
            <ul className="mt-3 divide-y divide-[#ead9bd]">{children}</ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

// Glifo de WhatsApp tomado de simple-icons (licencia CC0).
function IconoWhatsApp({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function IconoChat({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9.5L5 21v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

export default async function Home() {
  const { clasicas, premium, completos, papas, bebidas, sushi, precios, preciosSushi, config } =
    await getCarta();

  const hayPizzas = clasicas.length + premium.length > 0;
  const tel = config?.telefono?.replace(/\s+/g, "") ?? "";
  const digitos = tel.replace(/\D/g, "");
  const instagram = config?.instagram?.replace(/^@/, "") ?? "";
  // El horario es un solo texto en Keystatic; se separa por «·» o por saltos de línea para mostrarlo ordenado.
  const horarioLineas = (config?.horario ?? "").split(/\s*(?:·|\n)\s*/).map((l) => l.trim()).filter(Boolean);
  const tramosHorario = leerHorario(horarioLineas);

  // Enlace de WhatsApp con mensaje inicial. Sin número, no se muestra ninguno.
  const whatsapp = (mensaje: string) =>
    digitos
      ? `https://wa.me/${digitos}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ""}`
      : "";
  const waPedido = whatsapp("Hola, quiero hacer un pedido en Nahuel Pizzas.");

  // Tamaños y precios de lista (sin promoción 2x) con los que se arma el pedido.
  const tamanosClasicas: Tamano[] = precios
    ? [
        { etiqueta: "Normal", precio: precios.clasicas_normal ?? 0 },
        { etiqueta: "Familiar", precio: precios.clasicas_familiar ?? 0 },
        { etiqueta: "XL", precio: precios.clasicas_xl ?? 0 },
      ]
    : [];
  const tamanosPremium: Tamano[] = precios
    ? [
        { etiqueta: "Normal", precio: precios.premium_normal ?? 0 },
        { etiqueta: "Familiar", precio: precios.premium_familiar ?? 0 },
        { etiqueta: "XL", precio: precios.premium_xl ?? 0 },
      ]
    : [];

  const categoriasBebida = CATEGORIAS_BEBIDAS.map((c) => ({
    ...c,
    items: bebidas.filter((b) => b.categoria === c.valor),
  })).filter((c) => c.items.length > 0);

  const sushiPromos = sushi.filter((x) => x.categoria === "promos");
  const sushiRolls = sushi.filter((x) => x.categoria === "rolls");

  // Todo lo que se puede pedir, para el buscador. Los ids coinciden con los de las tarjetas de la carta.
  const entradasBusqueda: EntradaBusqueda[] = [
    ...clasicas.map((p) => ({ id: `clasicas-${p.slug}`, nombre: p.nombre, texto: p.ingredientes, seccion: "Pizzas clásicas", ancla: "pizzas", tipo: "pizza" as const, tamanos: tamanosClasicas })),
    ...premium.map((p) => ({ id: `premium-${p.slug}`, nombre: p.nombre, texto: p.ingredientes, seccion: "Pizzas premium", ancla: "pizzas", tipo: "pizza" as const, tamanos: tamanosPremium })),
    ...sushiPromos.map((x) => ({ id: `sushi-${x.slug}`, nombre: x.nombre, texto: x.ingredientes, detalle: x.detalle, seccion: "Sushi · Promos", ancla: "sushi", tipo: "sushi" as const, precio: x.precio })),
    ...sushiRolls.map((x) => ({ id: `sushi-${x.slug}`, nombre: `Roll ${x.nombre}`, texto: x.ingredientes, detalle: x.detalle, seccion: "Sushi · Rolls", ancla: "sushi", tipo: "sushi" as const, precio: x.precio })),
    ...completos.map((x) => ({ id: `completos-${x.slug}`, nombre: x.nombre, texto: "", detalle: x.detalle, seccion: "Completos", ancla: "completos", tipo: "fila" as const, precio: x.precio })),
    ...papas.map((x) => ({ id: `papas-${x.slug}`, nombre: x.nombre, texto: "", detalle: x.detalle, seccion: "Papas", ancla: "papas", tipo: "fila" as const, precio: x.precio })),
    ...categoriasBebida.flatMap((c) =>
      c.items.map((x) => ({ id: `bebidas-${x.slug}`, nombre: x.nombre, texto: "", detalle: x.detalle, seccion: `Bebidas · ${c.titulo}`, ancla: "bebidas", tipo: "fila" as const, precio: x.precio })),
    ),
  ];

  const pills = [
    { id: "pizzas", texto: "Pizzas", visible: hayPizzas },
    { id: "sushi", texto: "Sushi", visible: sushi.length > 0 },
    { id: "completos", texto: "Completos", visible: completos.length > 0 },
    { id: "papas", texto: "Papas", visible: papas.length > 0 },
    { id: "bebidas", texto: "Bebidas", visible: bebidas.length > 0 },
  ].filter((p) => p.visible);

  return (
    <CarritoProvider telefono={digitos}>
      <Navbar tramos={tramosHorario} instagram={instagram ? `https://instagram.com/${instagram}` : ""} />

      <main>
      {/* HERO */}
      <section id="inicio" className="relative isolate min-h-[700px] overflow-hidden bg-noche lg:min-h-[740px]">
        {/* Fondo: fotografía a todo el hero. Capas oscuras solo arriba (donde va el texto)
            y un velo suave en el centro para el contraste del título y los botones. */}
        <div aria-hidden className="absolute inset-0 -z-10">
          <Image
            src={`${IMG}/09-hero-pizza-queso.jpg`}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[60%_center] sm:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-noche/90 via-noche/55 via-45% to-transparent to-80%" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(23,19,16,.55),transparent_60%)]" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-5 pt-14 pb-56 text-center sm:pt-20 sm:pb-40 lg:pt-24 lg:pb-48">
          <p
            className="animate-fade-up text-xs font-bold tracking-[0.35em] text-tomate-claro uppercase"
            style={{ animationDelay: "0.05s" }}
          >
            Pizzería 100% Cañetina
          </p>
          <h1 className="mx-auto mt-6 flex flex-col items-center text-[clamp(2.1rem,12vw,7.25rem)] leading-none">
            <span className="relative inline-block">
              {/* Trazos rojos decorativos */}
              <svg
                aria-hidden
                viewBox="0 0 60 60"
                className="absolute -top-[0.05em] -left-[0.55em] hidden h-[0.62em] w-[0.62em] text-tomate sm:block"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
              >
                <path d="M6 10 L44 26" />
                <path d="M2 30 L40 38" />
                <path d="M12 52 L38 48" />
              </svg>
              <span className="anim-lettering font-brush block -rotate-3 text-[1.7em] leading-[0.95] text-calido [-webkit-text-stroke:0.03em_currentColor] drop-shadow-[0_2px_8px_rgba(23,19,16,0.55)]">
                La calidad
              </span>
            </span>
            <span className="relative -mt-[0.05em] inline-block -rotate-1">
              <svg
                aria-hidden
                viewBox="0 0 640 140"
                preserveAspectRatio="none"
                className="anim-pincelada absolute -inset-x-[3%] inset-y-0 h-full w-[106%] overflow-visible text-mostaza"
              >
                <defs>
                  <filter id="pintura" x="-5%" y="-20%" width="110%" height="140%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.018 0.09" numOctaves="3" seed="7" result="r" />
                    <feDisplacementMap in="SourceGraphic" in2="r" scale="14" />
                  </filter>
                </defs>
                <g filter="url(#pintura)">
                  <path
                    fill="currentColor"
                    d="M34 30 C130 8 300 26 600 10 C624 12 630 40 624 64 C632 90 614 114 596 116 C400 128 200 110 40 126 C16 122 8 98 16 78 C4 60 12 38 34 30 Z"
                  />
                  {/* cerdas sueltas en los extremos */}
                  <path fill="currentColor" d="M28 52 C14 50 4 54 -8 53 C4 58 14 59 28 60 Z" />
                  <path fill="currentColor" d="M22 82 C10 82 2 86 -10 88 C4 91 14 90 24 92 Z" />
                  <path fill="currentColor" d="M610 40 C624 38 636 42 648 40 C636 46 624 47 610 48 Z" />
                  <path fill="currentColor" d="M614 88 C626 88 636 92 650 92 C638 97 626 96 612 98 Z" />
                </g>
                {/* vetas de pincel seco */}
                <g stroke="#171310" strokeWidth="2.2" strokeLinecap="round" opacity="0.13">
                  <path d="M44 44 C150 38 260 46 330 40" />
                  <path d="M380 36 C470 40 540 34 600 38" />
                  <path d="M30 70 C110 66 190 72 250 68" />
                  <path d="M300 64 C400 70 500 62 610 68" />
                  <path d="M54 98 C160 94 280 102 380 96" />
                  <path d="M430 94 C500 98 560 92 598 96" />
                </g>
              </svg>
              <span className="anim-transa transa font-impacto relative block px-[0.7em] py-[0.16em] text-[0.82em] leading-none tracking-wide whitespace-nowrap text-carbon uppercase">
                No se transa.
              </span>
            </span>
          </h1>
          <p
            className="animate-fade-up mx-auto mt-7 max-w-xl text-base text-balance text-calido/90 sm:text-lg"
            style={{ animationDelay: "1s" }}
          >
            Pizzas cañetinas, con masa casera, productos locales y hechas con amor.
          </p>
          <div
            className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: "1.15s" }}
          >
            <a
              href="#carta"
              className="rounded-full bg-tomate-btn px-7 py-3.5 text-sm font-bold text-calido transition hover:bg-tomate-osc"
            >
              Ver nuestra carta
            </a>
            {waPedido ? (
              <a
                href={waPedido}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-calido/30 px-7 py-3.5 text-sm font-semibold text-calido transition hover:border-calido hover:bg-calido/10"
              >
                Hacer un pedido
              </a>
            ) : null}
          </div>

          <div
            className="animate-fade-up mx-auto mt-10 flex max-w-sm flex-col gap-2 text-[11px] font-bold tracking-[0.3em] text-calido/90 uppercase sm:text-xs"
            style={{ animationDelay: "1.3s" }}
          >
            {["Desde 2017"].map((t) => (
              <p key={t} className="flex items-center gap-3">
                <span aria-hidden className="h-0.5 flex-1 bg-tomate" />
                {t}
                <span aria-hidden className="h-0.5 flex-1 bg-tomate" />
              </p>
            ))}
          </div>
        </div>

      </section>

      {/* CARACTERÍSTICAS */}
      <section aria-label="Lo que nos distingue" className="bg-carbon">
        <ul className="mx-auto grid max-w-6xl gap-px px-5 py-5 sm:grid-cols-3 sm:gap-8 sm:py-6">
          {CARACTERISTICAS.map((c) => (
            <li key={c.titulo} className="flex items-center gap-4 py-2 sm:justify-center sm:py-0">
              <span className="shrink-0 text-tomate-claro">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="size-8"
                  aria-hidden
                >
                  <path d={c.icono} />
                </svg>
              </span>
              <div>
                <p className="font-display text-lg font-bold">{c.titulo}</p>
                <p className="text-sm text-humo">{c.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* SELECTOR PIZZAS | SUSHI */}
      <SelectorCarta hayPizzas={hayPizzas} haySushi={sushi.length > 0} />

      {/* CARTA */}
      <div>
      <section id="carta" className="bg-crema text-noche">
        <div className="mx-auto max-w-5xl px-5 pt-20 pb-10 sm:pt-24 sm:pb-12">
          <Encabezado
            claro
            titulo="Nuestra Carta"
            texto="Pizzas clásicas y especiales, preparadas con ingredientes de calidad."
          />
          <BuscadorCarta entradas={entradasBusqueda} />

        </div>

        {/* Pieza a todo el ancho, de borde a borde, como el hero y el sushi. La imagen trae sus textos
            integrados, así que no se superpone nada y el encuadre no corta etiquetas.
            Celular: versión vertical. Tablet: 2:1. Escritorio: panorámica ultra ancha. */}
        {MOSTRAR_IMAGEN_INGREDIENTES && (
          <Reveal className="bg-noche">
            <Image
              src={`${IMG}/12-carta-ingredientes-vertical.jpg`}
              alt="Pizza Margarita desarmada en capas flotantes, con sus ingredientes señalados: aceite de oliva, albahaca fresca, mozzarella, salsa pomodoro y masa casera"
              width={1122}
              height={1402}
              sizes="100vw"
              className="h-auto w-full sm:hidden"
            />
            <div className="relative hidden aspect-[2/1] sm:block lg:hidden">
              <Image
                src={`${IMG}/11-carta-ingredientes-capas.jpg`}
                alt="Pizza Margarita desarmada en capas flotantes, con sus ingredientes señalados: aceite de oliva, albahaca fresca, mozzarella, salsa pomodoro y masa casera"
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
            {/* Escritorio: altura parecida a la del sushi (máx. 488 px). La imagen tiene sus textos en la
                zona central, así que en pantallas angostas se recorta solo el fondo de los costados; en
                pantallas anchas, el mismo fondo (desenfocado) completa los lados de borde a borde. */}
            <div className="relative hidden h-[min(41.6vw,488px)] overflow-hidden lg:block">
              <div aria-hidden className="absolute inset-0 flex">
                <div className="relative w-1/2">
                  <Image src={`${IMG}/14a-borde-izq.jpg`} alt="" fill sizes="50vw" className="object-fill blur-md" />
                </div>
                <div className="relative w-1/2">
                  <Image src={`${IMG}/14b-borde-der.jpg`} alt="" fill sizes="50vw" className="object-fill blur-md" />
                </div>
              </div>
              <div
                className="absolute top-0 left-1/2 aspect-[3/1] h-full -translate-x-1/2"
                style={{
                  maskImage: "linear-gradient(to right, transparent, black 14%, black 86%, transparent)",
                  WebkitMaskImage: "linear-gradient(to right, transparent, black 14%, black 86%, transparent)",
                }}
              >
                <Image
                  src={`${IMG}/14-carta-ingredientes-ultra-ancha.jpg`}
                  alt="Pizza Margarita desarmada en capas flotantes, con sus ingredientes señalados: aceite de oliva, albahaca fresca, mozzarella, salsa pomodoro y masa casera"
                  fill
                  sizes="(min-width: 1464px) 1464px, 125vw"
                  className="object-cover"
                />
              </div>
            </div>
          </Reveal>
        )}

      </section>

      <CartaNav enlaces={pills.map(({ id, texto }) => ({ id, texto }))} />

      <section aria-label="Pizzas" className="bg-crema text-noche">
        <div className="mx-auto max-w-5xl px-5 pt-10 pb-20 sm:pb-24">

          {/* PIZZAS */}
          {hayPizzas && (
            <div id="pizzas" className="scroll-mt-28 xl:scroll-mt-20">
              {clasicas.length > 0 && (
                <div>
                  <Reveal>
                    <h3 className="font-display mb-4 text-2xl font-bold">Clásicas</h3>
                  </Reveal>
                  {precios && (
                    <Reveal className="mb-6 grid gap-4 sm:grid-cols-2">
                      <TablaTamanos
                        titulo="Precios normales"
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
                  <ListaPizzas items={clasicas} grupo="clasicas" tamanos={tamanosClasicas} />
                </div>
              )}

              {premium.length > 0 && (
                <div className="mt-14">
                  <Reveal>
                    <h3 className="font-display mb-4 text-2xl font-bold">Premium</h3>
                  </Reveal>
                  {precios && (
                    <Reveal className="mb-6 max-w-md">
                      <TablaTamanos
                        titulo="Precios"
                        filas={[
                          { etiqueta: "Normal", precio: precios.premium_normal ?? 0 },
                          { etiqueta: "Familiar", precio: precios.premium_familiar ?? 0 },
                          { etiqueta: "XL", precio: precios.premium_xl ?? 0 },
                        ]}
                      />
                    </Reveal>
                  )}
                  <ListaPizzas items={premium} grupo="premium" tamanos={tamanosPremium} />
                </div>
              )}

              {(completos.length > 0 || papas.length > 0 || bebidas.length > 0) && (
                <div className="mt-12 text-center">
                  <a
                    href="#completos"
                    className="inline-block rounded-full bg-noche px-7 py-3.5 text-sm font-bold text-calido transition hover:bg-tomate-btn"
                  >
                    Ver carta completa
                  </a>
                </div>
              )}
            </div>
          )}

        </div>
      </section>

      {/* SUSHI: promos y rolls cargados desde Keystatic; "Próximamente" mientras no haya productos */}
      <section id="sushi" className="relative isolate overflow-hidden bg-noche">
        {sushi.length === 0 ? (
          <>
            <Image
              src={`${IMG}/05-sushi-proximamente.jpg`}
              alt=""
              fill
              sizes="100vw"
              className="-z-20 object-cover object-[60%_50%]"
            />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-noche via-noche/80 to-noche/20 max-sm:bg-noche/70" />
          </>
        ) : null}
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          {sushi.length === 0 ? (
            <Reveal className="max-w-md">
              <p className="inline-block -rotate-2 rounded-sm bg-tomate-btn px-4 py-1.5 text-sm font-bold tracking-[0.2em] text-calido uppercase">
                Próximamente
              </p>
              <h2 className="font-display mt-4 text-6xl font-bold text-calido sm:text-7xl">Sushi</h2>
              <p className="mt-4 text-lg text-calido/85">
                Estamos preparando una nueva experiencia para sorprenderte.
              </p>
              <p className="mt-6 text-xs text-calido/60">Imagen ilustrativa y provisional.</p>
            </Reveal>
          ) : (
            <>
              <Reveal className="max-w-md">
                <h2 className="font-display text-6xl font-bold text-calido sm:text-7xl">Sushi</h2>
                <p className="mt-4 text-lg text-calido/85">Elige una promo o arma tu pedido de rolls.</p>
              </Reveal>

              {sushiPromos.length > 0 && (
                <div className="mt-14">
                  <h3 className="font-display text-3xl font-bold text-calido">Promos</h3>
                  <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {sushiPromos.map((p, i) => (
                      <SushiCard key={p.slug} item={p} n={i} prefijo="" />
                    ))}
                  </ul>
                </div>
              )}

              {sushiRolls.length > 0 && (
                <div className="mt-16">
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-md">
                      <h3 className="font-display text-3xl font-bold text-calido">Rolls Nahuel Classic</h3>
                      <p className="mt-2 text-calido/80">
                        Una selección de sabores y combinaciones en cada uno de nuestros rolls.
                      </p>
                    </div>
                    <dl className="grid grid-cols-3 divide-x divide-calido/20 rounded-2xl border border-white/10 bg-noche text-center lg:min-w-[26rem]">
                      {[
                        { etiqueta: "1 roll", piezas: "10 piezas", precio: preciosSushi?.roll_1 ?? 0 },
                        { etiqueta: "2 rolls", piezas: "20 piezas", precio: preciosSushi?.roll_2 ?? 0 },
                        { etiqueta: "3 rolls", piezas: "30 piezas", precio: preciosSushi?.roll_3 ?? 0 },
                      ]
                        .filter((f) => f.precio > 0)
                        .map((f) => (
                          <div key={f.etiqueta} className="px-2 py-3">
                            <dt className="text-[11px] tracking-widest text-humo uppercase">{f.etiqueta}</dt>
                            <dd className="font-display mt-1 text-xl font-bold text-calido tabular-nums sm:text-2xl">
                              {clp.format(f.precio)}
                            </dd>
                            <dd className="text-xs text-humo">{f.piezas}</dd>
                          </div>
                        ))}
                    </dl>
                  </div>
                  <p className="mt-3 text-sm text-humo">
                    Los precios de 2 y 3 rolls son a tu elección. El subtotal del pedido es referencial: la promoción
                    se confirma por WhatsApp.
                  </p>
                  <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {sushiRolls.map((r, i) => (
                      <SushiCard key={r.slug} item={r} n={i} prefijo="Roll " />
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-10 text-xs text-humo">Fotografías referenciales.</p>
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="titulo-acompanar" className="relative overflow-clip bg-[#fff0d9] text-noche">
        {/* Decoración: porción de pizza, tomate y hojas (solo pantallas anchas) */}
        <svg aria-hidden="true" viewBox="0 0 120 120" className="pointer-events-none absolute top-8 right-10 hidden size-28 rotate-[8deg] text-mostaza-vivo/45 xl:block" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 14c22 2 40 12 52 26L72 108c-4 6-12 6-15 0L10 40C22 24 40 14 60 14Z" />
          <path d="M18 46c26-14 62-14 88 0" />
          <circle cx="58" cy="58" r="7" />
          <circle cx="78" cy="48" r="5" />
          <circle cx="66" cy="82" r="5" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 80 80" className="pointer-events-none absolute top-14 left-5 hidden size-16 text-tomate-btn/35 2xl:block" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="38" cy="46" r="24" />
          <path d="M38 22c-2-8-8-12-14-12 2 6 6 10 14 12Zm0 0c4-6 10-8 16-6-3 5-8 8-16 6Z" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 60 80" className="pointer-events-none absolute top-1/2 right-2 hidden h-20 -translate-y-1/2 text-olivo/40 2xl:block" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 70C6 36 22 14 52 8c2 30-12 54-44 62Zm0 0C20 50 32 34 46 20" />
        </svg>
        {/* Forma orgánica inferior */}
        <svg aria-hidden="true" viewBox="0 0 1440 140" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full sm:h-32">
          <path d="M0 78c90-26 150 14 260-6s170-44 290-20 190 40 310 12 190-48 290-26 190 38 290 8v94H0Z" fill="#f4c04d" opacity=".55" />
          <path d="M0 104c110-22 170 10 290-4s190-30 320-8 200 28 320 4 210-34 310-12 140 20 200 8v48H0Z" fill="#e5a51a" />
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl px-5 pt-16 pb-28 sm:pt-20 sm:pb-36">
          <Reveal className="text-center">
            <p className="flex items-center justify-center gap-3 text-sm font-bold tracking-[0.22em] text-tomate-btn uppercase sm:gap-4">
              <span aria-hidden="true" className="h-px w-10 bg-tomate-btn sm:w-24" />
              Para acompañar
              <span aria-hidden="true" className="h-px w-10 bg-tomate-btn sm:w-24" />
            </p>
            <div className="relative mx-auto mt-2 inline-block">
              <svg
                aria-hidden="true"
                viewBox="0 0 60 70"
                className="absolute top-1/2 -left-12 hidden h-16 -translate-y-1/2 text-tomate-btn sm:-left-16 sm:block sm:h-[4.5rem]"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
              >
                <path d="M8 14l36 -10M4 36l40 4M10 60l32-14" />
              </svg>
              <h2
                id="titulo-acompanar"
                className="font-brush text-5xl leading-[1.1] text-balance [-webkit-text-stroke:0.008em_currentColor] sm:text-7xl lg:text-[5.25rem]"
              >
                Completos, papas y bebidas
              </h2>
              <svg
                aria-hidden="true"
                viewBox="0 0 600 40"
                preserveAspectRatio="none"
                className="absolute -bottom-6 left-[6%] h-8 w-[88%] text-mostaza-vivo"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
              >
                <path d="M6 24c80-14 200-18 330-12 90 4 170 6 250-4" strokeWidth="9" />
                <path d="M120 33c90-6 190-6 290-1" strokeWidth="6" />
              </svg>
            </div>
          </Reveal>

          {/* COMPLETOS + PAPAS */}
          {(completos.length > 0 || papas.length > 0) && (
            <div className="mt-20 grid gap-6 sm:mt-24 xl:grid-cols-2">
              {completos.length > 0 && (
                <Tarjeta
                  id="completos"
                  titulo="Completos"
                  tipo="completo"
                  foto={fotoAcompanar("completos")}
                  fotoAlt="Completo con palta, tomate y mayonesa sobre papel a cuadros"
                >
                  {completos.map((i) => (
                    <Fila key={i.slug} item={i} grupo="completos" compacto />
                  ))}
                </Tarjeta>
              )}
              {papas.length > 0 && (
                <Tarjeta
                  id="papas"
                  titulo="Papas Fritas"
                  tipo="papas"
                  foto={fotoAcompanar("papas")}
                  fotoAlt="Papas fritas en un bol negro sobre papel a cuadros"
                >
                  {papas.map((i) => (
                    <Fila key={i.slug} item={i} grupo="papas" compacto />
                  ))}
                </Tarjeta>
              )}
            </div>
          )}

          {/* BEBIDAS */}
          {bebidas.length > 0 && (
            <section id="bebidas" className="mt-6">
              <Reveal>
                <div className="grid rounded-3xl bg-calido shadow-[0_18px_40px_-24px_rgba(120,70,20,0.45)] ring-1 ring-noche/5 lg:grid-cols-[48fr_52fr]">
                  <div className="p-2.5 sm:p-3">
                    {/* Foto + chef forman un solo bloque que queda fijo mientras se recorre la lista */}
                    <div className="lg:sticky lg:top-36">
                      <div className="relative aspect-[16/11] overflow-hidden rounded-[1.25rem] lg:aspect-[4/3]">
                        <Image
                          src={fotoAcompanar("cocteleria") ?? "/images/cocteleria.webp"}
                          alt="Cóctel de naranja con hielo, cítricos y menta"
                          fill
                          sizes="(min-width: 1024px) 600px, 94vw"
                          className="object-cover object-center"
                        />
                      </div>
                      {fotoAcompanar("chef") ? (
                        <div aria-hidden="true" className="mt-6 hidden lg:block">
                          <Image
                            src="/images/acompanar/chef.webp"
                            alt=""
                            width={790}
                            height={900}
                            sizes="300px"
                            className="mx-auto h-[clamp(0px,calc(100vh-39rem),26rem)] w-auto"
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <div className="px-6 pt-6 pb-6 sm:px-8 sm:pt-8 sm:pb-8">
                    <h3 className="font-display flex items-center gap-3 text-3xl font-bold">
                      <span className="text-mostaza-vivo">
                        <IconoAcompanar tipo="bebida" className="size-10" />
                      </span>
                      Bebidas
                    </h3>
                    <div className="mt-3 divide-y divide-[#ead9bd]">
                      {categoriasBebida.map((c) => (
                        <div key={c.valor} className="py-5 first:pt-1 last:pb-0">
                          <h4 className="font-display text-xl font-bold">{c.titulo}</h4>
                          <ul className="mt-1 divide-y divide-[#ead9bd]">
                            {c.items.map((i) => (
                              <Fila key={i.slug} item={i} grupo="bebidas" />
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            </section>
          )}
        </div>
      </section>
      </div>

      {/* NOSOTROS */}
      <section id="nosotros" className="bg-carbon">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl">
              <Image
                src={`${IMG}/06-preparacion-masa.jpg`}
                alt="Manos amasando la masa de pizza sobre una mesa con harina"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="scale-[1.05] object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="text-xs font-bold tracking-[0.3em] text-tomate-claro uppercase">Desde 2017</p>
            <h2 className="font-display mt-2 text-4xl leading-tight font-bold text-balance sm:text-5xl">
              Pizzería artesanal en Cañete
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-calido/80">
              Un proyecto que nació con una idea simple: hacer pizzas de calidad, con buenos
              ingredientes y el mismo compromiso de siempre.
            </p>
          </Reveal>
        </div>
      </section>

      {/* UBICACIÓN */}
      {config?.direccion ? (
        <section id="ubicacion" aria-labelledby="titulo-ubicacion" className="scroll-mt-28 xl:scroll-mt-20 bg-noche">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:py-24 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <Reveal>
              <p className="text-xs font-bold tracking-[0.25em] text-tomate-claro uppercase">Dónde estamos</p>
              <h2 id="titulo-ubicacion" className="font-display mt-3 text-4xl font-bold text-calido sm:text-5xl">
                Ven a visitarnos
              </h2>
              <address className="mt-6 text-lg text-calido/90 not-italic">
                <p className="flex items-start gap-2">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-1 size-5 shrink-0 fill-tomate-claro">
                    <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                  </svg>
                  <span>{config.direccion}</span>
                </p>
                {horarioLineas.length > 0 ? (
                  <div className="mt-3 text-base text-humo">
                    {horarioLineas.map((l) => (
                      <p key={l}>{l}</p>
                    ))}
                  </div>
                ) : null}
              </address>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${config.direccion}, Chile`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex min-h-11 items-center rounded-full bg-tomate-btn px-7 py-3 text-base font-bold text-calido transition hover:bg-tomate-osc"
              >
                Cómo llegar
              </a>
            </Reveal>
            <Reveal>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 sm:aspect-[16/10]">
                <MapaGoogle
                  titulo={`Mapa: ${config.direccion}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(`${config.direccion}, Chile`)}&output=embed`}
                  enlace={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${config.direccion}, Chile`)}`}
                />
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* CTA DE PEDIDOS */}
      {waPedido ? (
        <section aria-labelledby="cta-pedido" className="bg-tomate-btn text-calido">
          <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:py-20">
            <h2 id="cta-pedido" className="font-display text-4xl font-bold text-balance sm:text-5xl">
              ¿Quieres hacer un pedido?
            </h2>
            <p className="mt-3 text-lg text-calido/90">
              Escríbenos por WhatsApp y te atendemos al instante.
            </p>
            <a
              href={waPedido}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-wa px-8 py-4 text-base font-bold text-noche shadow-lg shadow-noche/20 transition hover:scale-105 hover:bg-wa-osc"
            >
              <IconoChat />
              Pedir por WhatsApp
            </a>
          </div>
        </section>
      ) : null}

      </main>

      {/* FOOTER */}
      <footer id="contacto" className="scroll-mt-28 xl:scroll-mt-20 border-t border-white/10 bg-noche px-5 py-14">
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-4">
            <Image
              src="/images/logo-nahuel.webp"
              alt="Nahuel Pizzas, desde 2017"
              width={96}
              height={96}
              className="size-20"
            />
            <p className="text-sm leading-relaxed text-humo">
              La calidad no se transa.
              <br />
              Pizzería artesanal · Cañete, Chile.
            </p>
          </div>

          <address className="text-sm text-calido/85 not-italic">
            <p className="pb-2 text-xs font-bold tracking-[0.25em] text-tomate-claro uppercase">Contacto</p>
            <FilaPie icono={<IcPin />}>{config?.direccion ? config.direccion : "Cañete, Chile"}</FilaPie>
            {horarioLineas.length > 0 ? (
              <FilaPie icono={<IcReloj />}>
                {horarioLineas.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </FilaPie>
            ) : null}
            {tel ? (
              <FilaPie icono={<IcTelefono />}>
                <a className="underline-offset-4 hover:underline" href={`tel:${tel}`}>
                  {formatearTelefono(config?.telefono ?? tel)}
                </a>
              </FilaPie>
            ) : null}
            {config?.email ? (
              <FilaPie icono={<IcSobre />}>
                <a className="break-all underline-offset-4 hover:underline" href={`mailto:${config.email}`}>
                  {config.email}
                </a>
              </FilaPie>
            ) : null}

            <p className="pt-6 pb-2 text-xs font-bold tracking-[0.25em] text-tomate-claro uppercase">Medios de pago</p>
            <FilaPie icono={<IcTarjeta />}>Débito o crédito.</FilaPie>
            <FilaPie icono={<IcBilletes />}>Efectivo y transferencia: 10% de descuento.</FilaPie>
          </address>

          <nav aria-label="Enlaces del sitio" className="text-sm text-calido/85">
            <p className="pb-2 text-xs font-bold tracking-[0.25em] text-tomate-claro uppercase">Enlaces</p>
            <FilaPie icono={<IcCarta />}>
              <a className="underline-offset-4 hover:underline" href="#carta">
                Ver la carta
              </a>
            </FilaPie>
            {waPedido ? (
              <FilaPie icono={<IcWhatsApp />}>
                <a
                  className="underline-offset-4 hover:underline"
                  href={waPedido}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </FilaPie>
            ) : null}
            {instagram ? (
              <FilaPie icono={<IcInstagram />}>
                <a
                  className="underline-offset-4 hover:underline"
                  href={`https://instagram.com/${instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram @{instagram}
                </a>
              </FilaPie>
            ) : null}
            <FilaPie icono={<IcEscudo />}>
              <a className="underline-offset-4 hover:underline" href="/privacidad">
                Política de privacidad
              </a>
            </FilaPie>
            <FilaPie icono={<IcGalleta />}>
              <a className="underline-offset-4 hover:underline" href="/cookies">
                Política de cookies
              </a>
            </FilaPie>
          </nav>
        </div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-2 border-t border-white/10 pt-6 text-xs text-humo sm:flex-row sm:items-center sm:justify-between">
          <p>© Nahuel Pizzas · Cañete, Chile</p>
          <p>
            Sitio web por{" "}
            <a
              href="https://claunet.cl"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block py-1 font-semibold underline underline-offset-4 transition hover:text-calido"
            >
              ClauNet
            </a>
          </p>
        </div>
      </footer>

      {/* WHATSAPP FLOTANTE */}
      {waPedido ? (
        <a
          href={waPedido}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Pedir por WhatsApp"
          className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid h-14 min-w-14 place-items-center rounded-full bg-mostaza text-carbon shadow-lg shadow-noche/40 transition duration-200 hover:scale-105 hover:bg-mostaza-osc hover:shadow-xl active:scale-95 lg:flex lg:items-center lg:gap-2.5 lg:px-6"
        >
          <IconoWhatsApp className="size-7" />
          <span className="hidden text-[15px] font-bold whitespace-nowrap lg:inline">Pide por WhatsApp</span>
        </a>
      ) : null}
    </CarritoProvider>
  );
}
