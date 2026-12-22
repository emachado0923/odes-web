/**
 * Lo primero que ve la universidad: soltar el archivo, saber si cumple la
 * plantilla y enviarlo. La revisión ocurre en el navegador al soltarlo; el
 * servicio la repite antes de recibir la entrega.
 */
import { useEffect, useRef, useState } from 'react'
import { ErrorServicio, type Entrega, type Periodo } from '../datos/contrato'
import { archivoDePrueba } from '../datos/ejemplo'
import { escribirDia, estaAbierto, momentoEnFrase, textoDelCierre, vigentes } from '../datos/periodos'
import { demostracion, servicio } from '../datos/servicio'
import { MAX_MB, NO_SE_PUDO_LEER } from '../plantilla/no-abre'
import type { Plantilla } from '../plantilla/plantilla'
import { revisarArchivo, type Revision } from '../plantilla/revisar'
import BotonPlantilla from '../ui/BotonPlantilla'
import { mensajeDe, useConsulta } from '../ui/datos'
import Encabezado from '../ui/Encabezado'
import Espera from '../ui/Espera'
import Icono from '../ui/Icono'
import { useTactil } from '../ui/tactil'
import { conPunto, contar } from '../ui/textos'
import { useArrastre } from './arrastre'
import EntregaActual from './EntregaActual'
import Resultado, { Columnas } from './Resultado'

/** Dónde va el archivo que se soltó. */
type Paso =
  | { paso: 'espera' }
  | { paso: 'revisando'; archivo: File }
  /** `vez` distingue dos revisiones seguidas, aunque sean del mismo archivo. */
  | { paso: 'revisado'; archivo: File; revision: Revision; vez: number }
  | { paso: 'enviando'; archivo: File; filas: number }

/** Los formatos que no sirven también se dejan elegir: así se explica cómo convertirlos. */
const SE_PUEDEN_ELEGIR = '.xlsx,.xlsm,.xls,.xlsb,.ods,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

const VARIOS = (cuantos: number): Revision => ({
  resultado: 'no-abre',
  titulo: `Soltaste ${cuantos} archivos y la entrega es uno solo`,
  arreglo: 'Junta los datos en un mismo archivo, uno debajo del otro, y suelta ese.',
})

interface PropsZona {
  plantilla: Plantilla
  periodo: Periodo
  /** La entrega vigente en este periodo, si ya envió alguna. */
  actual: Entrega | undefined
  alEnviar: (entregaId: string) => void
}

/** Qué invita a hacer la zona, según lo que la universidad ya envió. `verbo`: suelta o sube. */
function invitacion(actual: Entrega | undefined, verbo: string): [titulo: string, texto: string] {
  const Verbo = verbo[0].toUpperCase() + verbo.slice(1)
  switch (actual?.estado) {
    case undefined:
      return [`${Verbo} aquí tu archivo de Excel`, 'Debe ser la plantilla con tus datos. La revisamos al momento y solo se envía cuando tú lo digas.']
    case 'devuelta':
      return [`${Verbo} aquí el archivo corregido`, 'Lo revisamos al momento y solo se envía cuando tú lo digas.']
    case 'aprobada':
      return ['¿Algo cambió?', `${Verbo} aquí otro archivo: reemplaza al aprobado y se revisa de nuevo.`]
    case 'en-revision':
      return ['¿Algo cambió?', `${Verbo} aquí otro archivo: reemplaza al que ya enviaste.`]
  }
}

