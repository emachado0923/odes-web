import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { Periodo } from '../datos/contrato'
import { escribirMomento, textoDelCierre } from '../datos/periodos'
import { servicio } from '../datos/servicio'
import { crearZip } from '../excel/zip'
import { limpiar, plegar } from '../plantilla/plantilla'
import { RUTAS } from '../proyecto'
import { useAccion, useConsulta } from '../ui/datos'
import { descargar } from '../ui/descargar'
import Encabezado from '../ui/Encabezado'
import Espera from '../ui/Espera'
import Estado from '../ui/Estado'
import Icono from '../ui/Icono'
import { contar } from '../ui/textos'
import { avanceDe, consultarTodo, ESTADOS_EN_ORDEN, type EstadoUniversidad, type FilaAvance } from './avance'
import PanelPeriodo from './PanelPeriodo'

const FILTROS: Readonly<Record<EstadoUniversidad, string>> = {
  'en-revision': 'Por revisar',
  devuelta: 'Devueltas',
  aprobada: 'Aprobadas',
  'sin-entregar': 'Sin entregar',
}

/** Desde cuántas universidades hace falta un buscador. */
const MINIMO_BUSCADOR = 8

/** Un .zip con el Excel aprobado de cada universidad, con el nombre de la universidad. */
async function descargarAprobadas(filas: readonly FilaAvance[], periodo: Periodo) {
  const partes: [string, Uint8Array<ArrayBuffer>][] = []
  for (const { cuenta, entrega, estado } of filas) {
    if (!entrega || estado !== 'aprobada') continue
    const contenido = await servicio.archivoDe(entrega.id)
    partes.push([`${limpiar(cuenta.nombre).replace(/[\\/:*?"<>|]+/g, '-')}.xlsx`, new Uint8Array(await contenido.arrayBuffer())])
  }
  descargar(crearZip(partes, new Date()), `aprobadas-${periodo.nombre.replace(/[^\p{L}\p{N}-]+/gu, '-')}.zip`, 'application/zip')
}

/** Una parte por universidad, del color de su estado. Los filtros, justo debajo, dicen qué es cada color y cuántas hay. */
function Avance({ filas }: { filas: readonly FilaAvance[] }) {
  const entregaron = filas.filter((f) => f.entrega).length
  return (
    <div className="psn-avance">
      <p>
        <strong>
          {entregaron} de {filas.length}
        </strong>{' '}
        {filas.length === 1 ? 'universidad ha entregado' : 'universidades han entregado'}
      </p>
      <div className="psn-avance__barra" aria-hidden="true">
        {filas.map(({ cuenta, estado }) => (
          <span key={cuenta.id} className={`psn-tono psn-tono--${estado}`} />
        ))}
      </div>
    </div>
  )
}

