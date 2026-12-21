---
name: El sistema del Observatorio (micrositio /pgie)
description: Sistema visual de la rama /pgie, el micrositio de la Política de Gestión de la Información Estadística de Sapiencia; habla el idioma gráfico del propio documento, vuelto cálido y conversacional.
colors:
  marino: "#153651"
  magenta: "#962591"
  naranja: "#e97105"
  cielo: "#4ea9df"
  noche: "#083d5b"
  lila: "#c4aed0"
  naranja-texto: "#a64f00"
  cielo-texto: "#155f8c"
  texto: "#24282c"
  texto-suave: "#4a4f54"
  texto-sobre-marino: "#dde5ee"
  gris: "#5a5c5e"
  gris-claro: "#9fa1a2"
  numeral-tenue: "rgb(159 161 162 / 0.42)"
  fondo: "#fcfcfc"
  blanco: "#ffffff"
  borde: "#dfe3e8"
  borde-control: "#b9bec4"
  marino-tenue: "#e8edf2"
  cielo-tenue: "#e6f3fb"
  cielo-tenue-borde: "#cfe7f6"
  lila-tenue: "#f4eff7"
  lila-tenue-borde: "#e3d7ea"
  magenta-tenue: "#f6ebf5"
  naranja-tenue: "#fdf0e4"
typography:
  display:
    fontFamily: "Montserrat, Lato, Arial, sans-serif"
    fontSize: "clamp(2.1rem, 1.25rem + 2.7vw, 3.15rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Montserrat, Lato, Arial, sans-serif"
    fontSize: "clamp(1.85rem, 1.15rem + 2.2vw, 2.8rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Montserrat, Lato, Arial, sans-serif"
    fontSize: "clamp(1.45rem, 1.1rem + 1vw, 1.8rem)"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  pildora:
    fontFamily: "Montserrat, Lato, Arial, sans-serif"
    fontSize: "clamp(1.05rem, 0.98rem + 0.3vw, 1.2rem)"
    fontWeight: 700
    lineHeight: 1.25
  numeral:
    fontFamily: "Montserrat, Lato, Arial, sans-serif"
    fontSize: "clamp(4.2rem, 3rem + 4vw, 7.5rem)"
    fontWeight: 800
    lineHeight: 0.85
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  cifra:
    fontFamily: "Montserrat, Lato, Arial, sans-serif"
    fontSize: "clamp(3rem, 2.3rem + 2vw, 4.2rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "tnum, lnum"
  ficha-titulo:
    fontFamily: "Montserrat, Lato, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.3
  bajada:
    fontFamily: "Lato, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.65
  body:
    fontFamily: "Lato, Segoe UI, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.7
  cita:
    fontFamily: "Lato, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(1.15rem, 1.05rem + 0.4vw, 1.35rem)"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Montserrat, Lato, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.3
  fuente:
    fontFamily: "Lato, Segoe UI, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  filete: "2px"
  caja: "6px"
  campo: "10px"
  tarjeta: "14px"
  figura: "18px"
  cielo-portada: "240px"
  pildora: "999px"
  nodo: "50%"
spacing:
  margen: "clamp(20px, 4vw, 56px)"
  ancho-contenido: "1328px"
  rejilla: "16px"
  bloque: "28px"
  dupla: "48px"
  seccion: "64px"
  cierre: "72px"
