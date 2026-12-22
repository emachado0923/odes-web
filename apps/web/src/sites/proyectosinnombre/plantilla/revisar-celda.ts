/**
 * Revisión de una celda contra la regla de su columna. Cada error dice qué
 * pasa y cómo se arregla y, cuando el dato se entiende, el valor ya corregido:
 * «Escríbela como 05/11/2026» en vez de «formato inválido».
 */
import { diasDelMes, existeFecha, fechaDeSerie, serieDeFecha, type FechaSimple } from '../excel/fechas'
import type { Celda } from '../excel/leerLibro'
import { leerCifra } from './leer-cifra'
import {
  enumerar,
  escribirFecha,
  escribirNumero,
  FECHA_EJEMPLO,
  limpiar,
  plegar,
  type Columna,
  type ColumnaFecha,
  type ColumnaLista,
  type ColumnaNumero,
  type FormatoFecha,
} from './plantilla'

export type CodigoHallazgo =
  | 'vacia'
  | 'combinada'
  | 'formula-error'
  | 'formula-sin-calcular'
  | 'repetido'
  | 'numero-como-texto'
  | 'numero-con-simbolos'
  | 'numero-dudoso'
  | 'numero-con-porcentaje'
  | 'no-es-numero'
  | 'con-decimales'
  | 'fuera-de-rango'
  | 'fecha-otra-forma'
  | 'fecha-no-existe'
  | 'fecha-incompleta'
  | 'fecha-sin-formato'
  | 'no-es-fecha'
  | 'opcion-parecida'
  | 'opcion-desconocida'

export interface ErrorCelda {
  codigo: CodigoHallazgo
  /** Qué pasa y cómo se arregla. */
  arreglo: string
}

const ERRORES_ES: Readonly<Record<string, string>> = {
  '#N/A': '#N/D',
  '#DIV/0!': '#¡DIV/0!',
  '#VALUE!': '#¡VALOR!',
  '#REF!': '#¡REF!',
  '#NAME?': '#¿NOMBRE?',
  '#NUM!': '#¡NUM!',
  '#NULL!': '#¡NULO!',
}

/** El contenido de la celda como se ve en Excel en español. */
export function textoDeCelda(celda: Celda | undefined): string {
  switch (celda?.tipo) {
    case undefined:
      return ''
    case 'texto':
      return limpiar(celda.texto)
    case 'numero':
      return celda.porcentaje ? `${escribirNumero(celda.numero * 100)}%` : escribirNumero(celda.numero)
    case 'fecha':
      return escribirFecha(celda.fecha)
    case 'hora':
      return 'Una hora'
    case 'logico':
      return celda.valor ? 'VERDADERO' : 'FALSO'
    case 'error':
      return ERRORES_ES[celda.codigo] ?? celda.codigo
    case 'sin-calcular':
      return 'Fórmula sin resultado'
  }
}

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const

/** Abreviaturas de los meses, también las que cambian en inglés. */
const ABREVIATURAS: Readonly<Record<string, number>> = {
  ...Object.fromEntries(MESES.map((mes, i) => [mes.slice(0, 3), i + 1])),
  set: 9,
  jan: 1,
  apr: 4,
  aug: 8,
  dec: 12,
}

/** En una columna opcional, quien no tiene el dato puede dejarla vacía. */
function siNoLoTienes(columna: Columna): string {
  return columna.obligatoria ? '' : ' Si no tienes el dato, deja la celda vacía.'
}

export function errorVacia(columna: Columna): ErrorCelda {
  const falta = {
    texto: 'Escribe el dato que falta.',
    numero: 'Escribe el número que falta.',
    fecha: `Escribe la fecha que falta, como ${columna.tipo === 'fecha' ? escribirFecha(FECHA_EJEMPLO, columna.formato) : ''}.`,
    lista: 'Elige una opción de la lista.',
  }
  return { codigo: 'vacia', arreglo: falta[columna.tipo] }
}

