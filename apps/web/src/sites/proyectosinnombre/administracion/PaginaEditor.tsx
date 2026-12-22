/**
 * La plantilla, editada desde la página: qué columnas trae el Excel y con qué
 * regla. Se trabaja sobre un borrador y nada cambia para las universidades
 * hasta publicarlo como una versión nueva.
 */
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useBlocker } from 'react-router'
import { momentoEnFrase } from '../datos/periodos'
import { servicio } from '../datos/servicio'
import { crearPlantilla, nombreDePlantilla } from '../plantilla/crearPlantilla'
import { LIMITES, normalizarColumnas, problemasDePlantilla, type Columna, type Plantilla } from '../plantilla/plantilla'
import { letraDeColumna } from '../excel/fechas'
import BotonPlantilla from '../ui/BotonPlantilla'
import { useAccion, useConsulta } from '../ui/datos'
import { descargar } from '../ui/descargar'
import Encabezado from '../ui/Encabezado'
import Espera from '../ui/Espera'
import Icono from '../ui/Icono'
import { conPunto, contar } from '../ui/textos'
import EditorColumna from './EditorColumna'

let consecutivo = 0

/** Identidad para una columna nueva, que no choca con las publicadas. */
function columnaNueva(): Columna {
  return { id: `nueva-${Date.now().toString(36)}-${consecutivo++}`, nombre: '', obligatoria: true, tipo: 'texto', sinRepetir: false }
}

const sinCambios = (borrador: readonly Columna[], publicada: Plantilla) =>
  JSON.stringify(normalizarColumnas(borrador)) === JSON.stringify(publicada.columnas)

/** Enfoca y deja a la vista: la barra del borrador tapa lo que queda al final de la ventana. */
function enfocar(elemento: HTMLElement | null | undefined) {
  elemento?.focus({ preventScroll: true })
  elemento?.scrollIntoView({ block: 'nearest' })
}

/** Antes de perder el borrador. Recibe el foco: la salida se pidió lejos de aquí. */
function AvisoDeSalida({ alSeguir, alSalir }: { alSeguir: () => void; alSalir: () => void }) {
  const seguir = useRef<HTMLButtonElement>(null)
  useEffect(() => seguir.current?.focus({ preventScroll: true }), [])
  return (
    <>
      <p role="alert">
        <strong>Tienes cambios sin publicar.</strong> Si sales ahora se pierden.
      </p>
      <div className="psn-acciones">
        <button ref={seguir} type="button" className="psn-boton" onClick={alSeguir}>
          Seguir editando
        </button>
        <button type="button" className="psn-boton psn-boton--secundario" onClick={alSalir}>
          Salir sin publicar
        </button>
      </div>
    </>
  )
}

/** El segundo clic de un doble clic cae en el botón que acaba de aparecer ahí, y no cuenta. */
const conUnClic = (accion: () => void) => (evento: MouseEvent) => {
  if (evento.detail < 2) accion()
}

/** Reemplaza al botón que se pulsó, así que recibe el foco. */
function Deshacer({ describe, alDeshacer }: { describe: string; alDeshacer: () => void }) {
  const boton = useRef<HTMLButtonElement>(null)
  useEffect(() => enfocar(boton.current), [])
  return (
    <button
      ref={boton}
      type="button"
      className="psn-boton psn-boton--secundario psn-boton--chico"
      aria-describedby={describe}
      onClick={conUnClic(alDeshacer)}
    >
      Deshacer
    </button>
  )
}

/** En el puesto de la columna que se quitó, con cómo devolverla. */
function Quitada({ nombre, alDevolver }: { nombre: string; alDevolver: () => void }) {
  return (
    <li className="psn-editor__quitada">
      <p id="psn-quitada">
        {nombre ? (
          <>
            Quitaste <strong>{nombre}</strong> con sus reglas.
          </>
        ) : (
          'Quitaste una columna sin título.'
        )}
      </p>
      <Deshacer describe="psn-quitada" alDeshacer={alDevolver} />
    </li>
  )
}

