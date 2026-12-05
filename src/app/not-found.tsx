import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-noche px-6 text-center">
      <div>
        <Image
          src="/images/logo-nahuel.webp"
          alt="Nahuel Pizzas"
          width={96}
          height={96}
          className="mx-auto size-24 rounded-full ring-1 ring-calido/30"
        />
        <h1 className="font-display mt-8 text-4xl font-bold text-balance text-calido sm:text-5xl">
          Esta página no está en la carta
        </h1>
        <p className="mt-3 text-calido/75">Puede que el enlace esté mal escrito o ya no exista.</p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-tomate-btn px-7 py-3.5 text-sm font-bold text-calido transition hover:bg-tomate-osc"
        >
          Volver a la carta
        </Link>
      </div>
    </main>
  );
}
