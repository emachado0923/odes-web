/**
 * Línea de tiempo 2026-2030 (Figura 23 y Tabla 62). Es una órbita recta del
 * sistema: una línea azul cielo con un tramo por año, y sobre cada tramo los
 * hitos en su mes exacto (punto naranja = uno de los seis hitos que la Figura
 * 23 marca; nodo hueco = otro hito de la Tabla 62). Encima, las partes del
 * cronograma y las fases de la ruta, como en el diagrama de barras del
 * documento.
 *
 * Cada año es una pestaña (role="tab"): con clic, toque o las flechas del
 * teclado se elige el año y debajo aparecen sus hitos y lo que se hace en
 * cada semestre. No hay estados de avance: solo lo que la política prevé.
 */
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { AÑOS, MESES } from './datos'

/** Bandas del cronograma por semestre (10 semestres de 2026-1 a 2030-2). */
const PARTES = [
  { nombre: 'Formulación', desde: 1, hasta: 2, tono: 'lila' },
  { nombre: 'Piloto', desde: 3, hasta: 3, tono: 'naranja' },
  { nombre: 'Implementación', desde: 4, hasta: 10, tono: 'marino' },
] as const

const FASES_BANDA = [
  { nombre: 'Fundamentos', desde: 3, hasta: 4 },
  { nombre: 'Consolidación', desde: 5, hasta: 6 },
  { nombre: 'Profundización', desde: 7, hasta: 10 },
] as const

export default function LineaTiempo() {
  const [elegido, setElegido] = useState(0)
  const base = useId()
  const pestañas = useRef<(HTMLButtonElement | null)[]>([])
  const año = AÑOS[elegido] ?? AÑOS[0]!

  function elegir(i: number, enfocar = false) {
    const n = (i + AÑOS.length) % AÑOS.length
    setElegido(n)
    if (enfocar) pestañas.current[n]?.focus()
  }

  function alTeclado(e: KeyboardEvent<HTMLDivElement>) {
    const teclas: Record<string, number> = {
      ArrowRight: elegido + 1,
      ArrowDown: elegido + 1,
      ArrowLeft: elegido - 1,
      ArrowUp: elegido - 1,
      Home: 0,
      End: AÑOS.length - 1,
    }
    const destino = teclas[e.key]
    if (destino === undefined) return
    e.preventDefault()
    elegir(destino, true)
  }

  return (
    <div className="pg-ru-linea">
      <div className="pg-ru-bandas" aria-hidden="true">
        {PARTES.map((p) => (
          <span
            key={p.nombre}
            className={`pg-ru-banda pg-ru-banda-${p.tono}`}
            style={{ gridColumn: `${p.desde} / ${p.hasta + 1}`, gridRow: 1 }}
          >
            {p.nombre}
          </span>
        ))}
        {FASES_BANDA.map((f) => (
          <span
            key={f.nombre}
            className="pg-ru-banda pg-ru-banda-fase"
            style={{ gridColumn: `${f.desde} / ${f.hasta + 1}`, gridRow: 2 }}
          >
            {f.nombre}
          </span>
        ))}
      </div>

      <div className="pg-ru-anios" role="tablist" aria-label="Años de la ruta" onKeyDown={alTeclado}>
        {AÑOS.map((a, i) => {
          const activo = i === elegido
          return (
            <button
              key={a.anio}
              ref={(el) => {
                pestañas.current[i] = el
              }}
              type="button"
              role="tab"
              id={`${base}-pestana-${a.anio}`}
              aria-selected={activo}
              aria-controls={`${base}-panel`}
              tabIndex={activo ? 0 : -1}
              className={`pg-ru-anio${activo ? ' es-activo' : ''}`}
              onClick={() => elegir(i)}
            >
              <span className="pg-ru-pista" aria-hidden="true">
                {a.hitos.map((h) => (
                  <span
                    key={h.mes}
                    className={`pg-ru-marca${h.principal ? ' es-principal' : ''}`}
                    style={{ left: `${((h.mes - 0.5) / 12) * 100}%` }}
                  />
                ))}
              </span>
              <span className="pg-ru-anio-num">{a.anio}</span>
              <span className="pg-sr">, </span>
              <span className="pg-ru-anio-hitos">
                {a.hitos.length} {a.hitos.length === 1 ? 'hito' : 'hitos'}
              </span>
            </button>
          )
        })}
      </div>

      <p className="pg-ru-leyenda">
        <span className="pg-ru-leyenda-item">
          <span className="pg-ru-marca es-principal" aria-hidden="true" /> Hito principal del cronograma
        </span>
        <span className="pg-ru-leyenda-item">
          <span className="pg-ru-marca" aria-hidden="true" /> Otro hito
        </span>
        <span className="pg-ru-leyenda-ayuda">Elige un año para ver sus hitos.</span>
      </p>

      <div
        className="pg-ru-panel"
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-pestana-${año.anio}`}
        tabIndex={0}
      >
        <div className="pg-ru-panel-cabeza">
          <h3 className="pg-ru-panel-anio">{año.anio}</h3>
          <div className="pg-ru-panel-etiquetas">
            <span className="pg-etiqueta">{año.parte}</span>
            {año.fase && <span className="pg-etiqueta pg-etiqueta-magenta">{año.fase}</span>}
          </div>
          <p className="pg-ru-panel-resumen">{año.resumen}</p>
        </div>

        <div className="pg-ru-panel-cuerpo">
          <div>
            <h4 className="pg-ru-subtitulo">Hitos</h4>
            <ol className="pg-ru-hitos">
              {año.hitos.map((h) => (
                <li key={h.mes} className={h.principal ? 'es-principal' : undefined}>
                  <span className="pg-ru-hito-mes">
                    {MESES[h.mes - 1]} de {año.anio}
                    {h.principal && <span className="pg-sr"> (hito principal)</span>}
                  </span>
                  <span className="pg-ru-hito-texto">{h.texto}</span>
                  <span className="pg-ru-hito-detalle">
                    Responde: {h.responde}. Se demuestra con: {h.evidencia.charAt(0).toLowerCase() + h.evidencia.slice(1)}.
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h4 className="pg-ru-subtitulo">Qué se hace</h4>
            <dl className="pg-ru-tramos">
              {año.tramos.map((t) => (
                <div key={t.cuando}>
                  <dt>{t.cuando}</dt>
                  <dd>{t.que}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}