components:
  button-primary:
    backgroundColor: "{colors.naranja}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.pildora}"
    padding: "12px 28px"
    height: "54px"
  button-secondary:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.marino}"
    rounded: "{rounded.pildora}"
    padding: "12px 28px"
    height: "54px"
  button-secondary-hover:
    backgroundColor: "{colors.marino-tenue}"
  pildora-texto:
    backgroundColor: "{colors.marino}"
    textColor: "{colors.blanco}"
    typography: "{typography.pildora}"
    rounded: "{rounded.pildora}"
    padding: "8px 18px 9px"
  pildora-num:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.marino}"
    rounded: "{rounded.pildora}"
    size: "34px"
  tarjeta-tema:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.marino}"
    rounded: "{rounded.tarjeta}"
    padding: "30px 14px 20px"
  ficha:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.texto-suave}"
    rounded: "{rounded.tarjeta}"
    padding: "20px 22px 18px"
  ficha-marino:
    backgroundColor: "{colors.marino}"
    textColor: "{colors.texto-sobre-marino}"
  ficha-lila:
    backgroundColor: "{colors.lila-tenue}"
  ficha-cielo:
    backgroundColor: "{colors.cielo-tenue}"
  figura:
    backgroundColor: "{colors.blanco}"
    rounded: "{rounded.figura}"
    padding: "22px 24px 20px"
  figura-rotulo:
    backgroundColor: "{colors.marino}"
    textColor: "{colors.blanco}"
    typography: "{typography.label}"
    rounded: "{rounded.pildora}"
    padding: "4px 12px 5px"
  caja:
    backgroundColor: "{colors.marino}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.caja}"
    padding: "12px 14px"
  caja-cielo:
    backgroundColor: "{colors.cielo}"
    textColor: "{colors.marino}"
  caja-magenta:
    backgroundColor: "{colors.magenta}"
    textColor: "{colors.blanco}"
  banda-cifras:
    backgroundColor: "{colors.marino}"
    textColor: "{colors.blanco}"
    typography: "{typography.cifra}"
    padding: "44px 0 48px"
  etiqueta:
    backgroundColor: "{colors.marino-tenue}"
    textColor: "{colors.marino}"
    rounded: "{rounded.pildora}"
    padding: "3px 10px"
  etiqueta-naranja:
    backgroundColor: "{colors.naranja-tenue}"
    textColor: "{colors.naranja-texto}"
  etiqueta-cielo:
    backgroundColor: "{colors.cielo-tenue}"
    textColor: "{colors.cielo-texto}"
  etiqueta-magenta:
    backgroundColor: "{colors.magenta-tenue}"
    textColor: "{colors.magenta}"
  chip:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.marino}"
    rounded: "{rounded.pildora}"
    padding: "8px 16px"
    height: "40px"
  chip-elegido:
    backgroundColor: "{colors.marino}"
    textColor: "{colors.blanco}"
  campo:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.texto}"
    typography: "{typography.body}"
    rounded: "{rounded.campo}"
    padding: "10px 14px"
    height: "46px"
  nota:
    backgroundColor: "{colors.lila-tenue}"
    textColor: "{colors.texto}"
    rounded: "{rounded.tarjeta}"
    padding: "20px 24px"
  nav-enlace:
    textColor: "{colors.marino}"
    padding: "10px 8px"
  nav-enlace-actual:
    textColor: "{colors.magenta}"
---

# Design System: El sistema del Observatorio

> **Alcance.** Este documento describe solo el mundo visual de la rama **/pgie** de `apps/web` (el micrositio de la Política de Gestión de la Información Estadística), cuyo código vive en `apps/web/src/sites/pgie/`. odes-web reúne varios sitios (/repositorio, /pertinencia, /sivu, /odes, /pai, /crm, el catálogo de bloques…) y **cada uno conserva sus propios estilos**; nada de lo que sigue se les aplica. La **cabecera y el pie oficiales de sapiencia.gov.co** (`src/compartido/sapiencia`: barra GOV.CO, menú, buscador, panel de accesibilidad, pie de cuatro columnas) son componentes compartidos entre sitios, con su propio CSS (`sapiencia.css`, prefijo `sap-`) y su propia tipografía (Rubik y Arial): enmarcan este mundo pero **no forman parte de él**, y no se rediseñan desde aquí.

## Overview

**Creative North Star: "El sistema del Observatorio"**

