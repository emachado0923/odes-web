/**
 * Rutas y temas del micrositio de la Política de Gestión de la Información
 * Estadística (rama /pgie). Las páginas, la navegación, la órbita de temas y
 * las tarjetas de la portada salen de TEMAS: un tema nuevo se agrega aquí.
 */

export const RUTA_PGIE = '/pgie'

/** id del <main> de cada página: destino del enlace «Saltar al contenido». */
export const ID_CONTENIDO = 'contenido'

export const NOMBRE_POLITICA = 'Política de Gestión de la Información Estadística'
export const NOMBRE_CORTO = 'Política de información estadística'

/** El documento completo, servido por el propio sitio (apps/web/public/pgie). */
export const URL_DOCUMENTO = '/pgie/politica-gestion-informacion-estadistica.pdf'
export const PAGINAS_DOCUMENTO = 276
export const PESO_DOCUMENTO = '8,5 MB'

/** Abre el documento en una página (los visores de PDF entienden #page=N). */
export function urlDocumentoEnPagina(pagina: number): string {
  return `${URL_DOCUMENTO}#page=${pagina}`
}

export type IdTema =
  | 'cifras'
  | 'politica'
  | 'responsables'
  | 'viaje'
  | 'proteccion'
  | 'consulta'
  | 'ruta'
  | 'documento'

export interface Tema {
  id: IdTema
  /** Número del tema en la órbita (1 a 8). */
  numero: number
  /** Segmento de la URL, bajo /pgie. */
  slug: string
  /** Nombre en la navegación, las migas y la tarjeta. */
  titulo: string
  /** Frase corta de la tarjeta de la portada. */
  frase: string
  /** Pregunta que el tema responde: título de su página. */
  pregunta: string
}

export const TEMAS: readonly Tema[] = [
  {
    id: 'cifras',
    numero: 1,
    slug: 'por-que-cambia-una-cifra',
    titulo: '¿Por qué cambia una cifra?',
    frase: 'Tres cifras distintas que pueden ser correctas.',
    pregunta: '¿Por qué una cifra de Sapiencia puede ser 7.621, 6.174 o 5.529?',
  },
  {
    id: 'politica',
    numero: 2,
    slug: 'la-politica-en-breve',
    titulo: 'La política en breve',
    frase: 'Lo que Sapiencia promete con sus cifras.',
    pregunta: '¿Qué se compromete a hacer Sapiencia con su información?',
  },
  {
    id: 'responsables',
    numero: 3,
    slug: 'quien-responde',
    titulo: 'Quién responde',
    frase: 'Detrás de cada cifra hay un área con nombre propio.',
    pregunta: '¿Quién responde por cada cifra de Sapiencia?',
  },
  {
    id: 'viaje',
    numero: 4,
    slug: 'el-viaje-de-un-dato',
    titulo: 'El viaje de un dato',
    frase: 'Del formulario de inscripción al informe.',
    pregunta: '¿Qué le pasa a un dato desde que se registra hasta que se publica?',
  },
  {
    id: 'proteccion',
    numero: 5,
    slug: 'tus-datos-protegidos',
    titulo: 'Tus datos protegidos',
    frase: 'Qué se guarda de ti y cómo se cuida.',
    pregunta: '¿Cómo protege Sapiencia los datos de las personas?',
  },
  {
    id: 'consulta',
    numero: 6,
    slug: 'pide-usa-y-cita',
    titulo: 'Pide, usa y cita',
    frase: 'Cómo pedir una cifra y citarla bien.',
    pregunta: '¿Cómo puedo pedir, usar y citar la información de Sapiencia?',
  },
  {
    id: 'ruta',
    numero: 7,
    slug: 'ruta-2026-2030',
    titulo: 'Ruta 2026-2030',
    frase: 'Lo que viene, fase por fase.',
    pregunta: '¿Cómo se pone en marcha la política entre 2026 y 2030?',
  },
  {
    id: 'documento',
    numero: 8,
    slug: 'documento-y-formatos',
    titulo: 'Documento y formatos',
    frase: 'La política completa y sus formatos.',
    pregunta: '¿Dónde está la política completa y qué formatos trae?',
  },
]

export function rutaTema(tema: Tema): string {
  return `${RUTA_PGIE}/${tema.slug}`
}

export function temaPorId(id: IdTema): Tema {
  const tema = TEMAS.find((t) => t.id === id)
  if (!tema) throw new Error(`Tema desconocido: ${id}`)
  return tema
}

/** Tema anterior y siguiente en el orden de la órbita (null en los extremos). */
export function vecinos(id: IdTema): { anterior: Tema | null; siguiente: Tema | null } {
  const i = TEMAS.findIndex((t) => t.id === id)
  return { anterior: TEMAS[i - 1] ?? null, siguiente: TEMAS[i + 1] ?? null }
}