/** En la barra del borrador que se descartó, con cómo recuperarlo. */
function Descartado({ alRecuperar }: { alRecuperar: () => void }) {
  return (
    <>
      <p id="psn-descartado">Descartaste los cambios. La plantilla sigue como estaba.</p>
      <Deshacer describe="psn-descartado" alDeshacer={alRecuperar} />
    </>
  )
}

function Editor({ plantilla }: { plantilla: Plantilla }) {
  const [borrador, setBorrador] = useState<Columna[] | null>(null)
  const [intento, setIntento] = useState(false)
  /** La última columna que se quitó y el último borrador que se descartó: los dos se pueden devolver. */
  const [quitada, setQuitada] = useState<{ columna: Columna; indice: number } | null>(null)
  const [descartado, setDescartado] = useState<Columna[] | null>(null)
  /** Para el lector de pantalla: qué pasó al mover o descartar. */
  const [aviso, setAviso] = useState('')
  const [publicada, setPublicada] = useState<number | null>(null)
  const { enCurso, error, ejecutar } = useAccion()
  const lista = useRef<HTMLOListElement>(null)
  const confirmacion = useRef<HTMLDivElement>(null)

  const columnas = borrador ?? plantilla.columnas
  const cambio = borrador !== null && !sinCambios(borrador, plantilla)
  const problemas = intento ? problemasDePlantilla(columnas) : []
  const generales = problemas.filter((p) => p.columnaId === null)
  const siguiente = plantilla.version + 1
  const bloqueo = useBlocker(cambio)

  useEffect(() => {
    if (!cambio) return
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault()
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [cambio])

  // Se publica desde el final de la página y la confirmación sale arriba.
  useEffect(() => {
    if (publicada === null) return
    confirmacion.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [publicada])

  function editar(nuevas: Columna[]) {
    setBorrador(nuevas)
    setPublicada(null)
    setDescartado(null)
  }

  /** Después de pintar, el cursor queda en el título de esa columna. */
  function escribirEn({ id }: Columna) {
    requestAnimationFrame(() => enfocar(lista.current?.querySelector<HTMLInputElement>(`#columna-${id} input`)))
  }

  function mover(indice: number, paso: -1 | 1) {
    const nuevas = [...columnas]
    const [columna] = nuevas.splice(indice, 1)
    nuevas.splice(indice + paso, 0, columna)
    editar(nuevas)
    setAviso(`${columna.nombre || 'La columna'} queda en la columna ${letraDeColumna(indice + paso)}.`)
  }

  function quitar(indice: number) {
    editar(columnas.filter((_, i) => i !== indice))
    setQuitada({ columna: columnas[indice], indice })
  }

  function devolver({ columna, indice }: { columna: Columna; indice: number }) {
    editar([...columnas.slice(0, indice), columna, ...columnas.slice(indice)])
    setQuitada(null)
    escribirEn(columna)
  }

  function sumar() {
    const nueva = columnaNueva()
    editar([...columnas, nueva])
    escribirEn(nueva)
  }

  function descartar() {
    setDescartado(borrador)
    setBorrador(null)
    setIntento(false)
    setQuitada(null)
    setAviso('Descartaste los cambios.')
  }

  /** Si algo impide usar la plantilla, lo muestra y va a la primera columna con problema. */
  function revisar(): boolean {
    const [primero] = problemasDePlantilla(columnas)
    setIntento(true)
    if (!primero) return true
    if (primero.columnaId) {
      const fila = document.getElementById(`columna-${primero.columnaId}`)
      fila?.scrollIntoView({ block: 'center' })
      fila?.querySelector('input')?.focus({ preventScroll: true })
    }
    return false
  }

  async function publicar() {
    if (!revisar()) return
    await ejecutar(async () => {
      const nueva = await servicio.publicarPlantilla(columnas)
      setBorrador(null)
      setIntento(false)
      setQuitada(null)
      setPublicada(nueva.version)
    })
  }

  const filas = columnas.map((columna, i) => (
    <EditorColumna
      key={columna.id}
      columna={columna}
      indice={i}
      cuantas={columnas.length}
      errores={problemas.filter((p) => p.columnaId === columna.id).map((p) => p.mensaje)}
      alCambiar={(nueva) => editar(columnas.map((c) => (c.id === nueva.id ? nueva : c)))}
      alMover={(paso) => mover(i, paso)}
      alQuitar={() => quitar(i)}
    />
  ))
  if (quitada) {
    const { columna, indice } = quitada
    filas.splice(indice, 0, <Quitada key={`quitada-${columna.id}`} nombre={columna.nombre} alDevolver={() => devolver(quitada)} />)
  }

  return (
    <>
      <Encabezado
        titulo="Plantilla"
        bajada="Define qué columnas trae el archivo y la regla de cada una. Con esto se arma el Excel que descargan las universidades y se revisa el que suben."
      >
        <BotonPlantilla plantilla={plantilla} />
      </Encabezado>
      {publicada !== null ? (
        <div ref={confirmacion} className="psn-aviso psn-aviso--bien" tabIndex={-1}>
          <Icono nombre="check" />
          <p>
            Publicaste la versión {publicada}. Desde ahora los archivos se revisan con ella; avísales a las universidades que
            descarguen la plantilla otra vez.
          </p>
        </div>
      ) : null}
      <section className="psn-panel" aria-labelledby="psn-columnas">
        <div className="psn-panel__cabeza">
          <div>
            <h2 id="psn-columnas">{contar(columnas.length, 'columna')}</h2>
            <p>
              {conPunto(`Versión ${plantilla.version}, publicada ${momentoEnFrase(plantilla.publicada)}`)}
              {cambio ? ' Estás editando un borrador.' : ''}
            </p>
          </div>
        </div>
        {/* Al pasar con Tab, el navegador solo asegura el cursor: una lista de opciones puede quedar bajo la barra. */}
        <ol
          ref={lista}
          className="psn-editor"
          onKeyUp={({ key, target }) => (key === 'Tab' && target instanceof HTMLElement ? enfocar(target) : undefined)}
        >
          {filas}
        </ol>
        <div className="psn-panel__pie">
          <button
            type="button"
            className="psn-boton psn-boton--secundario"
            disabled={columnas.length >= LIMITES.columnas}
            onClick={sumar}
          >
            <Icono nombre="mas" />
            Agregar una columna
          </button>
        </div>
        <p className="psn-oculto" role="status">
          {aviso}
        </p>
      </section>
      {cambio || descartado ? (
        // Al deshacer o seguir editando el foco queda en la barra (marco/foco.ts), no en «Publicar».
        <section
          className={bloqueo.state === 'blocked' ? 'psn-publicar psn-publicar--salida' : 'psn-publicar'}
          aria-label="Borrador"
          tabIndex={-1}
        >
          {descartado ? (
            <Descartado alRecuperar={() => editar(descartado)} />
          ) : bloqueo.state === 'blocked' ? (
            <AvisoDeSalida alSeguir={() => bloqueo.reset()} alSalir={() => bloqueo.proceed()} />
          ) : (
            <>
              {error || generales.length > 0 ? (
                <p className="psn-campo__error" role="alert">
                  {error ?? generales.map((g) => g.mensaje).join(' ')}
                </p>
              ) : (
                <p>Los archivos que ya entregaron no cambian. Los que lleguen después se revisan con la versión {siguiente}.</p>
              )}
              <div className="psn-acciones">
                <button type="button" className="psn-boton" aria-disabled={enCurso || undefined} onClick={() => void publicar()}>
                  Publicar la versión {siguiente}
                </button>
                <button
                  type="button"
                  className="psn-boton psn-boton--secundario"
                  onClick={() => {
                    if (!revisar()) return
                    const prueba = { version: siguiente, publicada: '', columnas: normalizarColumnas(columnas) }
                    descargar(crearPlantilla(prueba), nombreDePlantilla(prueba, 'borrador'))
                  }}
                >
                  Verla en Excel
                </button>
                <button type="button" className="psn-enlace" onClick={conUnClic(descartar)}>
                  Descartar los cambios
                </button>
              </div>
            </>
          )}
        </section>
      ) : null}
    </>
  )
}

export default function PaginaEditor() {
  const plantilla = useConsulta(servicio.plantilla)
  if (plantilla.estado !== 'listo') return <Espera consulta={plantilla} />
  return <Editor plantilla={plantilla.datos} />
}