/** Lo que la columna le exige a un número, venga como número o escrito como texto. */
function revisarValor(numero: number, columna: ColumnaNumero): ErrorCelda | null {
  if (columna.soloEnteros && !Number.isInteger(numero)) {
    return { codigo: 'con-decimales', arreglo: 'Aquí van números enteros. Escríbelo sin decimales.' }
  }
  if (columna.minimo !== null && numero < columna.minimo) {
    return { codigo: 'fuera-de-rango', arreglo: `El mínimo es ${escribirNumero(columna.minimo)}. Revisa el número.` }
  }
  if (columna.maximo !== null && numero > columna.maximo) {
    return { codigo: 'fuera-de-rango', arreglo: `El máximo es ${escribirNumero(columna.maximo)}. Revisa el número.` }
  }
  return null
}

function revisarNumero(celda: Celda, columna: ColumnaNumero): ErrorCelda | null {
  if (celda.tipo === 'numero') {
    // Con ese formato, escribir 15 vuelve a dar 15%: primero se cambia el formato.
    if (celda.porcentaje && celda.numero !== 0 && columna.soloEnteros) {
      return {
        codigo: 'numero-con-porcentaje',
        arreglo: 'Tiene formato de porcentaje. Dale formato de número a la celda y escribe la cifra otra vez.',
      }
    }
    return revisarValor(celda.numero, columna)
  }
  if (celda.tipo === 'fecha') {
    const numero = escribirNumero(serieDeFecha(celda.fecha))
    return {
      codigo: 'no-es-numero',
      arreglo: `Excel lo muestra como fecha. Si querías escribir ${numero}, dale formato de número a la celda.`,
    }
  }
  const texto = celda.tipo === 'texto' ? limpiar(celda.texto) : ''
  const escrita = leerCifra(texto, columna.soloEnteros)
  if (!escrita && texto.includes('%')) {
    return { codigo: 'numero-con-porcentaje', arreglo: `Aquí va un número${columna.soloEnteros ? ' entero' : ''}, sin el signo %.` }
  }
  if (!escrita) return { codigo: 'no-es-numero', arreglo: `Aquí va un número, en cifras.${siNoLoTienes(columna)}` }
  if ('dudosa' in escrita) {
    const [una, otra] = escrita.dudosa
    return { codigo: 'numero-dudoso', arreglo: `Puede ser ${una} o ${otra}. Escribe solo la cifra, con coma si lleva decimales.` }
  }
  const { cifra, numero, exacta } = escrita
  // Si la cifra tampoco cumpliría, se dice de una vez: así no se corrige dos veces la misma celda.
  const problema = revisarValor(numero, columna)
  if (problema) return problema
  if (exacta) {
    return { codigo: 'numero-como-texto', arreglo: `Está guardado como texto. Dale formato de número a la celda y escribe ${cifra} otra vez.` }
  }
  return {
    codigo: 'numero-con-simbolos',
    arreglo: `Escribe solo la cifra: ${cifra}${cifra.includes(',') ? '. Los decimales van con coma.' : ', sin puntos, letras ni símbolos.'}`,
  }
}

const EXACTA: Readonly<Record<FormatoFecha, RegExp>> = {
  'DD/MM/AAAA': /^(\d{2})\/(\d{2})\/(\d{4})$/,
  'DD-MM-AAAA': /^(\d{2})-(\d{2})-(\d{4})$/,
  'AAAA-MM-DD': /^(\d{4})-(\d{2})-(\d{2})$/,
}

/** El siglo de un año de dos cifras, como lo lee Windows: de 1950 a 2049. */
const conSiglo = (dosCifras: number) => dosCifras + (dosCifras < 50 ? 2000 : 1900)

