import { useCallback, useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from 'react'
import { Link, useParams } from 'react-router'
import { MAX_COMENTARIO, type Entrega } from '../datos/contrato'
import { escribirMomento, momentoEnFrase, vigentes } from '../datos/periodos'
import { servicio } from '../datos/servicio'
import type { Plantilla } from '../plantilla/plantilla'
import { leerMuestra } from '../plantilla/revisar'
import { RUTAS } from '../proyecto'
import BotonArchivo from '../ui/BotonArchivo'
import Campo from '../ui/Campo'
import { useAccion, useConsulta } from '../ui/datos'
import Encabezado from '../ui/Encabezado'
import Espera from '../ui/Espera'
import Estado from '../ui/Estado'
import FichaColumna from '../ui/FichaColumna'
import { conPunto, contar } from '../ui/textos'
import { avanceDe, consultarTodo } from './avance'

const FILAS_A_LA_VISTA = 50

/** Se desliza hacia los lados; mientras queden columnas sin ver, el borde derecho lleva una sombra. */
function Hoja({ children }: { children: ReactNode }) {
  const hoja = useRef<HTMLDivElement>(null)
  const rollo = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const [marco, elemento] = [hoja.current, rollo.current]
    if (!marco || !elemento) return
    const medir = () => {
      marco.toggleAttribute('data-sigue', elemento.scrollWidth - elemento.clientWidth - elemento.scrollLeft > 8)
      // Lo que ocupan las barras de desplazamiento (en Windows), para no taparlas.
      marco.style.setProperty('--psn-barra-lado', `${elemento.offsetWidth - elemento.clientWidth}px`)
      marco.style.setProperty('--psn-barra-abajo', `${elemento.offsetHeight - elemento.clientHeight}px`)
    }
    medir()
    elemento.addEventListener('scroll', medir, { passive: true })
    window.addEventListener('resize', medir)
    return () => {
      elemento.removeEventListener('scroll', medir)
      window.removeEventListener('resize', medir)
    }
  }, [])
  return (
    <div ref={hoja} className="psn-hoja">
      <div ref={rollo} className="psn-hoja__rollo" tabIndex={0} role="region" aria-label="Filas del archivo">
        {children}
      </div>
    </div>
  )
}

