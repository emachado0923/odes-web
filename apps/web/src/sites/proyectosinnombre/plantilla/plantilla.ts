/**
 * La plantilla: qué columnas debe traer el Excel y con qué reglas. De esta
 * única definición salen el archivo que se descarga (crearPlantilla.ts), la
 * revisión de lo que se sube (revisar.ts) y lo que se lee en pantalla, así que
 * no pueden contradecirse.
 */
import type { FechaSimple } from '../excel/fechas'

export const FORMATOS_FECHA = ['DD/MM/AAAA', 'DD-MM-AAAA', 'AAAA-MM-DD'] as const
export type FormatoFecha = (typeof FORMATOS_FECHA)[number]

interface Comun {
  /** Identidad estable de la columna mientras se edita. */
  id: string
  nombre: string
  obligatoria: boolean
}

export interface ColumnaTexto extends Comun {
  tipo: 'texto'
  /** Ningún valor puede repetirse en la columna (códigos). */
  sinRepetir: boolean
}

export interface ColumnaNumero extends Comun {
  tipo: 'numero'
  soloEnteros: boolean
  minimo: number | null
  maximo: number | null
}

export interface ColumnaFecha extends Comun {
  tipo: 'fecha'
  formato: FormatoFecha
}

export interface ColumnaLista extends Comun {
  tipo: 'lista'
  opciones: string[]
}

export type Columna = ColumnaTexto | ColumnaNumero | ColumnaFecha | ColumnaLista
export type TipoColumna = Columna['tipo']

export interface Plantilla {
  version: number
  /** Cuándo se publicó esta versión (ISO). */
  publicada: string
  columnas: Columna[]
}

/** Hoja donde van los datos. */
export const HOJA_DATOS = 'Datos'

export const NOMBRES_TIPO: Readonly<Record<TipoColumna, string>> = {
  texto: 'Texto',
  numero: 'Número',
  fecha: 'Fecha',
  lista: 'Lista',
}

const numeroEs = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 6, useGrouping: false })

/** Número como lo escribe Excel en español: sin separador de miles y con coma decimal. */
export function escribirNumero(numero: number): string {
  return numeroEs.format(numero)
}

export function escribirFecha({ anio, mes, dia }: FechaSimple, formato: FormatoFecha = 'DD/MM/AAAA'): string {
  const a = String(anio).padStart(4, '0')
  const m = String(mes).padStart(2, '0')
  const d = String(dia).padStart(2, '0')
  if (formato === 'AAAA-MM-DD') return `${a}-${m}-${d}`
  return formato === 'DD-MM-AAAA' ? `${d}-${m}-${a}` : `${d}/${m}/${a}`
}

/** Fecha de los ejemplos: el día y el mes no se pueden confundir. */
export const FECHA_EJEMPLO: FechaSimple = { anio: 2026, mes: 11, dia: 25 }

/** «a, b o c». */
export function enumerar(partes: readonly string[], union = 'o'): string {
  if (partes.length < 2) return partes[0] ?? ''
  return `${partes.slice(0, -1).join(', ')} ${union} ${partes[partes.length - 1]}`
}

/** Qué va en la columna, en una línea: «Número entero, mínimo 0». */
export function reglaDe(columna: Columna): string {
  switch (columna.tipo) {
    case 'texto':
      return columna.sinRepetir ? 'Texto, sin repetir' : 'Texto'
    case 'numero': {
      const base = columna.soloEnteros ? 'Número entero' : 'Número'
      const { minimo, maximo } = columna
      if (minimo !== null && maximo !== null) return `${base}, de ${escribirNumero(minimo)} a ${escribirNumero(maximo)}`
      if (minimo !== null) return `${base}, mínimo ${escribirNumero(minimo)}`
      return maximo === null ? base : `${base}, máximo ${escribirNumero(maximo)}`
    }
    case 'fecha':
      return `Fecha ${columna.formato}`
    case 'lista':
      return `Una de: ${columna.opciones.join(', ')}`
  }
}

/** La regla en pocas palabras, para la tira de columnas. */
export function reglaCorta(columna: Columna): string {
  const base = {
    texto: 'Texto',
    numero: columna.tipo === 'numero' && columna.soloEnteros ? 'Número entero' : 'Número',
    fecha: columna.tipo === 'fecha' ? columna.formato : '',
    lista: 'Opción de la lista',
  }[columna.tipo]
  return columna.obligatoria ? base : `${base}, opcional`
}

