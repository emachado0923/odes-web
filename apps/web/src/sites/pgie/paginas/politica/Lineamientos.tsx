/**
 * Tabla 21 filtrable por mecanismo. Los botones son un grupo de alternancia
 * (aria-pressed): uno solo queda oprimido. El resumen de lo que se ve se
 * anuncia en una región viva.
 */
import { useState } from 'react'
import { FASES, GRUPOS_LINEAMIENTO, LINEAMIENTOS, type GrupoLineamiento } from './datos'

type Filtro = GrupoLineamiento | 'todos'

function textoFases(fases: readonly (1 | 2 | 3)[]): string {
  return fases.length === 1 ? `Fase ${fases[0]}` : `Fases ${fases.join(' y ')}`
}

function detalleFases(fases: readonly (1 | 2 | 3)[]): string {
  return fases.map((f) => `${FASES[f].nombre}, ${FASES[f].anios}`).join('; ')
}

export default function Lineamientos() {
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const visibles = filtro === 'todos' ? LINEAMIENTOS : LINEAMIENTOS.filter((l) => l.grupo === filtro)
  const obligatorios = visibles.filter((l) => l.obligatorio).length
  const recomendados = visibles.length - obligatorios

  const opciones: { valor: Filtro; texto: string; cuenta: number }[] = [
    { valor: 'todos', texto: 'Todos', cuenta: LINEAMIENTOS.length },
    ...GRUPOS_LINEAMIENTO.map((g) => ({
      valor: g,
      texto: g,
      cuenta: LINEAMIENTOS.filter((l) => l.grupo === g).length,
    })),
  ]

  return (
    <div className="pg-po-lin">
      <div className="pg-po-lin-filtros" role="group" aria-label="Filtrar los lineamientos por mecanismo">
        {opciones.map((o) => (
          <button
            key={o.valor}
            type="button"
            className="pg-po-lin-boton"
            aria-pressed={filtro === o.valor}
            onClick={() => setFiltro(o.valor)}
          >
            {o.texto}
            <span className="pg-po-lin-cuenta" aria-hidden="true">
              {o.cuenta}
            </span>
            <span className="pg-sr">
              {' '}
              ({o.cuenta} {o.cuenta === 1 ? 'lineamiento' : 'lineamientos'})
            </span>
          </button>
        ))}
      </div>

      <p className="pg-po-lin-resumen" aria-live="polite">
        {visibles.length === 1 ? 'Se muestra 1 lineamiento' : `Se muestran ${visibles.length} lineamientos`}
        {filtro !== 'todos' && ` de ${filtro.toLowerCase()}`}: {obligatorios}{' '}
        {obligatorios === 1 ? 'obligatorio' : 'obligatorios'} y {recomendados}{' '}
        {recomendados === 1 ? 'recomendado' : 'recomendados'}.
      </p>

      <div className="pg-tabla-marco pg-po-lin-marco" role="region" aria-label="Tabla 21. Lineamientos de la política" tabIndex={0}>
        <table className="pg-tabla pg-po-lin-tabla">
          <caption className="pg-sr">Tabla 21. Lineamientos de la política por mecanismo, con su carácter y su fase</caption>
          <thead>
            <tr>
              <th scope="col">Mecanismo</th>
              <th scope="col">Lineamiento</th>
              <th scope="col">Carácter</th>
              <th scope="col">Fase</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((l) => (
              <tr key={l.texto}>
                <td className="pg-po-lin-grupo">{l.grupo}</td>
                <th scope="row" className="pg-po-lin-texto">
                  {l.texto}
                </th>
                <td>
                  <span className={`pg-etiqueta ${l.obligatorio ? 'pg-etiqueta-magenta' : 'pg-etiqueta-cielo'}`}>
                    {l.obligatorio ? 'Obligatorio' : 'Recomendado'}
                  </span>
                </td>
                <td className="pg-po-lin-fase">
                  <span className="pg-etiqueta" title={detalleFases(l.fases)}>
                    {textoFases(l.fases)}
                  </span>
                  <span className="pg-sr"> ({detalleFases(l.fases)})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