El micrositio habla el idioma gráfico del propio documento de la política: los títulos en píldora con su círculo numerado, los numerales de capítulo enormes y tenues, las cajas marinas de las figuras, el filete magenta bajo cada título y las órbitas del logo del Observatorio. Ese vocabulario, que en el PDF es institucional, aquí se vuelve cálido y conversacional: las secciones se abren con preguntas, cada cifra dice en palabras qué cuenta, y las figuras del documento se redibujan para explicar en vez de reproducirse.

La densidad es de lectura cómoda: una columna de texto de 70 caracteres, bloques separados por mucho aire (64 px entre secciones) y piezas gráficas que salen a lo ancho cuando la figura lo pide. El blanco casi puro del fondo y el azul marino cargan la estructura; magenta, naranja y azul cielo son acentos con un oficio fijo cada uno. Lo que el sistema rechaza, por decisión del usuario: que parezca el PDF pasado a HTML (capítulos y tablas copiados, muro de texto), que parezca publicidad (tono de campaña, animación que no explica) y que parezca trámite estatal (gris, burocrático, plantilla de entidad sin personalidad).

La firma del mundo es la **órbita**: un arco fino azul cielo con nodos huecos de borde marino y un punto naranja que marca «aquí». Cuelga los ocho temas en la portada, dice «dónde estás» en cada página temática, ordena las etapas de los flujos y es el único movimiento del sitio: se traza una vez al entrar.

**Key Characteristics:**
- Títulos en Montserrat 800 con filete magenta corto debajo; lectura en Lato.
- Píldoras marinas con círculo numerado como títulos de sección, igual que en el documento.
- Numerales de tema enormes en gris al 42 %, decorativos.
- Órbitas: arcos azul cielo, nodos huecos, punto naranja para lo actual.
- Cifras grandes siempre acompañadas de qué cuentan y de dónde salen.
- Un solo color de acción (naranja), un solo color de enlace (magenta).
- Superficies planas con borde fino; la sombra solo aparece como respuesta al cursor.

## Colors

Paleta tomada de las figuras y la portada del documento: un azul marino estructural, tres acentos con oficio fijo y neutros fríos sobre un blanco casi puro.

