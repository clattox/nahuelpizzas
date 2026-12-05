import type { Metadata } from "next";
import PaginaLegal, { Seccion } from "@/components/PaginaLegal";
import { getCarta } from "@/lib/carta";

export const metadata: Metadata = {
  title: "Política de privacidad | Nahuel Pizzas",
  description: "Qué datos usa el sitio de Nahuel Pizzas, para qué y cómo ejercer tus derechos.",
};

export default async function Privacidad() {
  const { config } = await getCarta();
  const email = config?.email || "nahuelpizzas@gmail.com";
  const direccion = config?.direccion || "Uribe #152, Cañete";

  return (
    <PaginaLegal titulo="Política de privacidad" actualizado="5 de diciembre de 2026">
      <p>
        Esta página explica, en simple, qué datos personales se usan cuando visitas este sitio o haces un pedido
        desde él. Aplicamos la normativa chilena de protección de datos personales (Ley N° 19.628 y sus
        modificaciones, entre ellas la Ley N° 21.719, a medida que entre en vigencia).
      </p>

      <Seccion titulo="1. Quién es el responsable">
        <p>
          Nahuel Pizzas, representado legalmente por Cristián Saavedra Segura.
          <br />
          Dirección: {direccion}.
          <br />
          Contacto para temas de datos personales: <a href={`mailto:${email}`}>{email}</a>.
        </p>
      </Seccion>

      <Seccion titulo="2. Qué datos tratamos y cuándo">
        <p>
          Puedes ver la carta sin darnos ningún dato. Solo si armas un pedido y decides enviarlo, el sitio te pide:
        </p>
        <ul>
          <li>Tu nombre.</li>
          <li>Si es retiro en el local o delivery.</li>
          <li>Si es delivery: la dirección de entrega y, si quieres, una referencia.</li>
          <li>Comentarios opcionales sobre el pedido.</li>
        </ul>
        <p>
          Con eso, más los productos que elegiste, el sitio arma un mensaje que se abre en WhatsApp para que lo
          envíes tú al local. <strong>Estos datos no se guardan en un servidor del sitio</strong>: el sitio no
          tiene base de datos de pedidos ni de clientes.
        </p>
        <p>
          Si nos escribes directamente por WhatsApp, por Instagram o por correo, usaremos los datos que tú mismo
          nos entregues en esa conversación.
        </p>
      </Seccion>

      <Seccion titulo="3. Para qué los usamos">
        <p>
          Solo para atender tu pedido o tu consulta: confirmar el total, las promociones y el despacho, y
          coordinar la entrega o el retiro. El sitio no usa estos datos para publicidad ni para elaborar perfiles
          de las personas que lo visitan.
        </p>
      </Seccion>

      <Seccion titulo="4. Servicios de terceros">
        <ul>
          <li>
            <strong>WhatsApp (Meta):</strong> cuando envías el mensaje del pedido, ese servicio lo procesa según
            sus propias condiciones y su política de privacidad.
          </li>
          <li>
            <strong>Google Maps:</strong> el sitio puede mostrar un mapa incrustado con la ubicación del
            local, pero solo lo carga cuando tú lo pides con un botón. En ese caso, Google puede recibir datos técnicos de
            tu visita, como tu dirección IP, y puede usar cookies. Mira la{" "}
            <a href="/cookies">política de cookies</a>.
          </li>
          <li>
            <strong>Instagram:</strong> el sitio solo incluye un enlace. Si lo abres, pasas a ese servicio y a sus
            condiciones.
          </li>
          <li>
            <strong>Alojamiento del sitio (Vercel):</strong> el proveedor que aloja la página puede registrar
            datos técnicos de cada visita, como la dirección IP, por razones de seguridad y funcionamiento.
          </li>
        </ul>
      </Seccion>

      <Seccion titulo="5. Cuánto tiempo se conservan">
        <p>
          El carrito se guarda solo en tu propio navegador y caduca a las 12 horas, o antes si lo vacías. Lo que
          envíes por WhatsApp queda en esa conversación, en el teléfono del local y en el tuyo, según la
          configuración de cada uno.
        </p>
      </Seccion>

      <Seccion titulo="6. Tus derechos">
        <p>
          Puedes pedirnos acceder a tus datos, rectificarlos, eliminarlos u oponerte a que los usemos, además de
          los otros derechos que reconozca la ley. Escríbenos a <a href={`mailto:${email}`}>{email}</a> indicando
          qué necesitas, y te responderemos dentro de los plazos que fije la normativa. Si crees que tus derechos
          no fueron respetados, también puedes recurrir a la autoridad competente en materia de protección de
          datos.
        </p>
      </Seccion>

      <Seccion titulo="7. Seguridad">
        <p>
          El sitio se sirve por conexión cifrada (HTTPS). Aun así, ningún sistema es infalible; por eso solo te
          pedimos los datos necesarios para atender tu pedido y te sugerimos no incluir información sensible en
          los comentarios.
        </p>
      </Seccion>

      <Seccion titulo="8. Cambios en esta política">
        <p>
          Si el sitio cambia la forma en que usa datos, actualizaremos esta página y la fecha de arriba.
        </p>
      </Seccion>
    </PaginaLegal>
  );
}
