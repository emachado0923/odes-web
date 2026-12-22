import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { NOMBRE } from '../proyecto'
import Icono from './Icono'

interface Props {
  titulo: string
  bajada?: ReactNode
  volver?: { a: string; texto: string }
  /** Botones de la página. */
  children?: ReactNode
}

/** Título de la página (también el de la pestaña) con sus acciones. */
export default function Encabezado({ titulo, bajada, volver, children }: Props) {
  return (
    <header className="psn-encabezado">
      <title>{`${titulo} · ${NOMBRE}`}</title>
      <div>
        {volver ? (
          <Link className="psn-volver" to={volver.a}>
            <Icono nombre="atras" tamano={18} />
            {volver.texto}
          </Link>
        ) : null}
        <h1>{titulo}</h1>
        {bajada ? <p>{bajada}</p> : null}
      </div>
      {children ? <div className="psn-acciones">{children}</div> : null}
    </header>
  )
}
