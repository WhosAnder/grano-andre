# Cómo se usó IA

Esta entrega es una **referencia generada por IA**, para comparar con las de los candidatos. No hubo una persona diseñando ni corrigiendo código: todo lo hizo un agente.

**Herramienta:** Claude Code (modelo Claude Opus 5.5) en la app de escritorio. Usó su navegador integrado para revisar cada vista a 375, 768, 1024 y 1280 px.

## Instrucciones que recibió
1. El PDF del take-home, junto con: *"quiero que lo hagas tú para tener una comparativa de diseño hecho por IA… no necesitamos el Figma"*.
2. Nada más: el agente tomó solo todas las decisiones de idea, identidad, alcance y stack.

## Cómo trabajó el agente
- **Primero decidió y luego escribió código:** identidad de "comanda de papel" (Bricolage Grotesque condensada + JetBrains Mono; papel, tinta de espresso y la cereza del café como acento), barra oscura para que las comandas resalten y una ilustración vista desde arriba generada con los colores de cada producto, en lugar de fotos.
- Respondió cada pregunta del brief con una función concreta: repetir el pedido en 1 toque, urgencia por color, sustituto cuando algo se agota y deshacer en lugar de confirmar.
- Fue verificando en el navegador y corrigió lo que encontró. Esto fue lo que tuvo que rehacer:
  - Las tarjetas del menú en escritorio dejaban el nombre en una columna muy angosta, así que reacomodó la tarjeta.
  - El stepper del carrito ocupaba una fila propia; lo subió junto al nombre.
  - El botón de cerrar del carrito en celular tapaba el contador.
  - Un error de lógica: un producto que ya estaba agotado bloqueaba el envío del pedido. Ahora solo bloquea si algo se agota *después* de lo que el cliente ya vio en pantalla.
  - La barra del carrito mostraba "$0" en el estado de error.
  - Faltaba `forwardRef` en la comanda, que se necesita para las animaciones de salida.
  - Los puertos 3001 y 5173 chocaban con otros proyectos de la máquina, así que el mock se movió al 4310. Después, `npm run dev` pasó a buscar solo un puerto libre (`scripts/dev.mjs`).
- En una segunda pasada se pidió un README más detallado. El agente tomó capturas reales de la app (`docs/capturas/`) y lo reescribió.

## Lo que haría un humano distinto (para calibrar la comparación)
- No hay exploración en Figma ni iteración con usuarios reales. Las decisiones de copy y los umbrales (5 y 8 min) son supuestos.
- No hay tests automatizados.