function Zona({ plantilla, periodo, actual, alEnviar }: PropsZona) {
  const [estado, setEstado] = useState<Paso>({ paso: 'espera' })
  const [fallo, setFallo] = useState<string | null>(null)
  const selector = useRef<HTMLInputElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  /** Cada archivo soltado; si llega otro antes de terminar, manda el último. */
  const turno = useRef(0)

  const tactil = useTactil()
  const abierto = estaAbierto(periodo)
  const ocupada = estado.paso === 'revisando' || estado.paso === 'enviando'
  const encima = useArrastre(abierto && !ocupada, recibir)
  const conErrores = estado.paso === 'revisado' && estado.revision.resultado !== 'cumple' ? estado.revision : null
  /** Ya envió y no le devolvieron nada: no hay nada que hacer, y la zona se ofrece sin insistir. */
  const alDia = actual !== undefined && actual.estado !== 'devuelta'
  const discreta = alDia && (!abierto || estado.paso === 'espera' || estado.paso === 'revisando')

  useEffect(() => () => void turno.current++, [])

  // Al cumplir, el foco va al título de la zona, que dice qué pasó y qué falta.
  useEffect(() => {
    if (estado.paso === 'revisado' && estado.revision.resultado === 'cumple') titulo.current?.focus({ preventScroll: true })
  }, [estado])

  async function recibir(archivos: File[]) {
    const [archivo] = archivos
    const mio = ++turno.current
    setFallo(null)
    if (archivos.length > 1) {
      setEstado({ paso: 'revisado', archivo, revision: VARIOS(archivos.length), vez: mio })
      return
    }
    setEstado({ paso: 'revisando', archivo })
    // Un respiro para que se alcance a leer que se está revisando: sin él, la pantalla solo parpadea.
    const [revision] = await Promise.all([
      revisarArchivo(archivo, plantilla).catch((error: unknown): Revision => {
        console.error('[proyecto sin nombre] No se pudo revisar el archivo:', error)
        return { resultado: 'no-abre', ...NO_SE_PUDO_LEER }
      }),
      new Promise((listo) => setTimeout(listo, 500)),
    ])
    if (mio === turno.current) setEstado({ paso: 'revisado', archivo, revision, vez: mio })
  }

  async function enviar(archivo: File, filas: number) {
    setFallo(null)
    setEstado({ paso: 'enviando', archivo, filas })
    try {
      // Cuando llega la entrega nueva, la página arma otra zona, en espera.
      alEnviar((await servicio.entregar(archivo)).id)
    } catch (error) {
      // La plantilla pudo cambiar entre la revisión y el envío.
      const revision = error instanceof ErrorServicio && error.revision ? error.revision : ({ resultado: 'cumple', filas } as const)
      setEstado({ paso: 'revisado', archivo, revision, vez: ++turno.current })
      setFallo(mensajeDe(error))
    }
  }

  function contenido(): [titulo: string, texto: string] {
    if (!abierto) {
      const sigue = alDia ? 'Tu entrega ya no se puede reemplazar.' : `Si te falta ${actual ? 'corregirla' : 'entregar'}, pídele al Observatorio que lo amplíe.`
      return [`El periodo ${periodo.nombre} ya cerró`, `El plazo venció el ${escribirDia(periodo.cierra)}. ${sigue}`]
    }
    if (encima) return ['Suéltalo para revisarlo', 'Puedes soltarlo en cualquier parte de la página.']
    switch (estado.paso) {
      case 'revisando':
        return [`Revisando ${estado.archivo.name}`, 'Comparamos las columnas y cada celda con la plantilla.']
      case 'enviando':
        return [`Enviando ${estado.archivo.name}`, 'No cierres la página todavía.']
      case 'revisado':
        if (estado.revision.resultado === 'cumple') {
          const reemplaza = actual ? conPunto(` Reemplaza al que enviaste ${momentoEnFrase(actual.enviada)}`) : ''
          return [`${estado.archivo.name} cumple la plantilla`, `Revisamos ${contar(estado.revision.filas, 'fila')}. Solo falta enviarlo.${reemplaza}`]
        }
        return [
          `Corrige el archivo y ${tactil ? 'súbelo' : 'suéltalo'} otra vez`,
          !actual
            ? 'Todavía no se ha enviado nada.'
            : actual.estado === 'devuelta'
              ? 'Este no se envió: tu entrega sigue devuelta.'
              : 'Este no se envió: sigue contando el que ya entregaste.',
        ]
      case 'espera':
        return invitacion(actual, tactil ? 'sube' : 'suelta')
    }
  }

  const [encabezado, texto] = contenido()
  /** El archivo que cumple y solo falta enviar. */
  const listo = estado.paso === 'revisado' && estado.revision.resultado === 'cumple' ? { archivo: estado.archivo, filas: estado.revision.filas } : null
  const enCurso = listo ?? (estado.paso === 'enviando' ? estado : null)
  const variante = !abierto ? 'cerrada' : encima ? 'encima' : ocupada ? 'revisando' : listo ? 'bien' : 'espera'
  const tamano = discreta ? ' psn-zona--discreta' : conErrores || actual || !abierto ? ' psn-zona--baja' : ''
  const icono = variante === 'cerrada' ? 'reloj' : variante === 'bien' ? 'check' : 'subir'
  /** Elegir el archivo es lo que sigue: el botón es el principal y toda la zona responde al clic. */
  const invita = !listo && !discreta

  return (
    <>
      <section
        className={`psn-zona psn-zona--${variante}${tamano}`}
        aria-labelledby="psn-zona"
        aria-busy={ocupada}
      >
        <span className="psn-aro">
          <Icono nombre={icono} tamano={discreta ? 22 : 36} />
        </span>
        <div className="psn-zona__cuerpo">
          <div role="status">
            <h2 ref={titulo} id="psn-zona" tabIndex={-1}>
              {encabezado}
            </h2>
            <p>{texto}</p>
          </div>
          {fallo ? (
            <p className="psn-campo__error" role="alert">
              {fallo}
            </p>
          ) : null}
          {abierto && !ocupada ? (
            <div className="psn-acciones">
              {listo ? (
                <button type="button" className="psn-boton" onClick={() => void enviar(listo.archivo, listo.filas)}>
                  Enviar la entrega
                </button>
              ) : null}
              <button
                type="button"
                className={invita ? 'psn-boton psn-zona__elegir' : 'psn-boton psn-boton--secundario'}
                onClick={() => selector.current?.click()}
              >
                {invita ? 'Elegir archivo' : 'Elegir otro archivo'}
              </button>
              {invita ? <span className="psn-zona__limite">Excel (.xlsx), hasta {MAX_MB} MB</span> : null}
            </div>
          ) : null}
          <input
            ref={selector}
            type="file"
            hidden
            accept={SE_PUEDEN_ELEGIR}
            onChange={(evento) => {
              const archivos = [...(evento.target.files ?? [])]
              // Se vacía para poder elegir el mismo archivo después de corregirlo.
              evento.target.value = ''
              if (archivos.length > 0) void recibir(archivos)
            }}
          />
        </div>
      </section>
      {demostracion && abierto && !ocupada && !listo ? (
        <p className="psn-sin-excel">
          <span>¿Sin Excel a la mano? Prueba con</span>
          <button type="button" className="psn-enlace" onClick={() => void recibir([archivoDePrueba(plantilla, false)])}>
            un archivo correcto
          </button>
          <span>o con</span>
          <button type="button" className="psn-enlace" onClick={() => void recibir([archivoDePrueba(plantilla, true)])}>
            uno con errores
          </button>
        </p>
      ) : null}
      {conErrores && estado.paso === 'revisado' ? (
        <Resultado key={estado.vez} archivo={estado.archivo.name} revision={conErrores} plantilla={plantilla} periodo={periodo} />
      ) : (
        <Columnas plantilla={plantilla} cumplen={enCurso ? { archivo: enCurso.archivo.name, filas: enCurso.filas } : null} />
      )}
    </>
  )
}

async function consultar() {
  const [periodos, plantilla, entregas] = await Promise.all([servicio.periodos(), servicio.plantilla(), servicio.misEntregas()])
  const periodo = periodos[0]
  const [actual] = vigentes(entregas, periodo.id).values()
  return { periodo, plantilla, actual: actual as Entrega | undefined }
}

export default function PaginaEntrega() {
  const datos = useConsulta(consultar)
  const [recienEnviada, setRecienEnviada] = useState<string | null>(null)
  if (datos.estado !== 'listo') return <Espera consulta={datos} />
  const { periodo, plantilla, actual } = datos.datos
  return (
    <>
      <Encabezado titulo={`Entrega del periodo ${periodo.nombre}`} bajada={textoDelCierre(periodo)}>
        <BotonPlantilla plantilla={plantilla} periodo={periodo} />
      </Encabezado>
      {actual ? <EntregaActual entrega={actual} recien={actual.id === recienEnviada} /> : null}
      <Zona key={actual?.id} plantilla={plantilla} periodo={periodo} actual={actual} alEnviar={setRecienEnviada} />
    </>
  )
}
