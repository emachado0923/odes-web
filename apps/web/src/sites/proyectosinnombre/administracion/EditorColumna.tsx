import { useRef } from 'react'
import {
  conTipo,
  FORMATOS_FECHA,
  LIMITES,
  NOMBRES_TIPO,
  type Columna,
  type FormatoFecha,
  type TipoColumna,
} from '../plantilla/plantilla'
import Campo from '../ui/Campo'
import FichaColumna from '../ui/FichaColumna'
import Icono from '../ui/Icono'

const TIPOS = Object.entries(NOMBRES_TIPO) as [TipoColumna, string][]

function Casilla({ texto, marcada, alCambiar }: { texto: string; marcada: boolean; alCambiar: (marcada: boolean) => void }) {
  return (
    <label className="psn-casilla">
      <input type="checkbox" checked={marcada} onChange={(e) => alCambiar(e.target.checked)} />
      {texto}
    </label>
  )
}

function Limite({ etiqueta, valor, alCambiar }: { etiqueta: string; valor: number | null; alCambiar: (valor: number | null) => void }) {
  return (
    <Campo etiqueta={etiqueta}>
      {(control) => (
        <input
          {...control}
          className="psn-control"
          type="number"
          step="any"
          placeholder="Sin límite"
          value={valor ?? ''}
          onChange={(e) => alCambiar(e.target.value === '' ? null : Number(e.target.value))}
        />
      )}
    </Campo>
  )
}

/** Lo que cambia según el tipo de dato. */
function Reglas({ columna, alCambiar }: { columna: Columna; alCambiar: (columna: Columna) => void }) {
  switch (columna.tipo) {
    case 'texto':
      return <Casilla texto="Sin repetir" marcada={columna.sinRepetir} alCambiar={(sinRepetir) => alCambiar({ ...columna, sinRepetir })} />
    case 'numero':
      return (
        <>
          <Limite etiqueta="Mínimo" valor={columna.minimo} alCambiar={(minimo) => alCambiar({ ...columna, minimo })} />
          <Limite etiqueta="Máximo" valor={columna.maximo} alCambiar={(maximo) => alCambiar({ ...columna, maximo })} />
          <Casilla texto="Solo enteros" marcada={columna.soloEnteros} alCambiar={(soloEnteros) => alCambiar({ ...columna, soloEnteros })} />
        </>
      )
    case 'fecha':
      return (
        <Campo etiqueta="Forma de la fecha" className="psn-campo--fecha">
          {(control) => (
            <select
              {...control}
              className="psn-control"
              value={columna.formato}
              onChange={(e) => alCambiar({ ...columna, formato: e.target.value as FormatoFecha })}
            >
              {FORMATOS_FECHA.map((formato) => (
                <option key={formato}>{formato}</option>
              ))}
            </select>
          )}
        </Campo>
      )
    case 'lista':
      return (
        <Campo etiqueta="Opciones, una por línea" className="psn-campo--ancho">
          {(control) => (
            <textarea
              {...control}
              className="psn-control"
              rows={Math.min(8, Math.max(3, columna.opciones.length))}
              value={columna.opciones.join('\n')}
              onChange={(e) => alCambiar({ ...columna, opciones: e.target.value.split('\n') })}
            />
          )}
        </Campo>
      )
  }
}

interface Props {
  columna: Columna
  indice: number
  cuantas: number
  errores: readonly string[]
  alCambiar: (columna: Columna) => void
  /** Sube (−1) o baja (+1) la columna un puesto. */
  alMover: (paso: -1 | 1) => void
  alQuitar: () => void
}

export default function EditorColumna({ columna, indice, cuantas, errores, alCambiar, alMover, alQuitar }: Props) {
  const nombre = columna.nombre || 'la columna'
  /** La columna como estaba con cada tipo de dato: probar otro y volver no borra sus reglas. */
  const conCadaTipo = useRef<Partial<Record<TipoColumna, Columna>>>({})

  function cambiarTipo(tipo: TipoColumna) {
    conCadaTipo.current[columna.tipo] = columna
    const antes = conCadaTipo.current[tipo] ?? conTipo(columna, tipo)
    alCambiar({ ...antes, nombre: columna.nombre, obligatoria: columna.obligatoria })
  }

  const mover = (paso: -1 | 1, icono: 'arriba' | 'abajo', texto: string) => {
    const tope = paso === -1 ? indice === 0 : indice === cuantas - 1
    return (
      <button
        type="button"
        className="psn-boton psn-boton--secundario psn-boton--icono"
        aria-disabled={tope || undefined}
        onClick={() => (tope ? undefined : alMover(paso))}
      >
        <Icono nombre={icono} tamano={18} />
        <span className="psn-oculto">
          {texto} {nombre}
        </span>
      </button>
    )
  }
  return (
    <li id={`columna-${columna.id}`}>
      <FichaColumna indice={indice} tipo={columna.tipo} />
      <Campo etiqueta="Título" error={errores.length > 0 ? errores.join(' ') : null}>
        {(control) => (
          <input
            {...control}
            className="psn-control"
            maxLength={LIMITES.nombre}
            value={columna.nombre}
            onChange={(e) => alCambiar({ ...columna, nombre: e.target.value })}
          />
        )}
      </Campo>
      <Campo etiqueta="Tipo de dato">
        {(control) => (
          <select {...control} className="psn-control" value={columna.tipo} onChange={(e) => cambiarTipo(e.target.value as TipoColumna)}>
            {TIPOS.map(([tipo, texto]) => (
              <option key={tipo} value={tipo}>
                {texto}
              </option>
            ))}
          </select>
        )}
      </Campo>
      <Casilla texto="Obligatoria" marcada={columna.obligatoria} alCambiar={(obligatoria) => alCambiar({ ...columna, obligatoria })} />
      <div className="psn-editor__reglas">
        <Reglas columna={columna} alCambiar={alCambiar} />
      </div>
      <div className="psn-editor__mover">
        {mover(-1, 'arriba', 'Subir')}
        {mover(1, 'abajo', 'Bajar')}
        <button type="button" className="psn-boton psn-boton--secundario psn-boton--icono" onClick={alQuitar}>
          <Icono nombre="borrar" tamano={18} />
          <span className="psn-oculto">Quitar {nombre}</span>
        </button>
      </div>
    </li>
  )
}
