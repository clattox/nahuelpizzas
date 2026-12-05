import type { Metadata } from "next";
import PaginaLegal, { Seccion } from "@/components/PaginaLegal";
import { getCarta } from "@/lib/carta";

export const metadata: Metadata = {
  title: "Política de cookies | Nahuel Pizzas",
  description: "Qué cookies y almacenamiento local usa el sitio de Nahuel Pizzas.",
};

export default async function Cookies() {
  const { config } = await getCarta();
  const email = config?.email || "nahuelpizzas@gmail.com";

  return (
    <PaginaLegal titulo="Política de cookies" actualizado="5 de diciembre de 2026">
      <Seccion titulo="1. Qué son">
        <p>
          Las cookies son pequeños archivos que un sitio guarda en tu navegador. Existe también el
          almacenamiento local, que cumple una función parecida: guardar información en tu propio dispositivo.
        </p>
      </Seccion>

      <Seccion titulo="2. Qué usa este sitio">
        <ul>
          <li>
            <strong>Cookies propias de análisis, publicidad o seguimiento:</strong> ninguna. El sitio no incluye
            herramientas de analítica ni de publicidad.
          </li>
          <li>
            <strong>Almacenamiento local, para tu carrito:</strong> si agregas productos al pedido, el sitio guarda
            la lista (productos, cantidades y precios) en tu navegador, bajo el nombre{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-sm">nahuel-pedido-v1</code>. Sirve para que
            no pierdas el pedido si recargas la página. Se queda solo en tu dispositivo, caduca a las 12 horas y
            se borra cuando vacías el carrito. No incluye tu nombre ni tu dirección.
          </li>
          <li>
            <strong>Almacenamiento local, para tu elección sobre cookies:</strong> cuando aceptas o rechazas en el
            aviso, el sitio guarda esa decisión y la fecha, bajo el nombre{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-sm">nahuel-cookies-v1</code>, para no volver a
            preguntarte durante unos seis meses.
          </li>
        </ul>
      </Seccion>

      <Seccion titulo="3. Servicios de terceros">
        <p>
          El sitio puede mostrar un mapa de Google Maps en la sección «Ven a visitarnos». <strong>Ese mapa solo se
          carga si aceptas las cookies</strong> en el aviso. Si rechazas, verás en su lugar un recuadro con un
          enlace para abrir la ubicación en Google Maps. Si lo aceptas, Google puede guardar sus propias cookies o
          recibir datos técnicos de tu visita, según su política. No controlamos esas cookies.
        </p>
      </Seccion>

      <Seccion titulo="4. Cómo controlarlas">
        <p>
          Puedes cambiar tu elección en cualquier momento con el enlace «Preferencias de cookies» del pie de la
          página principal. También puedes borrar o bloquear las cookies y el almacenamiento local desde la
          configuración de tu navegador. Si lo haces, el sitio sigue funcionando; lo único que pierdes es el
          carrito guardado.
        </p>
      </Seccion>

      <Seccion titulo="5. Más información">
        <p>
          Revisa la <a href="/privacidad">política de privacidad</a> o escríbenos a{" "}
          <a href={`mailto:${email}`}>{email}</a>. Si más adelante el sitio incorpora cookies de análisis o
          publicidad, actualizaremos esta página y pediremos tu consentimiento cuando corresponda.
        </p>
      </Seccion>
    </PaginaLegal>
  );
}
