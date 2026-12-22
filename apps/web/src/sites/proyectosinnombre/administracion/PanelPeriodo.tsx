import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import type { Periodo } from '../datos/contrato'
import { hoyEnMedellin, periodoSiguiente } from '../datos/periodos'
import { servicio } from '../datos/servicio'
import Campo from '../ui/Campo'
import { useAccion } from '../ui/datos'

interface Props {
  vigente: Periodo
  /** Cambiar el vigente o abrir el que sigue. */
  modo: 'cambiar' | 'abrir'
  /** Entregas del vigente que siguen sin respuesta. */
  porRevisar: number
  alCerrar: () => void
}

export default function PanelPeriodo({ vigente, modo, porRevisar, alCerrar }: Props) {
  const nuevo = modo === 'abrir'
  const [nombre, setNombre] = useState(nuevo ? periodoSiguiente(vigente.nombre) : vigente.nombre)
  const [cierra, setCierra] = useState(nuevo ? '' : vigente.cierra)
  const { enCurso, error, ejecutar } = useAccion()
  const formulario = useRef<HTMLFormElement>(null)

  useEffect(() => {
    formulario.current?.querySelector<HTMLInputElement>('[name=cierra]')?.focus()
  }, [])

  async function guardar(evento: SyntheticEvent<HTMLFormElement>) {
    evento.preventDefault()
    const datos = { nombre, cierra }
    if (await ejecutar(() => (nuevo ? servicio.abrirPeriodo(datos) : servicio.cambiarPeriodo(vigente.id, datos)))) alCerrar()
  }

  return (
    <section className="psn-panel" aria-labelledby="psn-periodo">
      <div className="psn-panel__cabeza">
        <div>
          <h2 id="psn-periodo">{nuevo ? 'Abrir otro periodo' : `Cambiar el periodo ${vigente.nombre}`}</h2>
          <p>
            {nuevo
              ? `Las universidades empiezan a entregar en el nuevo. Lo del ${vigente.nombre} se conserva y puedes volver a verlo${
                  porRevisar > 0 ? `, incluso ${porRevisar === 1 ? 'la entrega que falta' : `las ${porRevisar} entregas que faltan`} por revisar` : ''
                }.`
              : 'Las universidades ven la fecha nueva apenas la guardes.'}
          </p>
        </div>
      </div>
      <form ref={formulario} className="psn-formulario psn-formulario--panel" noValidate onSubmit={(e) => void guardar(e)}>
        <Campo etiqueta="Nombre del periodo">
          {(control) => (
            <input {...control} className="psn-control" name="nombre" maxLength={30} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          )}
        </Campo>
        <Campo etiqueta="Último día para entregar">
          {(control) => (
            <input
              {...control}
              className="psn-control"
              name="cierra"
              type="date"
              min={hoyEnMedellin()}
              value={cierra}
              onChange={(e) => setCierra(e.target.value)}
            />
          )}
        </Campo>
        {error ? (
          <div className="psn-aviso psn-aviso--mal" role="alert">
            <p>{error}</p>
          </div>
        ) : null}
        <div className="psn-acciones">
          <button type="submit" className="psn-boton" aria-disabled={enCurso || undefined}>
            {nuevo ? 'Abrir el periodo' : 'Guardar'}
          </button>
          <button type="button" className="psn-boton psn-boton--secundario" onClick={alCerrar}>
            Cancelar
          </button>
        </div>
      </form>
    </section>
  )
}
