import { config, collection, fields, singleton } from '@keystatic/core'

// Modo GitHub: el panel guarda los cambios como commits en el repositorio.
// Esta decisión se toma tanto en el servidor como en el navegador (el panel se
// arma en el navegador), por eso solo se pueden usar variables NEXT_PUBLIC_.
// Se activa cuando existe NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG (la crea
// Keystatic al configurar la GitHub App) o con NEXT_PUBLIC_KEYSTATIC_STORAGE=github
// en tu computador para crear la App la primera vez. Si no, queda en modo local
// (archivos), como hasta ahora, y el sitio sigue desplegando sin problemas.
const usarGithub =
  Boolean(process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG) ||
  process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github'

export default config({
  storage: usarGithub
    ? { kind: 'github', repo: 'clattox/nahuelpizzas' }
    : { kind: 'local' },

  singletons: {
    configuracion: singleton({
      label: 'Configuración',
      path: 'src/content/config',
      schema: {
        telefono: fields.text({ label: 'Teléfono', defaultValue: '+56966156408' }),
        direccion: fields.text({ label: 'Dirección', defaultValue: 'Uribe #152, Cañete' }),
        instagram: fields.text({ label: 'Instagram', defaultValue: 'nahuel_pizzas' }),
        email: fields.text({ label: 'Email', defaultValue: 'nahuelpizzas@gmail.com' }),
        horario: fields.text({ label: 'Horario' }),
      },
    }),

    preciosPizzas: singleton({
      label: 'Precios Pizzas',
      path: 'src/content/precios-pizzas',
      schema: {
        clasicas_normal: fields.number({ label: 'Clásicas — Normal', defaultValue: 8000 }),
        clasicas_familiar: fields.number({ label: 'Clásicas — Familiar', defaultValue: 12000 }),
        clasicas_xl: fields.number({ label: 'Clásicas — XL', defaultValue: 18000 }),
        clasicas_promo_normal: fields.number({ label: 'Promo 2x — Normal', defaultValue: 14990 }),
        clasicas_promo_familiar: fields.number({ label: 'Promo 2x — Familiar', defaultValue: 19990 }),
        clasicas_promo_xl: fields.number({ label: 'Promo 2x — XL', defaultValue: 28990 }),
        premium_normal: fields.number({ label: 'Premium — Normal', defaultValue: 9990 }),
        premium_familiar: fields.number({ label: 'Premium — Familiar', defaultValue: 15000 }),
        premium_xl: fields.number({ label: 'Premium — XL', defaultValue: 19990 }),
      },
    }),

    preciosSushi: singleton({
      label: 'Precios Rolls (combos)',
      path: 'src/content/precios-sushi',
      schema: {
        roll_1: fields.number({ label: '1 roll (10 piezas)', defaultValue: 8290 }),
        roll_2: fields.number({ label: '2 rolls a elección (20 piezas)', defaultValue: 14490 }),
        roll_3: fields.number({ label: '3 rolls a elección (30 piezas)', defaultValue: 19990 }),
      },
    }),
  },

  collections: {
    pizzasClasicas: collection({
      label: 'Pizzas Clásicas',
      path: 'src/content/pizzas-clasicas/*',
      slugField: 'nombre',
      schema: {
        nombre: fields.slug({ name: { label: 'Nombre' } }),
        orden: fields.number({ label: 'Orden en la carta', defaultValue: 0 }),
        ingredientes: fields.text({ label: 'Ingredientes', multiline: true }),
        foto: fields.image({
          label: 'Foto oficial (opcional)',
          description: 'Foto real de esta pizza. Si se deja vacía, la tarjeta muestra un gráfico discreto.',
          directory: 'public/images/productos',
          publicPath: '/images/productos/',
        }),
        activo: fields.checkbox({ label: 'Visible en carta', defaultValue: true }),
      },
    }),

    pizzasPremium: collection({
      label: 'Pizzas Premium',
      path: 'src/content/pizzas-premium/*',
      slugField: 'nombre',
      schema: {
        nombre: fields.slug({ name: { label: 'Nombre' } }),
        orden: fields.number({ label: 'Orden en la carta', defaultValue: 0 }),
        ingredientes: fields.text({ label: 'Ingredientes', multiline: true }),
        foto: fields.image({
          label: 'Foto oficial (opcional)',
          description: 'Foto real de esta pizza. Si se deja vacía, la tarjeta muestra un gráfico discreto.',
          directory: 'public/images/productos',
          publicPath: '/images/productos/',
        }),
        activo: fields.checkbox({ label: 'Visible en carta', defaultValue: true }),
      },
    }),

    completos: collection({
      label: 'Completos',
      path: 'src/content/completos/*',
      slugField: 'nombre',
      schema: {
        nombre: fields.slug({ name: { label: 'Nombre' } }),
        orden: fields.number({ label: 'Orden en la carta', defaultValue: 0 }),
        precio: fields.number({ label: 'Precio' }),
        activo: fields.checkbox({ label: 'Visible en carta', defaultValue: true }),
      },
    }),

    papas: collection({
      label: 'Papas Fritas',
      path: 'src/content/papas/*',
      slugField: 'nombre',
      schema: {
        nombre: fields.slug({ name: { label: 'Nombre' } }),
        orden: fields.number({ label: 'Orden en la carta', defaultValue: 0 }),
        precio: fields.number({ label: 'Precio' }),
        activo: fields.checkbox({ label: 'Visible en carta', defaultValue: true }),
      },
    }),

    bebidas: collection({
      label: 'Bebidas',
      path: 'src/content/bebidas/*',
      slugField: 'nombre',
      schema: {
        nombre: fields.slug({ name: { label: 'Nombre' } }),
        orden: fields.number({ label: 'Orden en la carta', defaultValue: 0 }),
        categoria: fields.select({
          label: 'Categoría',
          options: [
            { label: 'Coctelería', value: 'cocteles' },
            { label: 'Whisky y Bourbon', value: 'whisky' },
            { label: 'Piscolones', value: 'piscolones' },
            { label: 'Shots', value: 'shots' },
            { label: 'Shop y Cervezas', value: 'cervezas' },
            { label: 'Sin Alcohol', value: 'sin-alcohol' },
          ],
          defaultValue: 'cervezas',
        }),
        precio: fields.number({ label: 'Precio' }),
        detalle: fields.text({ label: 'Detalle (opcional)' }),
        activo: fields.checkbox({ label: 'Visible en carta', defaultValue: true }),
      },
    }),

    sushi: collection({
      label: 'Sushi',
      path: 'src/content/sushi/*',
      slugField: 'nombre',
      schema: {
        nombre: fields.slug({ name: { label: 'Nombre' } }),
        orden: fields.number({ label: 'Orden en la carta', defaultValue: 0 }),
        categoria: fields.select({
          label: 'Categoría',
          options: [
            { label: 'Promos', value: 'promos' },
            { label: 'Rolls', value: 'rolls' },
            { label: 'Nigiris', value: 'nigiris' },
            { label: 'Entradas', value: 'entradas' },
            { label: 'Especiales', value: 'especiales' },
          ],
          defaultValue: 'rolls',
        }),
        ingredientes: fields.text({ label: 'Descripción / ingredientes', multiline: true }),
        detalle: fields.text({ label: 'Detalle (ej. 10 piezas)' }),
        precio: fields.number({ label: 'Precio' }),
        foto: fields.image({
          label: 'Foto (opcional)',
          directory: 'public/images/productos',
          publicPath: '/images/productos/',
        }),
        activo: fields.checkbox({ label: 'Visible en carta', defaultValue: true }),
      },
    }),
  },
})
