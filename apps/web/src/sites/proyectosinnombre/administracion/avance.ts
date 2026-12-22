/** Cómo va cada universidad en un periodo. */
import type { Cuenta, Entrega, EstadoEntrega, Periodo } from '../datos/contrato'
import { hoyEnMedellin, vigentes } from '../datos/periodos'
import { servicio } from '../datos/servicio'

export type EstadoUniversidad = EstadoEntrega | 'sin-entregar'

export interface FilaAvance {
  cuenta: Cuenta
  entrega: Entrega | undefined
  estado: EstadoUniversidad
}

/**
 * El orden de los estados en la barra, los filtros y la lista: primero lo que
 * espera una decisión y al final quien no ha entregado, para que lo entregado
 * quede junto.
 */
export const ESTADOS_EN_ORDEN = ['en-revision', 'devuelta', 'aprobada', 'sin-entregar'] as const satisfies readonly EstadoUniversidad[]

/**
 * Las universidades que cuentan en el periodo: las que entregaron y las que
 * podían hacerlo (cuenta activa, creada antes del cierre).
 */
export function avanceDe(periodo: Periodo, cuentas: readonly Cuenta[], entregas: readonly Entrega[]): FilaAvance[] {
  const porCuenta = vigentes(entregas, periodo.id)
  return cuentas
    .filter((c) => porCuenta.has(c.id) || (c.activa && hoyEnMedellin(new Date(c.creada)) <= periodo.cierra))
    .map((cuenta): FilaAvance => {
      const entrega = porCuenta.get(cuenta.id)
      return { cuenta, entrega, estado: entrega?.estado ?? 'sin-entregar' }
    })
    .toSorted((a, b) => ESTADOS_EN_ORDEN.indexOf(a.estado) - ESTADOS_EN_ORDEN.indexOf(b.estado))
}

export async function consultarTodo() {
  const [periodos, cuentas, entregas] = await Promise.all([servicio.periodos(), servicio.cuentas(), servicio.entregas()])
  return { periodos, cuentas, entregas }
}