/** Un valor válido de muestra; null en las columnas de texto libre. */
export function ejemploDe(columna: Columna): string | null {
  switch (columna.tipo) {
    case 'texto':
      return null
    case 'numero':
      return escribirNumero(Math.min(Math.max(columna.soloEnteros ? 120 : 12.5, columna.minimo ?? -Infinity), columna.maximo ?? Infinity))
    case 'fecha':
      return escribirFecha(FECHA_EJEMPLO, columna.formato)
    case 'lista':
      return columna.opciones[0] ?? null
  }
}

/** Quita lo que no se ve: espacios de los extremos, dobles y de no separación, y marcas invisibles. */
export function limpiar(texto: string): string {
  return texto
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .normalize('NFC')
}

/** Para reconocer un texto escrito con otras mayúsculas o sin tildes. */
export function plegar(texto: string): string {
  return limpiar(texto)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/** La misma columna con otro tipo de dato y sin las reglas del anterior. */
export function conTipo({ id, nombre, obligatoria }: Columna, tipo: TipoColumna): Columna {
  const comun = { id, nombre, obligatoria }
  switch (tipo) {
    case 'texto':
      return { ...comun, tipo, sinRepetir: false }
    case 'numero':
      return { ...comun, tipo, soloEnteros: false, minimo: null, maximo: null }
    case 'fecha':
      return { ...comun, tipo, formato: 'DD/MM/AAAA' }
    case 'lista':
      return { ...comun, tipo, opciones: [] }
  }
}

export const LIMITES = { columnas: 40, nombre: 60, opciones: 100, opcion: 80 } as const

export interface ProblemaPlantilla {
  /** Columna con el problema; null si es de toda la plantilla. */
  columnaId: string | null
  mensaje: string
}

/** Lo que impide publicar una plantilla editada. */
export function problemasDePlantilla(columnas: readonly Columna[]): ProblemaPlantilla[] {
  const problemas: ProblemaPlantilla[] = []
  if (columnas.length === 0) problemas.push({ columnaId: null, mensaje: 'Agrega al menos una columna.' })
  if (columnas.length > LIMITES.columnas) {
    problemas.push({ columnaId: null, mensaje: `La plantilla admite hasta ${LIMITES.columnas} columnas.` })
  }
  if (columnas.length > 0 && columnas.every((c) => !c.obligatoria)) {
    problemas.push({ columnaId: null, mensaje: 'Marca al menos una columna como obligatoria.' })
  }
  const vistos = new Set<string>()
  for (const columna of columnas) {
    const agregar = (mensaje: string) => problemas.push({ columnaId: columna.id, mensaje })
    const nombre = plegar(columna.nombre)
    if (!nombre) agregar('Escribe el título de la columna.')
    else if (vistos.has(nombre)) agregar(`Ya hay otra columna con el título «${limpiar(columna.nombre)}».`)
    if (limpiar(columna.nombre).length > LIMITES.nombre) agregar(`El título admite hasta ${LIMITES.nombre} caracteres.`)
    vistos.add(nombre)
    if (columna.tipo === 'lista') {
      const opciones = columna.opciones.map(plegar).filter(Boolean)
      if (opciones.length === 0) agregar('Escribe las opciones de la lista, una por línea.')
      else if (new Set(opciones).size < opciones.length) agregar('Hay opciones repetidas en la lista.')
      if (opciones.length > LIMITES.opciones) agregar(`La lista admite hasta ${LIMITES.opciones} opciones.`)
      if (columna.opciones.some((o) => limpiar(o).length > LIMITES.opcion)) {
        agregar(`Cada opción admite hasta ${LIMITES.opcion} caracteres.`)
      }
    }
    if (columna.tipo === 'numero' && columna.minimo !== null && columna.maximo !== null && columna.minimo > columna.maximo) {
      agregar('El mínimo no puede ser mayor que el máximo.')
    }
  }
  return problemas
}

/** Deja la plantilla lista para publicar: nombres y opciones sin espacios sobrantes ni líneas vacías. */
export function normalizarColumnas(columnas: readonly Columna[]): Columna[] {
  return columnas.map((columna) =>
    columna.tipo === 'lista'
      ? { ...columna, nombre: limpiar(columna.nombre), opciones: columna.opciones.map(limpiar).filter(Boolean) }
      : { ...columna, nombre: limpiar(columna.nombre) },
  )
}
