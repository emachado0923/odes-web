import type { EstadoEntrega } from '../datos/contrato'
import Icono, { type NombreIcono } from './Icono'

/** Cómo va una entrega; una universidad sin entrega está «sin-entregar» y una entrega vieja, «reemplazada». */
export type EstadoVisible = EstadoEntrega | 'sin-entregar' | 'reemplazada'

const ESTADOS: Readonly<Record<EstadoVisible, { texto: string; icono: NombreIcono | null }>> = {
  'en-revision': { texto: 'En revisión', icono: 'reloj' },
  aprobada: { texto: 'Aprobada', icono: 'check' },
  devuelta: { texto: 'Devuelta', icono: 'devolver' },
  'sin-entregar': { texto: 'Sin entregar', icono: null },
  reemplazada: { texto: 'Reemplazada', icono: null },
}

export default function Estado({ estado }: { estado: EstadoVisible }) {
  const { texto, icono } = ESTADOS[estado]
  return (
    <span className={`psn-estado psn-estado--${estado}`}>
      {icono ? <Icono nombre={icono} tamano={16} /> : null}
      {texto}
    </span>
  )
}
