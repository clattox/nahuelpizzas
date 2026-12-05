import { createReader } from "@keystatic/core/reader";
import { cacheLife } from "next/cache";
import keystaticConfig from "../../keystatic.config";

const reader = createReader(process.cwd(), keystaticConfig);

export type Item = {
  slug: string;
  nombre: string;
  orden: number;
  activo: boolean;
  precio: number;
  ingredientes: string;
  detalle: string;
  categoria: string;
  foto: string;
};

type Coleccion =
  | "pizzasClasicas"
  | "pizzasPremium"
  | "completos"
  | "papas"
  | "bebidas"
  | "sushi";

// El campo "nombre" es un campo slug: según el tipo puede venir como texto
// o como objeto { name, slug }, así que se acepta cualquiera de los dos.
function nombreDe(valor: unknown, respaldo: string): string {
  if (typeof valor === "string") return valor;
  if (valor && typeof valor === "object" && "name" in valor) {
    const name = (valor as { name: unknown }).name;
    if (typeof name === "string") return name;
  }
  return respaldo;
}

async function leer(coleccion: Coleccion): Promise<Item[]> {
  const lector = reader.collections[coleccion] as unknown as {
    all: () => Promise<{ slug: string; entry: unknown }[]>;
  };
  const todos = await lector.all();
  return todos
    .map(({ slug, entry }) => {
      const e = entry as Record<string, unknown>;
      return {
        slug,
        nombre: nombreDe(e.nombre, slug),
        orden: typeof e.orden === "number" ? e.orden : 0,
        activo: e.activo !== false,
        precio: typeof e.precio === "number" ? e.precio : 0,
        ingredientes: typeof e.ingredientes === "string" ? e.ingredientes : "",
        detalle: typeof e.detalle === "string" ? e.detalle : "",
        categoria: typeof e.categoria === "string" ? e.categoria : "",
        foto: typeof e.foto === "string" ? e.foto : "",
      };
    })
    .filter((i) => i.activo)
    .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, "es"));
}

export async function getCarta() {
  "use cache";
  cacheLife("minutes");
  const [clasicas, premium, completos, papas, bebidas, sushi] = await Promise.all([
    leer("pizzasClasicas"),
    leer("pizzasPremium"),
    leer("completos"),
    leer("papas"),
    leer("bebidas"),
    leer("sushi"),
  ]);
  const precios = await reader.singletons.preciosPizzas.read();
  const preciosSushi = await reader.singletons.preciosSushi.read();
  const config = await reader.singletons.configuracion.read();
  return { clasicas, premium, completos, papas, bebidas, sushi, precios, preciosSushi, config };
}
