/**
 * Fechas de Excel. Una fecha es un número (días desde 1900 o 1904) que solo se
 * distingue de cualquier otro por el formato de su celda.
 */

export interface FechaSimple {
  anio: number
  /** 1 a 12. */
  mes: number
  /** 1 a 31. */
  dia: number
}

export type ClaseFormato = 'fecha' | 'hora' | 'porcentaje' | 'numero'

const MS_DIA = 86_400_000

/** Formatos de fecha, hora y porcentaje que trae Excel, por número (los demás se leen de su código). */
export function claseDeFormatoPropio(id: number): ClaseFormato {
  if ((id >= 14 && id <= 17) || id === 22 || (id >= 27 && id <= 36) || (id >= 50 && id <= 58)) return 'fecha'
  if ((id >= 18 && id <= 21) || (id >= 45 && id <= 47)) return 'hora'
  return id === 9 || id === 10 ? 'porcentaje' : 'numero'
}

/** Clase de un código de formato, como `dd/mm/yyyy`, `#,##0.00` o `[$-es-CO]d "de" mmmm`. */
export function claseDeCodigo(codigo: string): ClaseFormato {
  const limpio = codigo
    .split(';')[0]
    .replace(/"[^"]*"/g, '')
    .replace(/\\./g, '')
    .replace(/[_*]./g, '')
    .replace(/\[(?![hms]+\])[^\]]*\]/gi, '')
    .toLowerCase()
  if (limpio.includes('%')) return 'porcentaje'
  if (/general|est[aá]ndar/.test(limpio)) return 'numero'
  const conHora = /[hs]/.test(limpio)
  if (/[dya]/.test(limpio.replace(/am\/pm|a\/p/g, ''))) return 'fecha'
  if (/m/.test(limpio)) return conHora ? 'hora' : 'fecha'
  return conHora ? 'hora' : 'numero'
}

/** De número de Excel a fecha (sin la hora); null si se sale de lo que Excel admite. */
export function fechaDeSerie(serie: number, desde1904 = false): FechaSimple | null {
  const dias = Math.floor(serie) + (desde1904 ? 1462 : 0)
  // 2 958 465 = 31/12/9999.
  if (!Number.isFinite(dias) || dias < 1 || dias > 2_958_465) return null
  // Excel cree que 1900 fue bisiesto: el 60 es un 29 de febrero que no existió.
  if (dias === 60) return { anio: 1900, mes: 2, dia: 29 }
  const fecha = new Date(Date.UTC(1899, 11, dias < 60 ? 31 : 30) + dias * MS_DIA)
  return { anio: fecha.getUTCFullYear(), mes: fecha.getUTCMonth() + 1, dia: fecha.getUTCDate() }
}

/** De fecha a número de Excel (sistema de 1900; fechas desde el 1 de marzo de 1900). */
export function serieDeFecha({ anio, mes, dia }: FechaSimple): number {
  return Math.round((Date.UTC(anio, mes - 1, dia) - Date.UTC(1899, 11, 30)) / MS_DIA)
}

export function diasDelMes(anio: number, mes: number): number {
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate()
}

export function existeFecha({ anio, mes, dia }: FechaSimple): boolean {
  return anio >= 1900 && anio <= 9999 && mes >= 1 && mes <= 12 && dia >= 1 && dia <= diasDelMes(anio, mes)
}

/** Letra de una columna: 0 → A, 26 → AA. */
export function letraDeColumna(indice: number): string {
  let letra = ''
  for (let n = indice + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letra = String.fromCharCode(65 + ((n - 1) % 26)) + letra
  }
  return letra
}

/** 'BC12' → { columna: 54, fila: 12 } (columna desde 0); null si no es una referencia. */
export function leerReferencia(referencia: string): { columna: number; fila: number } | null {
  const partes = /^\$?([A-Z]{1,3})\$?(\d+)$/i.exec(referencia)
  if (!partes) return null
  let columna = 0
  for (const letra of partes[1].toUpperCase()) columna = columna * 26 + letra.charCodeAt(0) - 64
  return { columna: columna - 1, fila: Number(partes[2]) }
}