export default function PaginaEntregas() {
  const datos = useConsulta(consultarTodo)
  const [parametros, setParametros] = useSearchParams()
  const [buscado, setBuscado] = useState('')
  const [panel, setPanel] = useState<'cambiar' | 'abrir' | null>(null)
  const { enCurso, error, ejecutar } = useAccion()
  if (datos.estado !== 'listo') return <Espera consulta={datos} />

  const { periodos, cuentas, entregas } = datos.datos
  const vigente = periodos[0]
  const periodo = periodos.find((p) => p.nombre === parametros.get('periodo')) ?? vigente
  const filas = avanceDe(periodo, cuentas, entregas)
  const filtro = ESTADOS_EN_ORDEN.find((estado) => estado === parametros.get('estado')) ?? null
  const visibles = filas.filter((f) => (!filtro || f.estado === filtro) && plegar(f.cuenta.nombre).includes(plegar(buscado)))
  const cuantas = (estado: EstadoUniversidad) => filas.filter((f) => f.estado === estado).length
  const siguiente = filas.find((f) => f.estado === 'en-revision')?.entrega

  function poner(clave: string, valor: string | null) {
    setParametros(
      (antes) => {
        if (valor === null) antes.delete(clave)
        else antes.set(clave, valor)
        return antes
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return (
    <>
      <Encabezado
        titulo={`Entregas del periodo ${periodo.nombre}`}
        bajada={
          <>
            {textoDelCierre(periodo)}{' '}
            {periodo === vigente && panel === null ? (
              <span className="psn-enlaces">
                <button type="button" className="psn-enlace" onClick={() => setPanel('cambiar')}>
                  Cambiar el cierre
                </button>
                <button type="button" className="psn-enlace" onClick={() => setPanel('abrir')}>
                  Abrir otro periodo
                </button>
              </span>
            ) : null}
          </>
        }
      >
        {siguiente ? (
          <Link className="psn-boton" to={RUTAS.entrega(siguiente.id)}>
            Revisar la siguiente
          </Link>
        ) : null}
        {cuantas('aprobada') > 0 ? (
          <button
            type="button"
            className="psn-boton psn-boton--secundario"
            aria-disabled={enCurso || undefined}
            onClick={() => void ejecutar(() => descargarAprobadas(filas, periodo))}
          >
            <Icono nombre="descargar" />
            {enCurso ? 'Preparando…' : 'Descargar las aprobadas'}
          </button>
        ) : null}
      </Encabezado>
      {error ? (
        <div className="psn-aviso psn-aviso--mal" role="alert">
          <p>{error}</p>
        </div>
      ) : null}
      {panel ? <PanelPeriodo key={panel} modo={panel} vigente={vigente} porRevisar={cuantas('en-revision')} alCerrar={() => setPanel(null)} /> : null}
      <section className="psn-panel" aria-label="Universidades">
        {filas.length > 0 ? <Avance filas={filas} /> : null}
        <div className="psn-barra">
          <div className="psn-filtros" role="group" aria-label="Filtrar por estado">
            <button type="button" aria-pressed={filtro === null} onClick={() => poner('estado', null)}>
              Todas <span>{filas.length}</span>
            </button>
            {ESTADOS_EN_ORDEN.map((estado) => (
              <button key={estado} type="button" aria-pressed={filtro === estado} onClick={() => poner('estado', estado)}>
                <i className={`psn-tono psn-tono--${estado}`} aria-hidden="true" />
                {FILTROS[estado]} <span>{cuantas(estado)}</span>
              </button>
            ))}
          </div>
          <div className="psn-barra__fin">
            {filas.length >= MINIMO_BUSCADOR ? (
              <label className="psn-buscar">
                <span className="psn-oculto">Buscar una universidad</span>
                <Icono nombre="buscar" tamano={18} />
                <input
                  className="psn-control"
                  type="search"
                  placeholder="Buscar"
                  value={buscado}
                  onChange={(e) => setBuscado(e.target.value)}
                />
              </label>
            ) : null}
            {periodos.length > 1 ? (
              <label className="psn-elegir">
                <span>Periodo</span>
                <select
                  className="psn-control"
                  value={periodo.nombre}
                  onChange={(e) => poner('periodo', e.target.value === vigente.nombre ? null : e.target.value)}
                >
                  {periodos.map((p) => (
                    <option key={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
        </div>
        {visibles.length > 0 ? (
          <table className="psn-tabla psn-tabla--apilable psn-tabla--estados">
            <thead>
              <tr>
                <th scope="col">Universidad</th>
                <th scope="col">Archivo</th>
                <th scope="col">Enviado</th>
                <th scope="col">Estado</th>
                <td />
              </tr>
            </thead>
            <tbody>
              {visibles.map(({ cuenta, entrega, estado }) => (
                <tr key={cuenta.id}>
                  <td className="psn-tabla__titulo">{cuenta.nombre}</td>
                  <td className={entrega ? 'psn-tabla__archivo' : undefined}>
                    {entrega ? (
                      <>
                        {entrega.archivo}
                        <span className="psn-tabla__nota">{contar(entrega.filas, 'fila')}</span>
                      </>
                    ) : null}
                  </td>
                  <td className="psn-tabla__fecha" data-rotulo={entrega ? 'Enviado' : undefined}>{entrega ? escribirMomento(entrega.enviada) : null}</td>
                  <td className="psn-tabla__estado">
                    <Estado estado={estado} />
                  </td>
                  <td className="psn-tabla__acciones">
                    {entrega ? (
                      <Link className="psn-boton psn-boton--secundario psn-boton--chico" to={RUTAS.entrega(entrega.id)}>
                        {estado === 'en-revision' ? 'Revisar' : 'Ver'}
                        <span className="psn-oculto"> la entrega de {cuenta.nombre}</span>
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="psn-vacio">
            {filas.length === 0 ? (
              <>
                <h2>Todavía no hay universidades</h2>
                <p>Crea la cuenta de cada una para que pueda ingresar y entregar su archivo.</p>
                <Link className="psn-boton" to={RUTAS.cuentas}>
                  Ir a las cuentas
                </Link>
              </>
            ) : (
              <>
                <p>Ninguna universidad {buscado ? `se llama «${limpiar(buscado)}» en esta lista` : 'está en este estado'}.</p>
                <button
                  type="button"
                  className="psn-boton psn-boton--secundario psn-boton--chico"
                  onClick={() => {
                    setBuscado('')
                    poner('estado', null)
                  }}
                >
                  Ver todas
                </button>
              </>
            )}
          </div>
        )}
      </section>
    </>
  )
}
