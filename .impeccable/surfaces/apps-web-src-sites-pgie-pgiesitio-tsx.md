---
version: 1
slug: "apps-web-src-sites-pgie-pgiesitio-tsx"
primary_target: "apps/web/src/sites/pgie/PgieSitio.tsx"
related_targets: []
---

# Superficie: micrositio /pgie

Alcance: rama `/pgie` de apps/web (portada + 8 páginas por tema + 404), con la cabecera y el pie oficiales de Sapiencia. Modo: Read. Público: ciudadanía y usuarios externos. Trabajo: entender con qué reglas Sapiencia produce, protege y difunde sus cifras, qué puede pedir y cómo citarlas; descargar el documento y sus formatos. Contenido: solo el texto de la política (PGIE.pdf), presentada como oficial, sin notas de redacción. Restricciones fijadas por el usuario: colores del documento; estructura de páginas tipo DyVBG (navegación por temas, migas, título de sección con filete, presentación + imagen, tarjetas de entrada ilustradas, cifras grandes con su explicación); tono cercano y humano; sin parecer el PDF en HTML, publicidad ni trámite estatal.

## Direction contract

THESIS: El micrositio habla el idioma gráfico del propio documento —píldoras numeradas, numerales de capítulo, cajas marinas de figura, filete magenta y las órbitas del logo del Observatorio— vuelto cálido y conversacional. Rechaza el banner institucional con rejilla de tarjetas genéricas y el PDF volcado a HTML.

OWN-WORLD: Fondo blanco #FCFCFC, tinta #1B1B1B, azul marino #153651 para píldoras, bandas y cajas; azul noche #083D5B en la imagen de portada; azul cielo #4EA9DF para órbitas y nodos; magenta #962591 para filetes de título y enlaces; naranja #E97105 para la acción principal y los puntos de las órbitas; lila #C4AED0 en tintes; numerales enormes en gris #9FA1A2 tenue. Montserrat 800 en títulos, Lato en lectura. Píldoras redondas con círculo de número; las órbitas son arcos finos con nodos huecos y puntos naranja.

STORY: La persona entiende que una cifra cambia según lo que cuenta, cree que Sapiencia responde por cada número y elige un tema, descarga la política o aprende a pedir y citar una cifra.

FIRST VIEWPORT: Navegación blanca con el logo del Observatorio y los 8 temas; migas; a la izquierda el título en Montserrat grande con filete magenta, la bajada y el botón naranja «Descargar la política (PDF)» con el enlace «Léela en breve»; a la derecha la estudiante de la portada sobre azul noche, con arcos de órbita, y encima la tarjeta «¿Por qué una cifra de Sapiencia puede ser 7.621, 6.174 o 5.529?»; debajo, «08» y «Explora la política por temas» con las 8 tarjetas colgadas de una órbita; cierra una banda marina con 3 · 7 · 10 · 20.

FORM: «El sistema del Observatorio», candidato 1 de la lista propia (IMPECCABLE’S PICK, elegido por el usuario sobre la asignada). seed:d38de877379f282a (ronda 2, re-tirada 1).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Decisiones abiertas
- Firma de interacción: la órbita de temas que marca el tema activo y en cada página temática la órbita de 8 nodos como «dónde estoy»; movimiento: un solo dibujado de la órbita al entrar (stroke-dashoffset, ease-out), con prefers-reduced-motion respetado.
- La foto de la portada se usa sin voltear.
