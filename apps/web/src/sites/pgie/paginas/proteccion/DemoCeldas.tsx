/**
 * Demostración del control de revelación de la sección 12.5: un cuadro por
 * comuna con dos celdas de pocos casos, y las dos técnicas que la política
 * nombra para tratarlas (agregar categorías y suprimir celdas). Es un ejemplo
 * ilustrativo: las comunas van con letras y las cifras son inventadas, y así
 * lo dice la propia figura. El umbral de cinco casos es el de la sección 12.5.
 */
import { useId, useState } from 'react'

const UMBRAL = 5

const FILAS = [
  { comuna: 'Comuna A', casos: 14 },
  { comuna: 'Comuna B', casos: 3 },
  { comuna: 'Comuna C', casos: 11 },
  { comuna: 'Comuna D', casos: 2 },
  { comuna: 'Comuna E', casos: 8 },
] as const

const TOTAL = FILAS.reduce((s, f) => s + f.casos, 0)
const MAXIMO = Math.max(...FILAS.map((f) => f.casos))

type Modo = 'original' | 'agrupar' | 'suprimir'

const MODOS: readonly { id: Modo; nombre: string; explicacion: string }[] = [
  {
    id: 'original',
    nombre: 'Sin control',
    explicacion:
      'Las comunas B y D tienen 3 y 2 casos. Quien conoce la comunidad puede saber quiénes son esas personas y, con ello, conocer su condición de discapacidad.',
  },
  {
    id: 'agrupar',
    nombre: 'Agrupar categorías',
    explicacion:
      'Las dos comunas con pocos casos se juntan en una sola fila. El grupo suma 5 casos, llega al umbral y ya no señala a nadie. El total no cambia.',
  },
  {
    id: 'suprimir',
    nombre: 'Suprimir celdas',
    explicacion:
      'Las celdas con menos de 5 casos no se publican. Se suprimen las dos: si se ocultara solo una, su valor se podría deducir restando del total. Eso es la supresión secundaria.',
  },
]

interface Fila {
  comuna: string
  casos: number
  riesgo: boolean
  suprimida: boolean
  agrupada: boolean
}

function filasDe(modo: Modo): Fila[] {
  if (modo === 'agrupar') {
    const grandes = FILAS.filter((f) => f.casos >= UMBRAL).map((f) => ({ ...f, riesgo: false, suprimida: false, agrupada: false }))
    const pequenas = FILAS.filter((f) => f.casos < UMBRAL)
    const nombre = `Otras comunas (${pequenas.map((f) => f.comuna.replace('Comuna ', '')).join(' y ')})`
    return [...grandes, { comuna: nombre, casos: pequenas.reduce((s, f) => s + f.casos, 0), riesgo: false, suprimida: false, agrupada: true }]
  }
  return FILAS.map((f) => ({
    ...f,
    riesgo: modo === 'original' && f.casos < UMBRAL,
    suprimida: modo === 'suprimir' && f.casos < UMBRAL,
    agrupada: false,
  }))
}

export default function DemoCeldas() {
  const base = useId()
  const [modo, setModo] = useState<Modo>('original')
  const filas = filasDe(modo)
  const actual = MODOS.find((m) => m.id === modo) ?? MODOS[0]

  return (
    <div className="pg-pr-demo">
      <fieldset className="pg-pr-demo-modos">
        <legend className="pg-pr-demo-leyenda">Elige cómo se publica el cuadro</legend>
        <div className="pg-pr-demo-opciones">
          {MODOS.map((m) => (
            <label key={m.id} className={`pg-pr-demo-opcion${m.id === modo ? ' es-actual' : ''}`}>
              <input
                type="radio"
                name={`${base}-modo`}
                value={m.id}
                checked={m.id === modo}
                onChange={() => setModo(m.id)}
              />
              <span>{m.nombre}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="pg-pr-demo-cuerpo">
        <div className="pg-tabla-marco pg-pr-demo-marco" role="region" aria-label="Cuadro de ejemplo por comuna" tabIndex={0}>
          <table className="pg-tabla pg-pr-demo-tabla">
            <caption className="pg-sr">
              Participantes con discapacidad en un curso, por comuna. Ejemplo ilustrativo con cifras inventadas. Vista: {actual.nombre}.
            </caption>
            <thead>
              <tr>
                <th scope="col">Comuna</th>
                <th scope="col" className="pg-pr-demo-col-num">
                  Participantes
                </th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.comuna} className={f.riesgo ? 'es-riesgo' : f.agrupada ? 'es-agrupada' : undefined}>
                  <th scope="row">{f.comuna}</th>
                  <td className="pg-num pg-pr-demo-col-num">
                    <span className="pg-pr-demo-celda">
                      {f.suprimida ? (
                        <span className="pg-pr-demo-suprimida">
                          <span aria-hidden="true">&lt; 5</span>
                          <span className="pg-sr">celda suprimida, menos de 5 casos</span>
                        </span>
                      ) : (
                        <>
                          <span className="pg-pr-demo-barra" aria-hidden="true">
                            <span style={{ width: `${(Math.min(f.casos, MAXIMO) / MAXIMO) * 100}%` }} />
                          </span>
                          <span className="pg-pr-demo-valor">{f.casos}</span>
                        </>
                      )}
                      {f.riesgo && <span className="pg-pr-demo-marca">Menos de 5</span>}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <td className="pg-num pg-pr-demo-col-num">
                  <span className="pg-pr-demo-valor">{TOTAL}</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="pg-pr-demo-explicacion" aria-live="polite">
          <strong>{actual.nombre}.</strong> {actual.explicacion}
        </p>
      </div>
    </div>
  )
}
