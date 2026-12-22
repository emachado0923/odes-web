/**
 * Un número que quedó escrito como texto («$ 1.240,50», «120 estudiantes»),
 * leído como lo leería una persona. El punto, la coma y el espacio separan miles
 * o decimales según quién escriba, así que solo se propone una cifra cuando no
 * hay otra forma de leerla: una corrección que cambia el dato es peor que
 * ninguna.
 */
import { plegar } from './plantilla'

export type CifraEscrita =
  /** `cifra` va como se escribe en Excel en español; `exacta` si el texto ya venía así. */
  | { cifra: string; numero: number; exacta: boolean }
  /** Dos lecturas posibles: «1.240» es 1240 o 1,24, y «15 %», 15 o 0,15. */
  | { dudosa: readonly [string, string] }

/** Un solo número en todo el texto, con lo que tiene antes y después. */
const UN_NUMERO = /^(\D*)(\d+(?:[.,\s]\d+)*)(\D*)$/

/** Con estas palabras la cifra sola diría otra cosa: «120 millones», «menos de 5», «5 de noviembre». */
const PALABRAS = [
  'mil|miles|cientos|docenas?|millon|millones|billon|billones|k|mm?',
  'mas|menos|mayor|menor|hasta|desde|entre',
  'ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|mayo?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sept?(?:iembre)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?',
].join('|')
const CAMBIA_EL_VALOR = new RegExp(`[<>≤≥~≈±]|(?<![a-z])(?:${PALABRAS})(?![a-z])`)

const PORCENTAJE = /%|por ?ciento/

const LARGO_MAXIMO = 40

/** El signo de lo que va antes del número: null si no se sabe si es un menos o un guion. */
function signoDe(antes: string): '' | '-' | null {
  if (/^[\s$€£]*[-−–][\s$€£]*$/.test(antes)) return '-'
  // Un guion suelto o una letra pegada («C-012», «P12») son parte de un código.
  return /[-−–]|\p{L}$/u.test(antes) ? null : ''
}

/** Las partes entera y decimal, o las dos lecturas posibles. */
function separar(numero: string): { entera: string; decimal: string } | 'dudosa' | null {
  const separadores: string[] = numero.match(/[.,\s]/g) ?? []
  const grupos = numero.split(/[.,\s]/)
  const ultimo = separadores.at(-1)
  if (ultimo === undefined) return { entera: numero, decimal: '' }

  const sonMiles = (partes: readonly string[]) => /^[1-9]\d{0,2}$/.test(partes[0]) && partes.slice(1).every((g) => g.length === 3)
  const cola = grupos[grupos.length - 1]
  const distintos = new Set(separadores).size
  if (distintos === 2) {
    // «1.240,5» o «1,240.5»: el último separa los decimales y el otro, los miles.
    const miles = grupos.slice(0, -1)
    const unico = separadores.indexOf(ultimo) === separadores.length - 1
    return ultimo !== ' ' && unico && sonMiles(miles) ? { entera: miles.join(''), decimal: cola } : null
  }
  if (distintos > 2) return null
  if (sonMiles(grupos)) return separadores.length === 1 && ultimo !== ' ' ? 'dudosa' : { entera: grupos.join(''), decimal: '' }
  return separadores.length === 1 && ultimo !== ' ' ? { entera: grupos[0], decimal: cola } : null
}

/** Lo que dice un texto si es un solo número. En una columna de enteros, «1.240» solo puede ser 1240. */
export function leerCifra(texto: string, soloEnteros: boolean): CifraEscrita | null {
  const partes = UN_NUMERO.exec(texto)
  const plegado = plegar(texto)
  if (!partes || texto.length > LARGO_MAXIMO || CAMBIA_EL_VALOR.test(plegado)) return null
  const [, antes, numero, despues] = partes
  // En contabilidad, «(1.240)» y «1.240-» son negativos; quien no la use lo leería distinto.
  if (/^\s?[-−–]\s*$/.test(despues) || (antes.endsWith('(') && despues.startsWith(')'))) return null
  const signo = signoDe(antes)
  const leido = separar(numero)
  if (signo === null || leido === null) return null

  const escribir = (entera: string, decimal: string) => {
    const sinCeros = decimal.replace(/0+$/, '')
    return `${signo}${entera.replace(/^0+(?=\d)/, '')}${sinCeros ? `,${sinCeros}` : ''}`
  }
  const esPorcentaje = PORCENTAJE.test(plegado)
  if (leido === 'dudosa') {
    if (esPorcentaje) return null
    const [entera, cola] = numero.split(/[.,]/)
    const miles = escribir(entera + cola, '')
    if (!soloEnteros) return { dudosa: [miles, escribir(entera, cola)] }
    return { cifra: miles, numero: Number(miles), exacta: false }
  }
  const cifra = escribir(leido.entera, leido.decimal)
  const valor = Number(cifra.replace(',', '.'))
  if (esPorcentaje && valor !== 0) {
    // Para Excel 15 % es 0,15. En una columna de enteros no se espera ninguno de los dos.
    if (soloEnteros) return null
    const cifras = leido.entera.padStart(3, '0')
    return { dudosa: [cifra, escribir(cifras.slice(0, -2), cifras.slice(-2) + leido.decimal)] }
  }
  const exacta = /^-?\d+(?:,\d+)?$/.test(texto)
  return { cifra: exacta ? texto : cifra, numero: valor, exacta }
}
