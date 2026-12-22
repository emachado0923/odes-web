import { useEffect, useRef, useState } from 'react'
import type { Periodo } from '../datos/contrato'
import { mostrar } from '../marco/foco'
import { HOJA_DATOS, type Columna, type Plantilla } from '../plantilla/plantilla'
import { MAX_HALLAZGOS, type Revision } from '../plantilla/revisar'
import BotonPlantilla from '../ui/BotonPlantilla'
import { contar } from '../ui/textos'
import TiraColumnas from './TiraColumnas'

export type RevisionConErrores = Exclude<Revision, { resultado: 'cumple' }>
type RevisionDeCeldas = Extract<Revision, { resultado: 'celdas' }>
type RevisionDeColumnas = Extract<Revision, { resultado: 'columnas' }>

const POR_PAGINA = 20

function TablaCeldas({ columnas, revision, elegida }: { columnas: readonly Columna[]; revision: RevisionDeCeldas; elegida: number | null }) {
  const [paginas, setPaginas] = useState(1)
  const lista = elegida === null ? revision.hallazgos : revision.hallazgos.filter((h) => h.columna === elegida)
  const visibles = lista.slice(0, paginas * POR_PAGINA)
  const total = elegida === null ? revision.total : revision.porColumna[elegida]
  const consejos = revision.consejos.filter((c) => elegida === null || c.columna === elegida)
  return (
    <>
      {consejos.length > 0 ? (
        <div className="psn-consejos">
          {consejos.map((consejo) => (
            <p key={`${consejo.columna} ${consejo.texto}`}>
              <strong>
                {columnas[consejo.columna].nombre}: {consejo.cuantas} celdas tienen el mismo problema.
              </strong>{' '}
              {consejo.texto}
            </p>
          ))}
        </div>
      ) : null}
      <table className="psn-tabla psn-tabla--apilable psn-tabla--celdas">
        <caption className="psn-oculto">Celdas por corregir</caption>
        <thead>
          <tr>
            <th scope="col">Celda</th>
            <th scope="col">Columna</th>
            <th scope="col">Dice</th>
            <th scope="col">Qué hacer</th>
          </tr>
        </thead>
        <tbody>
          {visibles.map((hallazgo) => (
            <tr key={hallazgo.celda}>
              <td className="psn-celda">{hallazgo.celda}</td>
              <td data-rotulo="Columna">{columnas[hallazgo.columna].nombre}</td>
              <td data-rotulo="Dice">{hallazgo.dice || <span className="psn-vacia">vacía</span>}</td>
              <td>{hallazgo.arreglo}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {visibles.length < total ? (
        <div className="psn-panel__pie">
          <p>
            Vas en {visibles.length} de {total}.
            {visibles.length === lista.length ? ` Se listan las primeras ${MAX_HALLAZGOS}: corrígelas y sube el archivo otra vez.` : ''}
          </p>
          {visibles.length < lista.length ? (
            <button type="button" className="psn-boton psn-boton--secundario psn-boton--chico" onClick={() => setPaginas(paginas + 1)}>
              Ver {Math.min(POR_PAGINA, lista.length - visibles.length)} más
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  )
}

function TablaColumnas({ revision }: { revision: RevisionDeColumnas }) {
  return (
    <table className="psn-tabla psn-tabla--columnas">
      <caption className="psn-oculto">Diferencias con la plantilla</caption>
      <thead>
        <tr>
          <th scope="col">Columna</th>
          <th scope="col">Qué hacer</th>
        </tr>
      </thead>
      <tbody>
        {revision.diferencias.map(({ letra, mensaje }) => (
          <tr key={mensaje}>
            <td className="psn-celda">{letra}</td>
            <td>{mensaje}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

interface Props {
  archivo: string
  revision: RevisionConErrores
  plantilla: Plantilla
  periodo: Periodo
}

/** Por qué no se puede enviar el archivo y qué hay que corregir. Al aparecer, recibe el foco. */
export default function Resultado({ archivo, revision, plantilla, periodo }: Props) {
  const [elegida, setElegida] = useState<number | null>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    mostrar(titulo.current)
  }, [])
  const { columnas } = plantilla

  if (revision.resultado === 'celdas') {
    const conErrores = revision.porColumna.filter((n) => n > 0).length
    return (
      <section className="psn-panel" aria-labelledby="psn-resultado">
        <div className="psn-panel__cabeza">
          <div>
            <h2 ref={titulo} id="psn-resultado" tabIndex={-1}>
              {revision.total === 1 ? 'Falta corregir una celda' : `Faltan ${contar(revision.total, 'celda')} por corregir`}
            </h2>
            <p>
              {archivo}, {contar(revision.filas, 'fila')}.{' '}
              {elegida !== null ? (
                <button type="button" className="psn-enlace" onClick={() => setElegida(null)}>
                  Ver las celdas de todas las columnas
                </button>
              ) : conErrores > 1 ? (
                'Elige una columna para ver solo sus celdas.'
              ) : null}
            </p>
          </div>
        </div>
        <TiraColumnas
          columnas={columnas}
          revision={revision}
          elegida={elegida}
          alElegir={conErrores > 1 ? setElegida : undefined}
        />
        <TablaCeldas key={elegida ?? 'todas'} columnas={columnas} revision={revision} elegida={elegida} />
      </section>
    )
  }

  return (
    <section className="psn-panel" aria-labelledby="psn-resultado">
      <div className="psn-panel__cabeza">
        <div>
          <h2 ref={titulo} id="psn-resultado" tabIndex={-1}>
            {revision.titulo}
          </h2>
          <p>{archivo}</p>
        </div>
      </div>
      <div className="psn-motivo">
        <p>{revision.arreglo}</p>
        <div>
          <BotonPlantilla
            plantilla={plantilla}
            periodo={periodo}
            className="psn-boton psn-boton--secundario psn-boton--chico"
          />
        </div>
      </div>
      {revision.resultado === 'columnas' ? (
        <>
          <TiraColumnas columnas={columnas} revision={revision} />
          {revision.diferencias.length > 0 ? <TablaColumnas revision={revision} /> : null}
        </>
      ) : null}
    </section>
  )
}

/** Las columnas de la plantilla: qué debe traer el archivo o, si ya se revisó y está bien, que todas cumplen. */
export function Columnas({ plantilla, cumplen }: { plantilla: Plantilla; cumplen: { archivo: string; filas: number } | null }) {
  const { columnas } = plantilla
  const cuantas = columnas.length === 1 ? 'La columna' : `Las ${columnas.length} columnas`
  return (
    <section className="psn-panel" aria-labelledby="psn-columnas">
      <div className="psn-panel__cabeza">
        <div>
          <h2 id="psn-columnas">
            {cuantas} {cumplen ? (columnas.length === 1 ? 'cumple' : 'cumplen') : 'que debe traer'}
          </h2>
          <p>
            {cumplen
              ? `${cumplen.archivo}, ${contar(cumplen.filas, 'fila')}.`
              : `Con ${columnas.length === 1 ? 'este título' : 'estos títulos y en este orden'}, en la fila 1 de la hoja «${HOJA_DATOS}».`}
          </p>
        </div>
      </div>
      <TiraColumnas
        key={cumplen ? 'cumplen' : 'reglas'}
        columnas={columnas}
        revision={cumplen ? { resultado: 'cumple', filas: cumplen.filas } : undefined}
      />
    </section>
  )
}