/** Las primeras filas del archivo, como en la hoja de Excel. */
function VistaPrevia({ entrega, plantilla }: { entrega: Entrega; plantilla: Plantilla }) {
  const { columnas } = plantilla
  const consultar = useCallback(
    async () => leerMuestra(await servicio.archivoDe(entrega.id), columnas.length, FILAS_A_LA_VISTA),
    [entrega.id, columnas.length],
  )
  const muestra = useConsulta(consultar)
  return (
    <section className="psn-panel" aria-labelledby="psn-previa">
      <div className="psn-panel__cabeza">
        <div>
          <h2 id="psn-previa">Lo que trae el archivo</h2>
          <p>
            {muestra.estado === 'listo' && muestra.datos.total > FILAS_A_LA_VISTA
              ? `Las primeras ${FILAS_A_LA_VISTA} de ${contar(muestra.datos.total, 'fila')}. Descárgalo para ver el resto.`
              : `${contar(entrega.filas, 'fila')}. Cumple la versión ${plantilla.version} de la plantilla.`}
          </p>
        </div>
        <BotonArchivo entrega={entrega} texto="Descargar el Excel" />
      </div>
      {muestra.estado !== 'listo' ? (
        <div className="psn-panel__relleno">
          <Espera consulta={muestra} />
        </div>
      ) : (
        <Hoja>
          <table>
            <thead>
              <tr>
                <td />
                {columnas.map((columna, i) => (
                  <th key={columna.id} scope="col" className={columna.tipo === 'numero' ? 'psn-hoja__numero' : undefined}>
                    <span className="psn-con-ficha">
                      <FichaColumna indice={i} tipo={columna.tipo} />
                      {columna.nombre}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {muestra.datos.filas.map(({ numero, valores }) => (
                <tr key={numero}>
                  <th scope="row">{numero}</th>
                  {valores.map((valor, i) => (
                    <td key={columnas[i].id} className={columnas[i].tipo === 'numero' ? 'psn-hoja__numero' : undefined}>
                      {valor}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Hoja>
      )}
    </section>
  )
}

/** Comentario obligatorio para devolver: sin él la universidad no sabría qué corregir. */
function FormularioDevolver({ entrega, alDevolver, alCerrar }: { entrega: Entrega; alDevolver: () => void; alCerrar: () => void }) {
  const [comentario, setComentario] = useState('')
  const [falta, setFalta] = useState(false)
  const { enCurso, error, ejecutar } = useAccion()
  const formulario = useRef<HTMLFormElement>(null)
  const enfocar = () => formulario.current?.querySelector('textarea')?.focus()
  useEffect(enfocar, [])

  async function devolver(evento: SyntheticEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!comentario.trim()) {
      setFalta(true)
      enfocar()
      return
    }
    if (!(await ejecutar(() => servicio.devolver(entrega.id, comentario)))) return
    alDevolver()
    alCerrar()
  }

  return (
    <form ref={formulario} className="psn-panel psn-decision" noValidate onSubmit={(e) => void devolver(e)}>
      <Campo
        etiqueta="¿Qué debe corregir la universidad?"
        ayuda="Lo lee tal como lo escribas. Di la columna o las filas para que lo encuentre rápido."
        error={error ?? (falta && !comentario.trim() ? 'Escribe qué debe corregir.' : null)}
      >
        {(control) => (
          <textarea
            {...control}
            className="psn-control"
            maxLength={MAX_COMENTARIO}
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
          />
        )}
      </Campo>
      <div className="psn-acciones">
        <button type="submit" className="psn-boton" aria-disabled={enCurso || undefined}>
          Devolver la entrega
        </button>
        <button type="button" className="psn-boton psn-boton--secundario" onClick={alCerrar}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

/** Lo que ya se le respondió a la universidad, con cómo deshacerlo. */
function Decision({
  entrega,
  siguiente,
  recienTomada,
  alDeshacer,
}: {
  entrega: Entrega
  siguiente: Entrega | null
  recienTomada: boolean
  alDeshacer: () => void
}) {
  const { enCurso, error, ejecutar } = useAccion()
  const seccion = useRef<HTMLElement>(null)
  useEffect(() => {
    if (recienTomada) seccion.current?.focus()
  }, [recienTomada])
  return (
    <section ref={seccion} className={`psn-actual psn-actual--${entrega.estado}`} aria-label="Respuesta" tabIndex={-1}>
      <Estado estado={entrega.estado} />
      <p className="psn-actual__texto">
        {entrega.decidida ? `${conPunto(`Desde ${momentoEnFrase(entrega.decidida)}`)} ` : ''}
        {entrega.estado === 'aprobada' ? 'La universidad ya lo ve en su cuenta.' : 'La universidad ve este comentario y puede enviar otro archivo.'}
      </p>
      {entrega.comentario ? (
        <p className="psn-comentario">
          <strong>Lo que le pediste corregir</strong>
          {entrega.comentario}
        </p>
      ) : null}
      <div className="psn-acciones">
        <button
          type="button"
          className="psn-boton psn-boton--secundario psn-boton--chico"
          aria-disabled={enCurso || undefined}
          onClick={async () => {
            if (await ejecutar(() => servicio.volverARevisar(entrega.id))) alDeshacer()
          }}
        >
          Deshacer
        </button>
        {siguiente ? (
          <Link className="psn-boton psn-boton--chico" to={RUTAS.entrega(siguiente.id)}>
            Revisar la siguiente
          </Link>
        ) : null}
      </div>
      {error ? (
        <p className="psn-campo__error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  )
}

function Revision({ id }: { id: string }) {
  const consultar = useCallback(async () => {
    const todo = await consultarTodo()
    const entrega = todo.entregas.find((e) => e.id === id)
    return { ...todo, entrega, plantilla: entrega ? await servicio.plantilla(entrega.versionPlantilla) : null }
  }, [id])
  const datos = useConsulta(consultar)
  const [devolviendo, setDevolviendo] = useState(false)
  const [decidio, setDecidio] = useState(false)
  const { enCurso, error, ejecutar } = useAccion()
  if (datos.estado !== 'listo') return <Espera consulta={datos} />

  const { periodos, cuentas, entregas, entrega, plantilla } = datos.datos
  const periodo = periodos.find((p) => p.id === entrega?.periodoId)
  const cuenta = cuentas.find((c) => c.id === entrega?.cuentaId)
  const volver = { a: RUTAS.inicio, texto: 'Entregas' }
  if (!entrega || !plantilla || !periodo || !cuenta) {
    return <Encabezado volver={volver} titulo="No encontramos esa entrega" bajada="Quizá se borró al empezar de cero o el enlace está incompleto." />
  }

  const vigente = vigentes(entregas, periodo.id).get(cuenta.id)
  const reemplazada = vigente && vigente.id !== entrega.id ? vigente : null
  const anteriores = entregas.filter((e) => e.periodoId === periodo.id && e.cuentaId === cuenta.id && e.numero < entrega.numero)
  const siguiente = avanceDe(periodo, cuentas, entregas).find((f) => f.estado === 'en-revision' && f.entrega?.id !== entrega.id)
  const porDecidir = entrega.estado === 'en-revision' && !reemplazada

  async function aprobar({ id }: Entrega) {
    if (await ejecutar(() => servicio.aprobar(id))) setDecidio(true)
  }

  return (
    <>
      <Encabezado
        volver={volver}
        titulo={cuenta.nombre}
        bajada={`${entrega.archivo}, ${contar(entrega.filas, 'fila')}. Enviado ${momentoEnFrase(entrega.enviada)} para el periodo ${periodo.nombre}.`}
      >
        {porDecidir && !devolviendo ? (
          <>
            <button type="button" className="psn-boton" aria-disabled={enCurso || undefined} onClick={() => void aprobar(entrega)}>
              Aprobar
            </button>
            <button type="button" className="psn-boton psn-boton--secundario" onClick={() => setDevolviendo(true)}>
              Devolver para corregir
            </button>
          </>
        ) : null}
      </Encabezado>
      {error ? (
        <div className="psn-aviso psn-aviso--mal" role="alert">
          <p>{error}</p>
        </div>
      ) : null}
      {porDecidir && devolviendo ? <FormularioDevolver entrega={entrega} alDevolver={() => setDecidio(true)} alCerrar={() => setDevolviendo(false)} /> : null}
      {reemplazada ? (
        <div className="psn-aviso">
          <p>{conPunto(`Esta entrega ya no cuenta: ${cuenta.nombre} envió otro archivo ${momentoEnFrase(reemplazada.enviada)}`)}</p>
          <Link className="psn-boton psn-boton--secundario psn-boton--chico" to={RUTAS.entrega(reemplazada.id)}>
            Ver el más reciente
          </Link>
        </div>
      ) : null}
      {!porDecidir && !reemplazada ? (
        <Decision entrega={entrega} siguiente={siguiente?.entrega ?? null} recienTomada={decidio} alDeshacer={() => setDecidio(false)} />
      ) : null}
      <VistaPrevia entrega={entrega} plantilla={plantilla} />
      {anteriores.length > 0 ? (
        <section className="psn-panel" aria-labelledby="psn-anteriores">
          <div className="psn-panel__cabeza">
            <h2 id="psn-anteriores">Lo que envió antes en este periodo</h2>
          </div>
          <table className="psn-tabla psn-tabla--apilable">
            <thead>
              <tr>
                <th scope="col">Archivo</th>
                <th scope="col">Enviado</th>
                <th scope="col">Respuesta</th>
                <td />
              </tr>
            </thead>
            <tbody>
              {anteriores.map((anterior) => (
                <tr key={anterior.id}>
                  <td className="psn-tabla__archivo">
                    <span className="psn-tabla__titulo">{anterior.archivo}</span>
                    <span className="psn-tabla__nota">{contar(anterior.filas, 'fila')}</span>
                  </td>
                  <td className="psn-tabla__fecha" data-rotulo="Enviado">{escribirMomento(anterior.enviada)}</td>
                  <td>{anterior.comentario ?? (anterior.estado === 'aprobada' ? 'Aprobada' : 'La reemplazó sin respuesta')}</td>
                  <td className="psn-tabla__acciones">
                    <Link className="psn-boton psn-boton--secundario psn-boton--chico" to={RUTAS.entrega(anterior.id)}>
                      Ver
                      <span className="psn-oculto"> {anterior.archivo}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
    </>
  )
}

export default function PaginaRevision() {
  const { id = '' } = useParams()
  // Otra entrega empieza de nuevo: sin comentario a medias ni errores de la anterior.
  return <Revision key={id} id={id} />
}
