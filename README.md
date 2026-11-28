<p align="center">
  <img src="public/favicon.svg" width="64" alt="" />
</p>

<h1 align="center">Grano</h1>

<p align="center">
  <strong>Pides desde el celular, recoges en barra.</strong><br />
  Take-home de Design Engineer: una vista para quien pide y otra para quien prepara.
</p>

<p align="center">
  <img src="docs/capturas/cliente-menu-movil.jpg" width="240" alt="Menú del cliente en celular" />
  &nbsp;
  <img src="docs/capturas/barra-escritorio.jpg" width="560" alt="Cola de la barra en laptop" />
</p>

---

## Contenido

- [Arranque rápido](#arranque-rápido)
- [Qué construí](#qué-construí)
- [Las cuatro preguntas del brief](#las-cuatro-preguntas-del-brief)
- [Sistema visual](#sistema-visual)
- [Interacción y estados](#interacción-y-estados)
- [Responsive](#responsive)
- [Datos y mock](#datos-y-mock)
- [Estructura del código](#estructura-del-código)
- [Accesibilidad](#accesibilidad)
- [Supuestos y recortes](#supuestos-y-recortes)
- [Tiempo y siguientes pasos](#tiempo-y-siguientes-pasos)

---

## Arranque rápido

**Requisitos:** Node ≥ 20 (probado con Node 26 y npm 11).

```bash
npm install
npm run dev
```

Un solo comando levanta el mock y la app:

| Qué | Dónde |
| --- | --- |
| Cliente (menú) | `http://localhost:5173/` |
| Seguimiento de un pedido | `http://localhost:5173/pedido/:id` |
| Barra | `http://localhost:5173/barra` |
| Mock (json-server) | `http://localhost:4310` |

- **Datos frescos en cada arranque.** `npm run dev` vuelve a generar `mock/db.json` desde `mock/seed.json`. Los pedidos de ejemplo guardan *hace cuántos minutos* entraron, así que los tiempos de espera siempre tienen sentido.
- **Si un puerto está ocupado, se mueve solo.** El mock busca el siguiente puerto libre a partir del 4310 y Vite hace lo mismo a partir del 5173. La URL correcta sale en la terminal.
- **Para ver los errores:** agrega `?simular-error` a cualquier URL (por ejemplo `/barra?simular-error`). Las peticiones fallan con la misma latencia de 600 ms.
- **Para probarlo como se usaría:** abre el cliente en una ventana angosta y la barra en otra. Lo que hagas en una aparece en la otra en pocos segundos.

---

## Qué construí

Elegí **Grano** tal cual venía en el brief y resolví **una pantalla clave por vista**.

### Cliente · Menú

<p>
  <img src="docs/capturas/cliente-menu-movil.jpg" width="230" alt="Menú con 'Lo de siempre'" />
  &nbsp;
  <img src="docs/capturas/cliente-carrito-agotado.jpg" width="230" alt="Carrito con un producto agotado" />
  &nbsp;
  <img src="docs/capturas/cliente-listo-movil.jpg" width="230" alt="Pedido listo" />
</p>

Está pensado para alguien con prisa, una mano ocupada y el teléfono a medio camino.

- **"Lo de siempre" en un toque.** Tu último pedido aparece arriba, con su precio. Lo tocas y sale. No hay confirmación: el botón se convierte en **Deshacer** durante 4 s, justo donde ya tienes el pulgar.
- **Todo cerca del pulgar.** El `+` de cada producto se vuelve un contador en el mismo lugar. La barra del pedido está fija abajo y el carrito es una hoja que sube desde abajo.
- **Notas sin escribir.** Cada producto trae chips de notas comunes ("Leche de avena", "Poco hielo", "Calentado"), más un campo libre por si hace falta.
- **Nombre una sola vez.** Se guarda en el teléfono y sirve para llamarte en barra.
- **Seguimiento que contesta "¿cuánto falta?".** Dice cuántos pedidos van antes del tuyo. Cuando está listo, toda la pantalla se pone verde, el teléfono vibra y el título de la pestaña cambia, así que se nota aunque estés en otra app.

<p>
  <img src="docs/capturas/cliente-escritorio.png" width="720" alt="Cliente en escritorio con el pedido en columna" />
</p>

En escritorio el menú pasa a una rejilla de tarjetas y el pedido vive en una columna fija a la derecha, siempre visible.

### Barra · Cola

<p>
  <img src="docs/capturas/barra-escritorio.jpg" width="560" alt="Barra en laptop" />
  &nbsp;
  <img src="docs/capturas/barra-movil.jpg" width="200" alt="Barra en celular" />
</p>

Está pensada para una tablet o laptop junto a la cafetera, con varios pedidos a la vez y las manos ocupadas.

- **Comandas de papel sobre fondo oscuro.** Resaltan, no deslumbran y van en orden de llegada (el más antiguo primero). La primera que nadie ha empezado lleva la etiqueta **Siguiente**.
- **Se lee a un metro.** El número de pedido es grande. El tiempo de espera y la banda superior cambian de color: neutro, **ámbar a los 5 min** y **rojo a los 8 min**.
- **De cerca, lo que se olvida.** Las cantidades mayores a 1 van en negro, porque el error más común es hacer uno de menos. Las notas van resaltadas como con marcatexto. Cada producto se puede palomear con un toque mientras lo preparas.
- **Un botón por comanda.** "Empezar" y luego "Marcar listo". Lo que está listo pasa al estante **Para recoger**, con nombres grandes para llamarlos.
- **Disponibilidad a la mano.** Se abre en un panel lateral con interruptores grandes. Si un pedido trae algo que ya se agotó, la comanda lo marca como **Agotado**.
- **En celular** el layout cambia a tres pestañas abajo: Cola, Recoger y Menú.

---

## Las cuatro preguntas del brief

| Pregunta | Cómo la resolví |
| --- | --- |
| ¿Cómo pide el cliente lo de siempre en menos de 3 toques? | **1 toque.** La tarjeta "Lo de siempre" manda el pedido con 4 s para deshacer. Si algo de ese pedido está agotado hoy, la tarjeta lo dice y ofrece pedir el resto. |
| ¿Cómo sabe el operador, a un metro, qué atender primero? | Orden de llegada, etiqueta **Siguiente** y tiempo de espera con color (banda y contador). El encabezado muestra la espera más larga. |
| ¿Qué ve el cliente si algo se agota mientras arma su pedido? | En ≤ 5 s y sin recargar, un aviso le dice qué se agotó. En el carrito, el producto queda tachado con un sello **Se agotó**, sale del total y se le ofrece el **sustituto más parecido** (misma categoría y precio cercano) en un toque. Antes de enviar se vuelve a revisar el menú. |
| ¿Cómo se deshace un cambio sin un modal de confirmación? | Todo cambio se aplica al instante (actualización optimista) y deja un aviso con **Deshacer** y una barra de tiempo. También funciona **⌘Z / Ctrl+Z**. Un pedido marcado como listo también se puede regresar desde el estante. |

---

## Sistema visual

La identidad parte de la **comanda de papel** y de la **cereza del café**, el fruto rojo de donde sale el grano.

| Token | Color | Uso |
| --- | --- | --- |
| `--paper` | `#F3EDE3` | Fondo del cliente |
| `--card` | `#FBF8F2` | Tarjetas y comandas |
| `--ink` | `#1F1813` | Texto y botones secundarios |
| `--cereza` | `#D2402B` | Acento y acción principal |
| `--crema` | `#E9A23B` | En preparación y espera media |
| `--hoja` | `#2E7A4B` | Listo |
| `--espresso` | `#18120F` | Fondo de la barra |
| `--marcador` | `#FFF0A8` | Notas en las comandas |

- **Tipografía:** *Bricolage Grotesque* (variable; condensada en los títulos para dar carácter y ahorrar ancho en 375 px) y *JetBrains Mono* para números de pedido, tiempos y cantidades. Las dos se sirven desde el proyecto, sin depender de una CDN.
- **Ilustraciones:** cada producto es una taza, un vaso o un pan visto desde arriba, dibujado en SVG con colores que vienen del menú (`look` en `db.json`). No hay fotos: a un producto nuevo le basta con traer sus colores para tener dibujo.
- **Detalles de comanda:** borde dentado de papel arrancado (con `mask`), líneas punteadas, sello "Agotado" ligeramente girado.
- **Tokens en un solo archivo:** colores, escala tipográfica, espaciado (base 4), radios, sombras, duraciones y curvas viven en [`src/styles/tokens.css`](src/styles/tokens.css). No usé ningún kit de componentes con diseño propio. El único primitivo es Radix Dialog, para la hoja del carrito y el panel lateral.

---

## Interacción y estados

| Estado | Cliente | Barra |
| --- | --- | --- |
| **Cargando** | Esqueleto con la forma del menú y del pedido | Esqueleto de comandas |
| **Vacío** | "Aún no hay nada aquí" en el carrito | "Barra al día" en la cola; "Nadie esperando" en el estante |
| **Error** | Ilustración, explicación y "Intentar de nuevo"; el carrito no se pierde | "Se perdió la conexión con los pedidos" con "Reintentar" |
| **Sin conexión con datos en pantalla** | "Sin conexión · reintentando…" en el seguimiento | Aviso parpadeante en el encabezado; las comandas siguen visibles |
| **Enviando** | Botón con spinner y texto "Mandando…" | Optimista: la comanda se mueve al instante |
| **Falla al guardar** | Mensaje dentro del carrito, sin perder lo armado | Aviso, y el cambio se revierte solo |

**Animación con propósito:**
- Las comandas se reacomodan con animación de layout y "viajan" al estante cuando están listas.
- Un pedido nuevo entra con un destello ámbar.
- Al agregar un producto, el contador da un pequeño salto.
- Al estar listo, toda la pantalla del cliente cambia de color.
- Con `prefers-reduced-motion` no se anima nada.

---

## Responsive

| Ancho | Cliente | Barra |
| --- | --- | --- |
| **< 768 px** | Lista de un solo renglón por producto; pedido en una hoja que sube desde abajo; barra del pedido fija | Una columna de comandas; tabs abajo (Cola / Recoger / Menú) |
| **768 – 1023 px** | Igual, con más aire | Comandas en rejilla y estante a la derecha |
| **≥ 1024 px** | Rejilla de tarjetas y pedido fijo en una columna derecha | Rejilla de 3 o más comandas, estante de 360 px y disponibilidad en panel lateral |

Todos los controles miden al menos 44 px; los principales, 56 px.

---

## Datos y mock

Usé json-server 0.17.4 con `--delay 600`. El front pide todo a `/api`, y Vite lo reenvía al mock.

| Método | Ruta | Uso |
| --- | --- | --- |
| `GET` | `/menu` | Menú con precio, disponibilidad, notas sugeridas y colores del dibujo |
| `PATCH` | `/menu/:id` | Marcar agotado o disponible |
| `GET` | `/orders?status_ne=entregado&_sort=createdAt` | Cola de la barra |
| `GET` | `/orders/:id` | Seguimiento del cliente |
| `POST` | `/orders` | Crear pedido |
| `PATCH` | `/orders/:id` | Avanzar o regresar el estado (`recibido → preparando → listo → entregado`) |

- **Datos realistas a propósito:** "José Guadalupe Hernández Villaseñor", "Cold brew de origen Chiapas con espuma de vainilla", notas como *"poco hielo, sin vainilla, pero con espuma (¿se puede?)"*, un pedido de 10 piezas para "Equipo de diseño (piso 4)" y dos productos agotados.
- **Polling:** el mock no empuja cambios, así que cada vista pregunta seguido (pedidos cada 3 s, menú cada 5 s). Mientras hay un cambio en vuelo el polling se pausa, para que una respuesta vieja no pise la actualización optimista.

---

## Estructura del código

```
src/
├── api/            cliente HTTP, tipos y hooks de TanStack Query (optimistas)
├── components/     Button, Toast (con deshacer y ⌘Z), Logo, ProductGlyph, StateMessage
├── cliente/        MenuScreen, CartPanel, RepeatCard, TrackScreen, estado del carrito
├── barra/          BarraScreen, Ticket, ReadyShelf, Availability, umbrales de urgencia
├── lib/            formato (MXN, minutos) y hooks (useNow, useMediaQuery, useStoredState)
└── styles/         tokens.css y base.css
mock/seed.json      datos de ejemplo (se copian a mock/db.json en cada arranque)
scripts/            seed.mjs y dev.mjs (elige puertos libres y levanta todo)
```

**Stack:** React 18, TypeScript (estricto), Vite 6, React Router 6, TanStack Query 5, Motion y Radix Dialog. Los estilos son CSS Modules sobre tokens propios.

---

## Accesibilidad

- HTML semántico: `header`, `main`, `nav` y secciones con título. El estado del pedido se anuncia con `aria-live`.
- Los interruptores de disponibilidad usan `role="switch"`, los chips de notas `aria-pressed` y los pasos del seguimiento `aria-current="step"`.
- Hay foco visible en todo, adaptado a fondo claro y oscuro. La hoja y el panel atrapan el foco y se cierran con Esc.
- El estado nunca depende solo del color: siempre lleva texto ("En preparación", "Agotado", "Se agotó").
- Se respeta `prefers-reduced-motion`.

---

## Supuestos y recortes

**Supuestos**
- No hay pago ni login: se paga al recoger.
- El nombre, el carrito y "lo de siempre" se guardan en el teléfono (`localStorage`).
- Hay una línea por producto, con notas compartidas para todas sus unidades. Si alguien necesita "uno deslactosado y otro normal", lo escribe en la nota.
- "Entregado" saca el pedido de la cola. El cliente lo ve como cerrado.
- Uso polling y no websockets porque así lo permite el mock.

**Fuera, a propósito**
- Tamaños y extras con precio, historial de pedidos y cancelar desde el cliente.
- Sonido de pedido nuevo en la barra.
- Tests automatizados.

---

## Tiempo y siguientes pasos

**Tiempo:** unos 25 min de reloj para la app completa, más una segunda pasada para este README y el arranque con puertos libres. Lo resolvió un agente de IA de principio a fin, como referencia para comparar. Los detalles están en [`AI.md`](AI.md).

**Con más tiempo:**
1. SSE o websockets en lugar de polling.
2. Sonido y alerta visual en la barra cuando entra un pedido.
3. Tests de componentes y end-to-end con Playwright a 375 y 1280 px.
4. Modo de alto contraste para la barra y prueba real a un metro de distancia.
5. Exploración en Figma antes de código.
