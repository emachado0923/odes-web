# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Ciudadanía y usuarios externos** de la información de Sapiencia (Agencia de Educación Postsecundaria de Medellín): el Concejo de Medellín, los organismos de control, las instituciones de educación superior, investigadores, periodistas y la ciudadanía en general. Llegan desde sapiencia.gov.co, desde el Observatorio o desde un enlace, casi siempre buscando entender una cifra o las reglas con que la entidad la produce.
- El público interno (dirección, enlaces de información, TI, Jurídica, Planeación, Control Interno) usa los mismos sitios, pero en el micrositio de la política el público principal confirmado es el externo.

## Product Purpose

odes-web reúne los sitios del Observatorio de Sapiencia (OdeS): la página principal del Observatorio, SIVU con sus tableros, el asistente ODES, el repositorio de productos, el PAI, la medida de pertinencia, el CRM de Planeación y el catálogo de bloques para WordPress. Su razón de ser es que la información sobre la educación postsecundaria en Medellín y sobre la población que atiende Sapiencia sea consultable, comprensible y confiable.

El micrositio de la **Política de Gestión de la Información Estadística (PGIE)** divulga y orienta: explica de forma clara e interactiva con qué reglas Sapiencia planea, produce, documenta, protege y difunde sus cifras, y pone a disposición el documento completo y sus formatos para descargar. Éxito = una persona externa entiende en pocos minutos por qué una cifra de Sapiencia es confiable, cómo se produce, qué puede pedir y cómo citarla.

## Positioning

La política hace una promesa que ningún otro sitio puede copiar: toda cifra que Sapiencia publique o reporte se puede rastrear hasta su fuente, su método y su responsable. El ejemplo del propio documento la vuelve tangible: la formación en inglés de 2025 aparece como 7.621 beneficiarios (plan indicativo), 6.174 personas formadas (nota oficial de enero de 2026) y 5.529 certificados (balance de gestión); las tres pueden ser correctas porque miden poblaciones, cortes y etapas distintas, y la política exige que cada cifra diga su indicador, su fecha de corte y su unidad de conteo (sección 13.16).

## Operating Context

- Los sitios viven en Cloud Run (servicio odes-web), dominio odes-web.sapiencia.gov.co; el repositorio es público. Varios contenidos se integran además en sapiencia.gov.co (WordPress) mediante bloques o enlaces.
- Las páginas públicas de la entidad llevan la cabecera y el pie oficiales de sapiencia.gov.co (barra GOV.CO, menú, buscador, panel de accesibilidad e idioma; pie de cuatro columnas), recreados en `apps/web/src/compartido/sapiencia`.
- Stack existente: NestJS (apps/server) + React 19 / Vite / React Router 8 (apps/web); cada sitio es una rama con carga diferida y su propio 404; sin dependencias nuevas en el despliegue sin pedirlas a infraestructura.

## Capabilities and Constraints

- Micrositio PGIE: ruta `/pgie`, portada más páginas por tema (cada una enlazable), sin sesión, solo lectura, contenido estático tomado del documento.
- El documento de la política se trata como la versión oficial: no se menciona en ningún lugar que sea borrador, ni sus pendientes internos («por validar», «número de la resolución», notas a los redactores). El PDF se ofrece para descargar en el mismo micrositio.
- Terminología fija del documento: Política de Gestión de la Información Estadística, OdeS (Observatorio de Sapiencia), dependencia líder, Mesa Técnica de Información Estadística, Comité Institucional de Gestión y Desempeño, enlaces de información, registros administrativos, operaciones estadísticas, MIPG, NTC PE 1000:2020, Ley 2335 de 2023, DANE, Sistema Estadístico Nacional.
- Lenguaje claro y accesibilidad son compromisos de la propia política (capítulo 13.10).

## Brand Commitments

- Sapiencia — Agencia de Educación Postsecundaria de Medellín, entidad del Distrito de Medellín; Observatorio de Sapiencia (OdeS).
- Cabecera y pie oficiales de sapiencia.gov.co con sus logos (Sapiencia + Alcaldía, GOV.CO), tal como ya se usan en /repositorio y /pertinencia.

## Evidence on Hand

- `/Users/kobar/Downloads/PGIE.pdf`: «Política de Gestión de la Información Estadística», Observatorio de Educación (OdeS), Sapiencia, 276 páginas, 17 capítulos, 74 tablas, 27 figuras y 20 anexos. Resúmenes por capítulo en `.claude/notas/pgie/` (local, no versionado).
- No existen todavía: puntajes de la Medición del Desempeño Institucional, resultados del diagnóstico de 2027, avance real de los indicadores de la política. No se inventan.

## Product Principles

1. Toda cifra lleva su fuente, su fecha de corte y su definición; el sitio practica lo que la política exige.
2. Claridad antes que exhaustividad: el visitante externo entra por preguntas, no por capítulos; el documento completo queda a un clic.
3. Fidelidad al documento: el contenido sale del texto de la política, sin claims nuevos.
4. Accesible y en lenguaje claro para cualquier ciudadano.

## Accessibility & Inclusion

Público general, incluidas personas con discapacidad: panel de accesibilidad de la cabecera oficial (tamaño de texto, contraste, subrayado, letra), navegación por teclado, contraste suficiente y textos alternativos en las figuras redibujadas.

## Anti-references

Para el micrositio de la PGIE, el usuario descartó explícitamente tres sensaciones: que parezca el PDF pasado a HTML (capítulos y tablas copiados tal cual, muro de texto), que parezca publicidad (tono de campaña, frases vacías, animación que no explica) y que parezca trámite estatal (gris, burocrático, plantilla de entidad pública sin personalidad).
