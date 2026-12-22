/** Por qué no se pudo abrir el archivo y qué hacer, según lo que de verdad es. */
import type { CodigoErrorLibro } from '../excel/leerLibro'

export interface Motivo {
  titulo: string
  arreglo: string
}

/** Tope del archivo que se sube. */
export const MAX_MB = 10
export const MAX_BYTES = MAX_MB * 1024 * 1024

const GUARDAR_COMO = 'Ábrelo en Excel, elige Archivo > Guardar como, escoge «Libro de Excel (.xlsx)» y sube aquí el archivo nuevo.'

const POR_CODIGO: Readonly<Record<CodigoErrorLibro, Motivo>> = {
  vacio: {
    titulo: 'El archivo está vacío',
    arreglo: 'Pesa 0 bytes: no alcanzó a guardarse. Guárdalo otra vez en Excel y súbelo de nuevo.',
  },
  'excel-antiguo': { titulo: 'Es un Excel del formato antiguo (.xls)', arreglo: GUARDAR_COMO },
  'con-contrasena': {
    titulo: 'El archivo tiene contraseña',
    arreglo: 'En Excel, ve a Archivo > Información > Proteger libro > Cifrar con contraseña, borra la contraseña, guarda y súbelo de nuevo.',
  },
  binario: { titulo: 'Es un libro binario (.xlsb)', arreglo: GUARDAR_COMO },
  opendocument: { titulo: 'Es una hoja de LibreOffice (.ods)', arreglo: 'Ábrela, elige Guardar como, escoge «Excel 2007-365 (.xlsx)» y sube aquí el archivo nuevo.' },
  'no-es-excel': {
    titulo: 'No es un archivo de Excel',
    arreglo: 'Descarga la plantilla, llénala en Excel y sube aquí ese archivo (.xlsx).',
  },
  danado: {
    titulo: 'El archivo está dañado y no se puede leer',
    arreglo: 'Ábrelo en Excel, guárdalo con otro nombre y sube aquí la copia.',
  },
  'demasiado-grande': {
    titulo: 'El archivo tiene demasiados datos',
    arreglo: 'Revisa que la hoja no tenga miles de filas en blanco con formato: selecciónalas, elimínalas y guarda.',
  },
}

/** Formatos que se reconocen por la extensión, antes de abrirlos. */
const POR_EXTENSION: Readonly<Record<string, Motivo>> = {
  csv: { titulo: 'Es un archivo CSV', arreglo: GUARDAR_COMO },
  xlsm: {
    titulo: 'El archivo tiene macros (.xlsm)',
    arreglo: 'Guárdalo sin macros: en Excel, Archivo > Guardar como > «Libro de Excel (.xlsx)». Sube aquí el archivo nuevo.',
  },
  numbers: {
    titulo: 'Es una hoja de Numbers',
    arreglo: 'En Numbers, elige Archivo > Exportar a > Excel y sube aquí el archivo que se crea.',
  },
  pdf: { titulo: 'Es un PDF', arreglo: 'Sube el archivo de Excel (.xlsx) con el que hiciste el PDF.' },
}

export function extensionDe(nombre: string): string {
  const punto = nombre.lastIndexOf('.')
  return punto > 0 ? nombre.slice(punto + 1).toLowerCase() : ''
}

/** Lo que se sabe sin abrir el archivo; null si hay que abrirlo. */
export function motivoPorNombreYPeso(archivo: { name: string; size: number }): Motivo | null {
  const conocido = POR_EXTENSION[extensionDe(archivo.name)]
  if (conocido) return conocido
  if (archivo.size > MAX_BYTES) {
    const peso = (archivo.size / 1024 / 1024).toLocaleString('es-CO', { maximumFractionDigits: 1 })
    return {
      titulo: `El archivo pesa ${peso} MB y el máximo es ${MAX_MB} MB`,
      arreglo: 'Quita imágenes, hojas o filas que no hagan parte de la plantilla y guárdalo otra vez.',
    }
  }
  return null
}

export function motivoPorCodigo(codigo: CodigoErrorLibro): Motivo {
  return POR_CODIGO[codigo]
}

/** El navegador no pudo leerlo del disco: se movió, se borró o cambió después de elegirlo. */
export const NO_SE_PUDO_LEER: Motivo = {
  titulo: 'No pudimos leer el archivo',
  arreglo: 'Quizá cambió o se movió después de elegirlo. Guárdalo, ciérralo en Excel y súbelo otra vez.',
}
