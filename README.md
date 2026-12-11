# Moncayo Outdoor · Tienda de material de montaña

[![CI](https://github.com/hectormac35/moncayo-outdoor/actions/workflows/ci.yml/badge.svg)](https://github.com/hectormac35/moncayo-outdoor/actions/workflows/ci.yml)

**Web publicada:** https://moncayo-outdoor.vercel.app

![Portada de Moncayo Outdoor](public/imagenes/compartir.jpg)

Tienda online de una marca **ficticia** de material técnico de montaña, creada como proyecto de portfolio de diseño gráfico y desarrollo frontend. Usa como backend la API de [NexusCommerce](https://github.com/hectormac35/NexusCommerce) (microservicios .NET).

## Tecnologías

- **Next.js 16** (App Router, Cache Components y Partial Prerendering) + **React 19**
- **TypeScript** y **Tailwind CSS 4** (sistema de diseño propio: colores, tipografías y animaciones)
- **Zustand** para el carrito, guardado en el navegador
- **GSAP + ScrollTrigger** y **Lenis** para los efectos de scroll
- **Vitest** para las pruebas de la lógica de catálogo, carrito, validaciones y cálculo de pedidos
- **jose** para cifrar la sesión
- **Playwright** para las pruebas de extremo a extremo en navegador (escritorio y móvil), con **axe** para accesibilidad
- Fuentes autoalojadas (Barlow Condensed e Inter) con Fontsource

## Funcionalidades

- Portada a pantalla completa con animaciones de entrada y parallax al bajar
- **Efectos de scroll**: escena de montaña por capas (cielo, cordillera, crestas y saliente se mueven a distinta velocidad y el titular sale de detrás de las montañas), franja de novedades que avanza en horizontal al hacer scroll y elementos que aparecen al llegar a ellos. Scroll suave con Lenis. Con «reducir movimiento» activado en el sistema, todo se ve estático.
- Secciones de **hombre y mujer** (la ropa y el calzado tienen versión de cada uno; mochilas, acampada y accesorios son unisex)
- Catálogo con búsqueda, filtros por sección, categoría, talla, color, precio y stock, orden y paginación. Los filtros viven en la URL, así se pueden compartir y funcionan sin JavaScript.
- Ficha de producto con galería, selector de color y talla, y URL legible (`/producto/bota-vignemale-gtx`)
- Carrito lateral y página de carrito con cálculo de envío
- **Cuenta y checkout completos**: registro e inicio de sesión, datos de envío validados, confirmación del pedido y «Mis pedidos» (ver abajo)
- **Modo demo**: si la API no está configurada o no responde, la tienda usa un catálogo de ejemplo con los mismos 31 productos que NexusCommerce, así la web publicada funciona siempre.

## Puesta en marcha

```bash
npm install
npm run dev          # http://localhost:3000 (modo demo)
```

Para usar la API real, arranca NexusCommerce (`docker compose up`) y crea un archivo `.env.local`:

```bash
NEXUS_API_URL=http://localhost:5080
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm start` | Sirve el build |
| `npm test` | Pruebas con Vitest |
| `npm run lint` | ESLint |

## Estructura

```
src/
  app/                 Páginas (inicio, catálogo, ficha, carrito)
  components/          Componentes de interfaz
  lib/catalogo/        Cliente de la API, modo demo y lógica de búsqueda
  lib/carrito/         Lógica del carrito (funciones puras) y estado con Zustand
public/imagenes/       Fotos de campaña y de producto, y capas de parallax
```

## Pruebas

```bash
npm test            # lógica de catálogo y carrito (Vitest)
npm run build
npm run test:e2e    # recorridos completos en Chromium, en escritorio y en móvil (Playwright)
```

Las pruebas de extremo a extremo hacen lo mismo que un cliente: compran de principio a fin (registro, envío, confirmación, «Mis pedidos» y cerrar sesión), intentan colar un precio falso, recorren la portada, filtran el catálogo por sección, buscan productos, eligen talla y añaden al carrito (y comprueban que se guarda al recargar), cambian cantidades y visitan una página que no existe. También comprueban que la escena de capas reacciona al scroll, que con «reducir movimiento» no se activa el scroll suave y que la portada no tiene errores de accesibilidad graves (axe, WCAG 2 A y AA). Se ejecutan en GitHub Actions en cada cambio.

## Despliegue

Publicada en **Vercel** (plan gratuito) con despliegue automático en cada `push` a `main`. GitHub Actions ejecuta lint, pruebas y build en cada cambio.

Variables de entorno (ver `.env.example`):

- `NEXT_PUBLIC_SITE_URL`: dirección pública, para las URL absolutas de la imagen al compartir.
- `NEXUS_API_URL`: dirección del gateway de NexusCommerce. Sin ella, la tienda funciona en modo demo.
- `SESSION_SECRET`: secreto de 32 caracteres o más para cifrar la sesión. Obligatorio con la API; en modo demo, si falta, se usa uno de demostración.
- `NEXUS_SERVICIOS_DESPERTAR` (opcional): direcciones de los servicios de NexusCommerce que se despiertan a la vez que el gateway.

La API de NexusCommerce está publicada en Render (plan gratuito) con PostgreSQL en Neon; la guía está en el repositorio de NexusCommerce (`docs/10-despliegue-render.md`). Como los servicios gratuitos se duermen tras 15 minutos sin uso, la tienda los despierta al abrir las páginas de cuenta y checkout, espera hasta 70 s en esas llamadas y avisa de la espera en el botón.

## Cuentas y pedidos

El recorrido de compra completo: carrito → entrar o crear cuenta → datos de envío → confirmación → «Mis pedidos».

- **Sesión segura (patrón BFF)**: el inicio de sesión lo hace el servidor de Next.js contra el servicio de identidad de NexusCommerce. Los tokens JWT se guardan **cifrados** (JWE, A256GCM) en una cookie `httpOnly` y `SameSite=Lax`: el JavaScript del navegador nunca los ve.
- **Renovación automática**: el `proxy` de Next.js protege `/cuenta`, `/checkout` y `/pedido` y, cuando el token de acceso (15 min) está a punto de caducar, lo renueva con el de refresco (7 días). Como NexusCommerce rota los tokens de refresco, las precargas no renuevan, para que no se pisen.
- **El precio no lo pone el navegador**: al confirmar solo viaja qué producto, cuántas unidades, talla, color y la dirección de envío. Con la API, NexusCommerce saca el usuario del token y el precio del catálogo; en modo demo, el servidor de Next.js recalcula con el catálogo de ejemplo. Hay una prueba que manipula el precio del carrito y comprueba que el pedido sale con el precio real.
- **Validación en los dos lados**: las reglas de la contraseña son las mismas que las del backend, el código postal y el teléfono son españoles, y las acciones de servidor se autorizan solas, sin fiarse de que la página estuviera protegida.
- **Modo demo**: sin `NEXUS_API_URL` todo el recorrido funciona igual, con cuentas y pedidos de demostración guardados en cookies cifradas del propio navegador, y un aviso para no usar contraseñas reales. El pago es siempre de demostración: no se cobra nada ni se piden datos de tarjeta.

Con la API, NexusCommerce guarda también la dirección de envío y la talla y el color de cada línea, así que el detalle de un pedido sale completo desde cualquier dispositivo.

## Marca

Logotipo propio basado en curvas de nivel: las líneas topográficas de una cumbre, que hablan de altitud, mapas y orientación. Versión principal con el símbolo y «MONCAYO» en hielo y «OUTDOOR» en naranja señal, sobre grafito. En la web es un SVG en línea (componente `Logotipo`, horizontal y vertical, en color o monocromo) y los archivos para descargar están en `public/logo/`.

| Color | Uso | Hex |
| --- | --- | --- |
| Grafito | Fondo principal | `#15181C` |
| Hielo | Texto y logotipo | `#E8ECEF` |
| Niebla | Texto secundario | `#8A949E` |
| Naranja señal | Acento y llamadas a la acción | `#FF5A1F` |

Tipografías de la web: Barlow Condensed para titulares e Inter para el texto.

## Imágenes

Las fotografías de campaña y de producto están **generadas con IA a partir de una dirección de arte propia** (estilo, paleta, encuadres y escenas definidos para la marca) y optimizadas para la web. La marca y los productos son ficticios.

## Pendiente

- Versión simplificada del símbolo para el favicon de 16 px
- Tramitar pedidos con la API de pedidos de NexusCommerce (inicio de sesión con JWT)
