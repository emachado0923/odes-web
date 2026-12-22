import type { CSSProperties, ReactNode } from 'react'
import type { EstadoTitulo } from '../plantilla/comparar-columnas'
import { reglaCorta, type Columna } from '../plantilla/plantilla'
import type { Revision } from '../plantilla/revisar'
import FichaColumna from '../ui/FichaColumna'
import Icono from '../ui/Icono'

const TITULOS: Readonly<Record<EstadoTitulo, string>> = {
  igual: 'Título correcto',
  falta: 'Falta',
  cambiado: 'Otro título',
  movido: 'Fuera de lugar',
}

interface Props {
  columnas: readonly Columna[]
  /** Sin revisión, la tira dice qué va en cada columna. */
  revision?: Revision
  /** Columna por la que se filtra la lista de errores. */
  elegida?: number | null
  alElegir?: (columna: number | null) => void
}

/** Las columnas de la plantilla, como en la hoja: qué piden o cómo salieron en la revisión. */
export default function TiraColumnas({ columnas, revision, elegida = null, alElegir }: Props) {
  const resuelta = revision !== undefined
  return (
    <ul className={resuelta ? 'psn-tira psn-tira--resuelta' : 'psn-tira'}>
      {columnas.map((columna, i) => {
        const { bien, nota } = resultadoDe(columna, i, revision)
        const contenido = (
          <>
            <FichaColumna indice={i} tipo={columna.tipo} />
            <strong>{columna.nombre}</strong>
            <span className="psn-columna__nota">
              {bien ? <Icono nombre="check" tamano={14} /> : null}
              {nota}
            </span>
          </>
        )
        return (
          <li key={columna.id} style={{ '--orden': i } as CSSProperties}>
            {bien === false && alElegir ? (
              <button
                type="button"
                className="psn-columna psn-columna--mal"
                aria-pressed={elegida === i}
                onClick={() => alElegir(elegida === i ? null : i)}
              >
                {contenido}
              </button>
            ) : (
              <div className={`psn-columna${bien === null ? '' : bien ? ' psn-columna--bien' : ' psn-columna--mal'}`}>{contenido}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function resultadoDe(columna: Columna, i: number, revision?: Revision): { bien: boolean | null; nota: ReactNode } {
  switch (revision?.resultado) {
    case 'cumple':
      return { bien: true, nota: 'Cumple' }
    case 'celdas': {
      const cuantas = revision.porColumna[i]
      return cuantas === 0 ? { bien: true, nota: 'Cumple' } : { bien: false, nota: `${cuantas} por corregir` }
    }
    case 'columnas': {
      const estado = revision.estados[i]
      return { bien: estado === 'igual', nota: TITULOS[estado] }
    }
    default:
      return { bien: null, nota: reglaCorta(columna) }
  }
}
