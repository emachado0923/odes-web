/** Fechas de los periodos y de las entregas, siempre en hora de Medellín. */
import type { Entrega, Periodo } from './contrato'

const ZONA = 'America/Bogota'
const MS_DIA = 86_400_000

const diaIso = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit' })
const diaLargo = new Intl.DateTimeFormat('es-CO', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const diaCorto = new Intl.DateTimeFormat('es-CO', { timeZone: ZONA, day: 'numeric', month: 'short', year: 'numeric' })
const diaDelAnio = new Intl.DateTimeFormat('es-CO', { timeZone: ZONA, day: 'numeric', month: 'long' })
const diaConAnio = new Intl.DateTimeFormat('es-CO', { timeZone: ZONA, day: 'numeric', month: 'long', year: 'numeric' })
const hora = new Intl.DateTimeFormat('es-CO', { timeZone: ZONA, hour: 'numeric', minute: '2-digit', hour12: true })

/** El día en Medellín, como AAAA-MM-DD. */
export function hoyEnMedellin(ahora = new Date()): string {
  return diaIso.format(ahora)
}

/** Días de calendario entre dos fechas AAAA-MM-DD. */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / MS_DIA)
}

export function sumarDias(dia: string, dias: number): string {
  return new Date(Date.parse(`${dia}T00:00:00Z`) + dias * MS_DIA).toISOString().slice(0, 10)
}

/** «viernes 29 de enero de 2027». */
export function escribirDia(dia: string): string {
  return diaLargo.format(new Date(`${dia}T00:00:00Z`)).replace(',', '')
}

/** Para una tabla: «hoy, 10:42 a. m.», «ayer, 4:05 p. m.» o «18 dic 2026». */
export function escribirMomento(iso: string, ahora = new Date()): string {
  const momento = new Date(iso)
  const dias = diasEntre(hoyEnMedellin(momento), hoyEnMedellin(ahora))
  if (dias === 0) return `hoy, ${hora.format(momento)}`
  if (dias === 1) return `ayer, ${hora.format(momento)}`
  return diaCorto.format(momento).replaceAll(' de ', ' ').replace('.', '')
}

/** Para una frase: «La enviaste hoy a las 10:42 a. m.», «… el 18 de diciembre». El año, solo si es otro. */
export function momentoEnFrase(iso: string, ahora = new Date()): string {
  const momento = new Date(iso)
  const [dia, hoy] = [hoyEnMedellin(momento), hoyEnMedellin(ahora)]
  const dias = diasEntre(dia, hoy)
  if (dias === 0 || dias === 1) {
    const aEsaHora = hora.format(momento)
    return `${dias === 0 ? 'hoy' : 'ayer'} ${aEsaHora.startsWith('1:') ? 'a la' : 'a las'} ${aEsaHora}`
  }
  return `el ${(dia.slice(0, 4) === hoy.slice(0, 4) ? diaDelAnio : diaConAnio).format(momento)}`
}

export function estaAbierto(periodo: Periodo, ahora = new Date()): boolean {
  return hoyEnMedellin(ahora) <= periodo.cierra
}

/** «Cierra el viernes 29 de enero de 2027. Quedan 38 días.» */
export function textoDelCierre(periodo: Periodo, ahora = new Date()): string {
  const quedan = diasEntre(hoyEnMedellin(ahora), periodo.cierra)
  const dia = escribirDia(periodo.cierra)
  if (quedan < 0) return `Cerró el ${dia}.`
  if (quedan === 0) return 'Cierra hoy a la medianoche.'
  // Con espacios que no se parten: lo que queda se lee junto.
  return `Cierra el ${dia}. ${(quedan === 1 ? 'Queda 1 día' : `Quedan ${quedan} días`).replaceAll(' ', '\u00a0')}.`
}

/** La entrega que cuenta de cada universidad en un periodo: la última que envió. */
export function vigentes(entregas: readonly Entrega[], periodoId: string): Map<string, Entrega> {
  const porCuenta = new Map<string, Entrega>()
  for (const entrega of entregas) {
    if (entrega.periodoId !== periodoId) continue
    const otra = porCuenta.get(entrega.cuentaId)
    if (!otra || entrega.numero > otra.numero) porCuenta.set(entrega.cuentaId, entrega)
  }
  return porCuenta
}

/** Nombre del periodo que sigue: 2026-2 → 2027-1. Vacío si los nombres no van así. */
export function periodoSiguiente(nombre: string): string {
  const partes = /^(\d{4})-([12])$/.exec(nombre)
  if (!partes) return ''
  return partes[2] === '1' ? `${partes[1]}-2` : `${Number(partes[1]) + 1}-1`
}
