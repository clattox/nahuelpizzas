import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/* Marco común de las páginas informativas (privacidad y cookies). */
export default function PaginaLegal({
  titulo,
  actualizado,
  children,
}: {
  titulo: string;
  actualizado: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-svh bg-noche text-calido">
      <header className="border-b border-white/10 px-5 py-5">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/images/logo-nahuel.webp" alt="" width={48} height={48} className="size-12" />
            <span className="font-display text-lg font-bold">Nahuel Pizzas</span>
          </Link>
          <Link
            href="/"
            className="inline-block rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10"
          >
            Volver a la carta
          </Link>
        </div>
      </header>

      <main className="px-5 py-12 sm:py-16">
        <article className="mx-auto max-w-3xl">
          <h1 className="font-display text-4xl font-bold text-balance sm:text-5xl">{titulo}</h1>
          <p className="mt-3 text-sm text-humo">Última actualización: {actualizado}</p>
          <div className="mt-10 space-y-10 text-base leading-relaxed text-calido/85">{children}</div>
        </article>
      </main>
    </div>
  );
}

export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl font-bold text-calido">{titulo}</h2>
      <div className="mt-3 space-y-3 [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1">
        {children}
      </div>
    </section>
  );
}