/** Una fecha escrita con números en cualquier orden y separador. */
function diagnosticar(anio: number, mes: number, dia: number, formato: FormatoFecha): ErrorCelda {
  if (mes > 12) {
    if (dia <= 12 && existeFecha({ anio, mes: dia, dia: mes })) {
      const alReves = escribirFecha({ anio, mes: dia, dia: mes }, formato)
      return {
        codigo: 'fecha-no-existe',
        arreglo: `El mes ${mes} no existe. Si es el ${mes} de ${MESES[dia - 1]}, escribe ${alReves}.`,
      }
    }
    return { codigo: 'fecha-no-existe', arreglo: `El mes ${mes} no existe. Revisa la fecha.` }
  }
  if (mes < 1 || dia < 1) return { codigo: 'fecha-no-existe', arreglo: 'El día y el mes empiezan en 01. Revisa la fecha.' }
  const ultimo = diasDelMes(anio, mes)
  if (dia > ultimo) {
    const nombre = MESES[mes - 1]
    const cual = mes === 2 ? `${nombre} de ${anio}` : nombre
    return { codigo: 'fecha-no-existe', arreglo: `Ese día no existe: ${cual} tiene ${ultimo} días. Revisa la fecha.` }
  }
  return { codigo: 'fecha-otra-forma', arreglo: `Escríbela como ${escribirFecha({ anio, mes, dia }, formato)}.` }
}

function revisarFechaEscrita(original: string, columna: ColumnaFecha): ErrorCelda | null {
  const { formato } = columna
  const texto = limpiar(original)
  const ejemplo = escribirFecha(FECHA_EJEMPLO, formato)
  const exacta = EXACTA[formato].exec(texto)
  if (exacta) {
    const [a, b, c] = exacta.slice(1).map(Number)
    const fecha: FechaSimple = formato === 'AAAA-MM-DD' ? { anio: a, mes: b, dia: c } : { anio: c, mes: b, dia: a }
    return existeFecha(fecha) ? null : diagnosticar(fecha.anio, fecha.mes, fecha.dia, formato)
  }
  const numeros = /^(\d{1,4})\s?[/.\-\s]\s?(\d{1,2})\s?[/.\-\s]\s?(\d{1,4})(?:[T\s]+\d{1,2}:\d{2}.*)?$/.exec(texto)
  if (numeros) {
    const [, primero, medio, ultimo] = numeros
    const [anio, dia] = primero.length === 4 ? [primero, ultimo] : [ultimo, primero]
    if (dia.length <= 2 && anio.length === 4) return diagnosticar(Number(anio), Number(medio), Number(dia), formato)
    if (dia.length <= 2 && anio.length === 2) {
      const fecha: FechaSimple = { anio: conSiglo(Number(anio)), mes: Number(medio), dia: Number(dia) }
      return existeFecha(fecha)
        ? { codigo: 'fecha-otra-forma', arreglo: `Escribe el año con cuatro cifras: ${escribirFecha(fecha, formato)}.` }
        : diagnosticar(fecha.anio, fecha.mes, fecha.dia, formato)
    }
  }
  const conMes = /^(?:\p{L}+,?\s)?(\d{1,2})?[\s\-/.]*(?:de\s)?(\p{L}{3,10})\.?[\s\-/.]*(?:del?\s)?(\d{4}|\d{2})?$/u.exec(plegar(texto))
  const mes = conMes ? ABREVIATURAS[conMes[2].slice(0, 3)] : undefined
  if (conMes && mes) {
    const [, dia, , anio] = conMes
    if (dia && anio) return diagnosticar(anio.length === 2 ? conSiglo(Number(anio)) : Number(anio), mes, Number(dia), formato)
    if (dia) {
      const sinAnio = formato.replace('DD', dia.padStart(2, '0')).replace('MM', String(mes).padStart(2, '0'))
      return { codigo: 'fecha-incompleta', arreglo: `Falta el año. Escríbela completa: ${sinAnio}.` }
    }
    // «Nov-26» puede ser el 26 de noviembre o noviembre de 2026.
    const falta = anio?.length === 2 ? 'Falta el día o el año' : 'Falta el día'
    return { codigo: 'fecha-incompleta', arreglo: `${falta}. Escribe la fecha completa, como ${ejemplo}.` }
  }
  if (/^\d{4}$|^\d{4}[/.\-\s]\d{1,2}$|^\d{1,2}[/.\-\s]\d{4}$/.test(texto)) {
    return { codigo: 'fecha-incompleta', arreglo: `Escribe el día, el mes y el año, como ${ejemplo}.` }
  }
  return { codigo: 'no-es-fecha', arreglo: `Aquí va una fecha, como ${ejemplo}.${siNoLoTienes(columna)}` }
}