### Primary
- **Azul marino del documento** (#153651): la estructura. Títulos, píldoras de sección, cajas de flujograma, cabeceras de tabla, la banda de cifras, el texto de las tarjetas y los nodos huecos (como borde). Es el color que más pesa en cualquier pantalla.

### Secondary
- **Magenta de filete** (#962591): el filete corto bajo cada título, los enlaces de texto, el tema activo de la barra, los marcadores de lista y el botón de los acordeones. Su versión tenue (#f6ebf5) solo como fondo de etiqueta.

### Tertiary
- **Naranja de acción** (#e97105): la acción principal (descargar la política), el punto naranja de las órbitas y el último paso de cada secuencia. Blanco sobre naranja da 3,1:1, así que el texto sobre naranja va grande y en negrita (19 px, 700). Cuando el naranja tiene que ser texto, se usa **Naranja tostado** (#a64f00).
- **Azul cielo de órbita** (#4ea9df): trazos de órbita, líneas entre pasos, el subrayado del enlace con flecha y el anillo de foco. Nunca como texto sobre blanco; como texto se usa **Azul cielo hondo** (#155f8c). Sí como fondo de caja con texto marino (4,8:1).
- **Azul noche de portada** (#083d5b): solo el cielo de la portada y de las ilustraciones de cada tema, con su retícula de puntos blancos.
- **Lila de tinte** (#c4aed0): selección de texto, borde de tarjeta al pasar el cursor y el rótulo de la banda de cifras.

### Neutral
- **Blanco de página** (#fcfcfc): el fondo de todo el micrositio.
- **Blanco** (#ffffff): superficies de tarjeta, ficha, figura, tabla y barra.
- **Tinta de lectura** (#24282c): texto corrido.
- **Tinta suave** (#4a4f54): frases de tarjeta, texto de ficha y ayudas.
- **Gris de fuente** (#5a5c5e): fuentes de figura y de cifra, migas, rótulos de vecino.
- **Gris de numeral** (#9fa1a2): separadores de migas; al 42 % es el color de los numerales de tema.
- **Gris-azul de texto sobre marino** (#dde5ee): texto secundario dentro de la banda y de las fichas marinas.
- **Borde** (#dfe3e8): el borde de toda superficie. **Borde de control** (#b9bec4): chips sin elegir y cajas de flujograma blancas.
- **Tintes** marino (#e8edf2), cielo (#e6f3fb, borde #cfe7f6), lila (#f4eff7, borde #e3d7ea), naranja (#fdf0e4): fondos de fichas, notas, etiquetas, filas de tabla y estados.

### Named Rules
**The One Action Rule.** El naranja relleno es la acción principal y el «aquí» de las órbitas; nada más se pinta de naranja sólido. Si una pantalla tiene dos botones naranjas, uno sobra.

**The Sky Is A Line Rule.** El azul cielo es trazo, nodo, foco o fondo de caja con texto marino; nunca texto sobre blanco.

**The Two-Tone Text Rule.** Naranja y cielo tienen una versión oscura para cuando son texto (#a64f00, #155f8c). No se escribe con el tono de trazo.

## Typography

**Display Font:** Montserrat (con Lato, Arial)
**Body Font:** Lato (con Segoe UI, Arial)

**Character:** Montserrat 800, la de la portada del documento, da peso y cercanía a títulos, numerales y cifras; Lato, la del cuerpo del documento, lleva la lectura con calma. Las dos se sirven desde el propio sitio (`recursos/fuentes`), sin pedir nada a otros dominios.

### Hierarchy
- **Display** (800, clamp(2.1rem → 3.15rem), 1.1, −0.02em): el título de la portada.
- **Headline** (800, clamp(1.85rem → 2.8rem), 1.12, −0.02em): la pregunta que abre cada tema (h1), con máximo 24ch.
- **Title** (800, clamp(1.45rem → 1.8rem), 1.2): títulos de bloque con filete (h2 de la portada).
- **Píldora** (700, clamp(1.05rem → 1.2rem), 1.25): títulos de sección dentro de los temas; la de nivel 3 baja a 1rem.
- **Numeral** (800, clamp(4.2rem → 7.5rem), 0.85, −0.04em, cifras tabulares): el número del tema en la apertura; en la portada, clamp(3.4rem → 4.6rem).
- **Cifra** (800, clamp(3rem → 4.2rem), 1, −0.04em, cifras tabulares y de caja): las cifras de la banda; fuera de ella, 1.85rem.
- **Bajada** (Lato 400, clamp(1.0625rem → 1.1875rem), 1.65): la respuesta corta bajo cada título, hasta 66ch.
- **Body** (Lato 400, 1.0625rem, 1.7): texto corrido, columna de 70ch.
- **Cita** (Lato itálica 400, clamp(1.15rem → 1.35rem), 1.55, marino): citas textuales del documento, con su sección.
- **Label** (Montserrat 700, 0.75–0.8125rem): rótulos de figura, etiquetas, números de tarjeta, cabeceras de tabla.
- **Fuente** (Lato 400, 0.8125rem, gris): la fuente de cada figura y de cada cifra.

### Named Rules
**The Filete Rule.** Todo título de página o de bloque lleva debajo un filete magenta de 4 px de alto y bordes redondeados (64 px de ancho en h1, 44 px en h2). Las secciones internas no lo llevan: se titulan con píldora.

**The Numbers Speak Rule.** Una cifra nunca va sola: al lado dice en palabras qué cuenta y, si se conoce, de dónde sale y a qué fecha.

**The Balanced Title Rule.** Títulos, píldoras y frases de tarjeta usan `text-wrap: balance`; los títulos en Montserrat llevan espaciado negativo (−0.02em, −0.04em en numerales y cifras grandes).

## Layout

Contenedor centrado de 1328 px de contenido con márgenes fluidos de clamp(20px, 4vw, 56px). Bajo la cabecera oficial va la barra del micrositio (74 px, blanca, borde inferior fino) y luego las migas.

- **Portada:** rejilla de dos columnas (1fr : 1.02fr). A la izquierda título, bajada y acciones; a la derecha el cielo azul noche, recortado con una sola esquina curva de 240 px arriba a la izquierda y desbordado hasta el borde de la ventana, con la estudiante, los arcos de órbita y la tarjeta de pregunta flotando encima. Debajo, «08» y los temas colgados de la órbita (ocho columnas), y cierra la banda marina de cifras.
- **Páginas temáticas:** apertura en tres columnas (numeral + ícono | pregunta, bajada y órbita de ubicación | ilustración de hasta 440 px), separada del cuerpo por un borde. El cuerpo se arma con secciones que abren con píldora, separadas 64 px (52 px la primera); bloques internos a 28 px. El texto se limita a 70ch; figuras y tablas pueden ir a lo ancho. Al final, temas anterior y siguiente en dos columnas, a 72 px.
- **Dupla:** texto (máximo dos párrafos, 62ch) a un lado y su figura al otro (0.92fr : 1.08fr, 48 px entre columnas); variante invertida.
- **Rejillas de fichas:** auto-fill con mínimos de 340, 280 o 220 px y 16 px de separación.

Cambios por ancho: a 1360 px los temas de la barra se recogen en un botón «Temas»; a 1100 px la portada pasa a una columna, la órbita de temas se vuelve vertical (las tarjetas en lista, colgadas de un arco a la izquierda), la banda de cifras va de a dos y la ilustración de la apertura baja; a 960 px la dupla se apila (texto primero); a 720 px la apertura es una columna; a 560 px los botones ocupan el ancho y la banda va de a una. En celular las migas dejan 48 px a la izquierda para el botón fijo de accesibilidad de la cabecera oficial.

## Elevation & Depth

Plano por defecto: las superficies son blancas con borde de 1 px (#dfe3e8) y la profundidad la dan el tono (tintes, bandas marinas, el cielo noche de la portada) y no la sombra. La sombra aparece en tres casos: al pasar el cursor por tarjetas y vecinos, en lo que flota (la tarjeta de pregunta de la portada, el menú desplegado de la barra) y bajo el botón naranja, teñida de naranja.

### Shadow Vocabulary
- **Sombra marina** (`box-shadow: 0 14px 34px -12px rgb(21 54 81 / 0.22), 0 2px 6px rgb(21 54 81 / 0.06)`): hover de tarjetas y vecinos, tarjeta de pregunta, menú desplegado.
- **Halo naranja** (`box-shadow: 0 10px 22px -10px rgb(233 113 5 / 0.65)`; al pasar el cursor `0 16px 28px -12px rgb(233 113 5 / 0.7)`): solo el botón principal.
- **Anillo de lo actual** (`box-shadow: 0 0 0 5px rgb(233 113 5 / 0.18)`): el nodo del tema actual en la órbita de ubicación.

### Named Rules
**The Lift On Touch Rule.** Una superficie solo se eleva como respuesta al cursor: sube 2–4 px, gana la sombra marina y su borde pasa a lila. En reposo, todo es plano.

## Shapes

Tres formas conviven y cada una tiene su oficio. La **píldora** (999 px) es la forma del documento: títulos de sección, botones, etiquetas, chips, rótulos de figura, números de tarjeta. El **círculo** (50 %) es el nodo de órbita: hueco con borde marino de 2 px, relleno naranja cuando es «aquí»; también los números de paso y de ficha. El **rectángulo suave** contiene: 14 px en tarjetas, fichas, notas, tablas y vecinos; 18 px en figuras y en la tarjeta de pregunta; 10 px en campos; 6 px en las cajas de flujograma, que conservan el aire rectangular del documento. Los filetes tienen 4 px de alto con 2 px de radio.

La silueta propia es el **cielo de portada**: un rectángulo azul noche con una sola esquina curva grande (240 px; 160 px en tableta, 90 px en celular) y retícula de puntos. Las órbitas son trazos finos (2 px, sin escalar con el SVG), arcos cuadráticos, nunca círculos completos.

## Components

### Buttons
- **Shape:** píldora (999 px), 54 px de alto mínimo.
- **Primary:** naranja con texto blanco en Montserrat 700 a 1.1875rem (grande por contraste), 12 × 28 px, ícono de descarga de trazo a la izquierda y halo naranja debajo. Es «Descargar la política (PDF)» y su texto oculto dice páginas y peso.
- **Hover / Focus:** sube 2 px y el halo se abre (0.25 s, curva de salida); al presionar vuelve a su sitio. Foco: anillo azul cielo de 3 px a 3 px de distancia.
- **Secondary:** blanco con contorno marino interior de 2 px y texto marino; al pasar el cursor, fondo marino tenue.
- **Enlace con flecha:** Montserrat 700 marino con subrayado azul cielo de 2 px y flecha de trazo; al pasar el cursor se vuelve magenta y la flecha se separa (8 → 12 px).
- **Enlace de texto:** magenta 700 con subrayado de 1.5 px a 4 px del texto; al pasar el cursor, marino.

### Chips
- **Style:** píldora blanca de 40 px con contorno interior #b9bec4 de 1.5 px y texto marino Montserrat 700; el input real queda transparente encima.
- **State:** al pasar el cursor el contorno se vuelve marino; elegido, fondo marino, texto blanco y un punto naranja de 8 px delante. Foco con el anillo azul cielo.

### Cards / Containers
- **Tarjeta de tema:** blanca, 14 px, borde fino, centrada, con el número del tema en una píldora marina montada sobre el borde superior, ícono de tema de 40 px, título Montserrat 700 marino y frase en tinta suave. Cuelga de la órbita por un hilo marino de 1.5 px.
- **Ficha:** blanca, 14 px, borde fino, 20 × 22 px; número en círculo marino con contorno, título Montserrat 700. Variantes marina (texto blanco y #dde5ee), lila tenue y cielo tenue.
- **Figura:** marco blanco de 18 px con el rótulo «Figura N» o «Tabla N» en píldora marina, el título del documento en la misma línea, el contenido redibujado y la fuente en gris al pie. El número es el del documento, para que se pueda buscar allá.
- **Caja de flujograma:** rectángulo de 6 px, marino con texto blanco Lato 700; variantes cielo (texto marino), magenta y blanca con contorno.
- **Nota:** fondo lila tenue con borde lila, 14 px, título magenta.
- **Shadow Strategy:** plano en reposo; ver Elevation & Depth.

### Inputs / Fields
- **Style:** campo blanco de 46 px, borde de 1.5 px gris (#9aa1a8), 10 px de radio, Lato 1rem; etiqueta encima en Montserrat 700 marino. Casillas de 20 px con `accent-color` marino.
- **Focus:** anillo azul cielo de 3 px a 2 px y el borde pasa a marino.

### Navigation
- **Barra del micrositio:** blanca, 74 px, logo del Observatorio (168 px) a la izquierda y los ocho temas a la derecha en Lato 700 marino. Al pasar el cursor el enlace se vuelve magenta; el tema actual es magenta con un subrayado magenta de 3 px que se despliega de izquierda a derecha (0.35 s). Bajo 1360 px los temas se recogen en un botón píldora «Temas» con contorno marino y se abren en una lista vertical con la sombra marina.
- **Migas:** Lato 0.875rem gris con separador «›» en gris de numeral; los enlaces en marino 700 subrayados, magenta al pasar el cursor.
- **Temas vecinos:** dos tarjetas de 14 px con rótulo gris y título Montserrat 700 marino; las flechas ← → en naranja.

### Píldora de sección (signature)
El título de sección del documento («6.1 Declaración de la política»): un círculo blanco de 34 px con borde marino de 2 px y el número en Montserrat tabular, junto a una píldora marina con el texto en blanco. Sin número, el círculo lleva un punto naranja de 8 px. Nivel 3: círculo de 28 px y píldora más compacta.

### Órbita (signature)
- **Órbita de temas (portada):** arco azul cielo de 2 px sobre las ocho tarjetas; cada tema tiene su nodo hueco (14 px, borde marino de 2 px) a la altura del arco en su posición y un hilo marino que baja a la tarjeta. Bajo 1100 px el arco se vuelve vertical y los nodos se corren según su altura.
- **Órbita de ubicación (páginas temáticas):** ocho nodos de 18 px numerados sobre un arco que sube 24 px en el centro; el tema actual es el nodo naranja relleno con su anillo y su número en naranja oscuro. Al pasar el cursor el nodo crece al 120 %.
- **Pasos:** listas de secuencia con círculos numerados de 34 px unidos por una línea azul cielo de 2 px; el último paso es naranja relleno.
- **Movimiento:** el único del sitio. Los arcos se trazan una vez al entrar (`stroke-dashoffset`, 1.4 s; 1.2 s el de ubicación) con la curva de salida cubic-bezier(0.16, 1, 0.3, 1) y los nodos se encienden en orden (0.6 s, 70 ms entre uno y otro). Con `prefers-reduced-motion` todo aparece quieto.

### Banda de cifras (signature)
Banda marina a todo el ancho: un rótulo en lila con filete magenta corto y, a su lado, cifras enormes en blanco (Montserrat 800) con un punto de color arriba a la derecha (marino, magenta, cielo o naranja) y su explicación en #dde5ee; las cifras se separan con un filete blanco al 18 %. Fuera de la banda, la cifra lleva el punto de color delante y la explicación y la fuente a su derecha.

### Ilustración de tema (signature)
Composición propia de 480 × 360 por tema, en el idioma del sistema: el cielo azul noche, órbitas de trazo fino, nodos huecos y puntos naranja, con elementos tomados de una sección o figura concreta del documento. Los colores van en atributos del SVG, así que se ve bien aunque falte el CSS.

## Do's and Don'ts

### Do:
- **Do** abrir cada sección de tema con una píldora numerada, y cada título de página o bloque con el filete magenta (64 px en h1, 44 px en h2).
- **Do** acompañar toda cifra con lo que cuenta y su fuente (`Cifra`, `BandaCifras`); una cifra sin explicación no entra.
- **Do** redibujar las figuras del documento dentro de `Figura`, con el mismo número y la fuente al pie.
- **Do** usar la órbita (arco azul cielo, nodo hueco marino, punto naranja) para todo lo que sea secuencia o ubicación.
- **Do** escribir con las versiones oscuras cuando naranja o cielo son texto (#a64f00, #155f8c), y texto grande y en negrita sobre naranja.
- **Do** dejar el anillo de foco azul cielo de 3 px en todo lo que se puede enfocar.
- **Do** mantener todo bajo `.pgie` con clases `pg-` y, en cada página, un prefijo propio (`pg-cf-`, `pg-co-`…) que solo use la paleta de `pgie.css`.

### Don't:
- **Don't** volcar capítulos o tablas del PDF tal cual en muro de texto; se entra por preguntas y el documento completo queda a un clic.
- **Don't** usar tono ni recursos de campaña: animación que no explica, banners, frases vacías.
- **Don't** caer en la plantilla de entidad: banner institucional con rejilla de tarjetas genéricas, grises sin acento.
- **Don't** usar el azul cielo como texto sobre blanco, ni el gris de numeral (#9fa1a2) para nada que haya que leer.
- **Don't** agregar un segundo color de acción ni un segundo movimiento: el naranja relleno es la acción y el trazado de la órbita es el único movimiento.
- **Don't** darles sombra a las superficies en reposo.
- **Don't** aplicar este sistema a la cabecera y el pie oficiales de Sapiencia ni a los demás sitios de odes-web: tienen sus propios estilos.
