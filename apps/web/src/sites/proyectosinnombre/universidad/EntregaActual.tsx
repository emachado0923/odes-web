import { useEffect, useRef } from 'react'
import type { Entrega, EstadoEntrega } from '../datos/contrato'
import { momentoEnFrase } from '../datos/periodos'
import { mostrar } from '../marco/foco'
import BotonArchivo from '../ui/BotonArchivo'
import Estado from '../ui/Estado'
import { conPunto, contar } from '../ui/textos'

const TITULOS: Readonly<Record<EstadoEntrega, string>> = {
  'en-revision': 'Entrega enviada',
  aprobada: 'Tu entrega está completa',
  devuelta: 'Falta corregir tu entrega',
}

/**
 * Cómo va lo que la universidad ya envió en este periodo y qué respondió el
 * Observatorio. También es la confirmación del envío: `recien` lleva el foco al
 * título y lo resalta un momento.
 */
export default function EntregaActual({ entrega, recien }: { entrega: Entrega; recien: boolean }) {
  const { estado, comentario } = entrega
  const titulo = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (recien) mostrar(titulo.current)
  }, [recien, entrega.id])
  return (
    <section
      key={entrega.id}
      className={`psn-actual psn-actual--${estado}${recien ? ' psn-actual--recien' : ''}`}
      aria-labelledby="psn-actual"
    >
      <Estado estado={estado} />
      <div className="psn-actual__texto">
        <h2 ref={titulo} id="psn-actual" tabIndex={-1}>
          {TITULOS[estado]}
        </h2>
        {estado === 'en-revision' ? <p>El Observatorio la revisa y aquí verás su respuesta.</p> : null}
        <p className="psn-actual__nota">
          <strong>{entrega.archivo}</strong>, {contar(entrega.filas, 'fila')}. {conPunto(`La enviaste ${momentoEnFrase(entrega.enviada)}`)}
          {estado === 'aprobada' && entrega.decidida ? conPunto(` Se aprobó ${momentoEnFrase(entrega.decidida)}`) : ''}
        </p>
      </div>
      {comentario ? (
        <p className="psn-comentario">
          <strong>Qué te pide corregir el Observatorio</strong>
          {comentario}
        </p>
      ) : null}
      <BotonArchivo entrega={entrega} />
    </section>
  )
}