/** De 1960 a 2100: lo que puede ser una fecha a la que se le perdió el formato. */
const SERIE_CREIBLE = [21_916, 73_415] as const

function revisarFecha(celda: Celda, columna: ColumnaFecha): ErrorCelda | null {
  const { formato } = columna
  const ejemplo = escribirFecha(FECHA_EJEMPLO, formato)
  const soloAnio = (anio: number): ErrorCelda => ({
    codigo: 'fecha-incompleta',
    arreglo: `Parece que solo se escribió el año (${anio}). Escribe el día, el mes y el año, como ${ejemplo}.`,
  })
  if (celda.tipo === 'texto') return revisarFechaEscrita(celda.texto, columna)
  if (celda.tipo === 'fecha') {
    // Quien escribe 2026 en una celda con formato de fecha ve 18/07/1905.
    const serie = serieDeFecha(celda.fecha)
    if (serie >= 1950 && serie <= 2100) return soloAnio(serie)
    return existeFecha(celda.fecha) ? null : { codigo: 'fecha-no-existe', arreglo: `Esa fecha no existe. Escribe una como ${ejemplo}.` }
  }
  if (celda.tipo === 'numero') {
    const { numero } = celda
    if (numero >= 1950 && numero <= 2100 && Number.isInteger(numero)) return soloAnio(numero)
    if (numero >= SERIE_CREIBLE[0] && numero <= SERIE_CREIBLE[1]) {
      const fecha = fechaDeSerie(numero)
      if (fecha) {
        return {
          codigo: 'fecha-sin-formato',
          arreglo: `Es el ${escribirFecha(fecha)}, pero se ve como número. Dale formato de fecha a la celda.`,
        }
      }
    }
    const junta = /^(\d{4})(\d{2})(\d{2})$/.exec(String(numero))
    if (junta) return diagnosticar(Number(junta[1]), Number(junta[2]), Number(junta[3]), formato)
  }
  return { codigo: 'no-es-fecha', arreglo: `Aquí va una fecha, como ${ejemplo}.${siNoLoTienes(columna)}` }
}

/** Hasta cuántas opciones se escriben en el mensaje. */
const OPCIONES_A_LA_VISTA = 6

function revisarOpcion(celda: Celda, columna: ColumnaLista): ErrorCelda | null {
  const texto = textoDeCelda(celda)
  if (columna.opciones.includes(texto)) return null
  const parecida = columna.opciones.find((o) => plegar(o) === plegar(texto))
  if (parecida) return { codigo: 'opcion-parecida', arreglo: `Escríbelo igual que en la lista: ${parecida}.` }
  return {
    codigo: 'opcion-desconocida',
    arreglo:
      columna.opciones.length <= OPCIONES_A_LA_VISTA
        ? `No está en la lista. Usa ${enumerar(columna.opciones)}.`
        : 'No está en la lista. Elige una opción del menú que abre la celda.',
  }
}

/** Revisa una celda con contenido; null si cumple. Los repetidos se miran aparte (revisar.ts). */
export function revisarCelda(celda: Celda, columna: Columna): ErrorCelda | null {
  if (celda.tipo === 'error') {
    return { codigo: 'formula-error', arreglo: 'La fórmula da error. Corrígela o escribe el dato.' }
  }
  if (celda.tipo === 'sin-calcular') {
    return { codigo: 'formula-sin-calcular', arreglo: 'La fórmula no tiene resultado. Abre el archivo en Excel, guárdalo y súbelo otra vez.' }
  }
  switch (columna.tipo) {
    case 'texto':
      return null
    case 'numero':
      return revisarNumero(celda, columna)
    case 'fecha':
      return revisarFecha(celda, columna)
    case 'lista':
      return revisarOpcion(celda, columna)
  }
}
