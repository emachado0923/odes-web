---
version: 1
slug: "yectosinnombre-proyectosinnombresitio-tsx-d95d41b0"
primary_target: "apps/web/src/sites/proyectosinnombre/ProyectoSinNombreSitio.tsx"
related_targets: []
---

# Superficie: «Proyecto sin nombre» (/proyectosinnombrejaja)

Alcance: rama `/proyectosinnombrejaja` de apps/web (ingreso, universidad y administración). Modo: Operate. Público: la persona de cada universidad que entrega un Excel una vez por periodo, y quien administra las entregas en el Observatorio. Trabajo: soltar un archivo, saber en segundos si cumple la plantilla y, si no, qué celda corregir y cómo; del otro lado, saber quién falta, revisar y aprobar o devolver. Contenido: no hay plantilla, nombre ni universidades reales todavía; todo lo que se ve es de ejemplo y se dice en pantalla. Fijado por el usuario: la versión estándar con los colores del Observatorio; una entrega por periodo; el administrador sigue entregas, maneja cuentas, aprueba a mano y cambia la plantilla. Lo que la haría fallar: que parezca trámite, que parezca plantilla y que el error confunda.

## Direction contract

THESIS: La pantalla conocida para subir un archivo, sin inventos de navegación, dicha con la voz visual del Observatorio. Cada color tiene un oficio. Rechaza el panel genérico azul de tarjetas blancas y el error que solo dice «archivo inválido».

OWN-WORLD: Menú marino #163854 con el logo blanco del Observatorio sobre un bloque magenta #a94091; página #f4f7fa con superficies blancas de borde fino; magenta para la acción principal; celeste #51ade5 para soltar el archivo; verde #1d7a36, naranja #b23a0e y amarillo #f8db1b para aprobada, por corregir y en revisión, siempre con la palabra escrita. Los tipos de dato llevan ficha de color: texto marino, número celeste, fecha morado #9f339e, lista amarillo. Rubik en todo. La forma propia es la esquina inferior derecha curva y el aro de las fichas de la página principal del Observatorio: en la zona de soltar, en la ficha de cada columna y en el ítem activo del menú, y en nada más.

STORY: La universidad entiende qué debe traer el archivo, lo suelta, ve cada columna cumplir o quedar por corregir con su coordenada de Excel, y envía. La administración ve de una mirada quién entregó y quién falta.

FIRST VIEWPORT: Menú de 256 px a la izquierda. A la derecha, «Entrega del periodo 2026-2» con el cierre y los días que quedan, y «Descargar la plantilla» en la esquina. Debajo, a todo el ancho, la zona celeste de borde discontinuo con el aro, «Suelta aquí tu archivo de Excel» y «Elegir archivo» en magenta. Después, la tira de columnas A a F de la plantilla, que tras la revisión dice «Cumple» o cuántas celdas faltan, y la tabla Celda, Columna, Dice, Qué hacer.

FORM: La versión estándar de la categoría, elegida por el usuario al volver a tirar («la version estandar esta bien pero le falta un poco de los colores de el observatorio»); no es ninguna de la lista propia. seed:991968a1167736d9. Convive con la página principal del Observatorio y con /repositorio/admin; la vara de oficio son los importadores de archivos y paneles de Stripe y Linear.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Decisiones abiertas
- Movimiento: solo responde al estado (el aro crece al arrastrar un archivo encima y gira mientras revisa; las columnas se resuelven de izquierda a derecha), con prefers-reduced-motion respetado.
- En celular el menú pasa a una cabecera magenta con las secciones debajo; las tablas se vuelven listas con su rótulo.
