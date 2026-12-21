/**
 * Figura 2 del documento (sección 3.6), interactiva: las siete etapas del ciclo
 * de vida del dato cuelgan de una órbita, como las del logo del Observatorio.
 * Eliges una etapa y el panel dice qué le pasa al dato, quién responde y qué
 * hace. Las etapas anteriores quedan rellenas (el camino ya recorrido) y la
 * elegida lleva el punto naranja: es donde está el dato.
 *
 * Es un juego de pestañas (role tablist/tab/tabpanel): flechas izquierda y
 * derecha, Inicio y Fin mueven la selección; los botones de anterior y
 * siguiente recorren el viaje en orden.
 *
 * Fuentes: etapas, qué ocurre y rol de cada una, sección 3.6 y Figura 2;
 * funciones de los roles, sección 3.8; correspondencia con las fases del
 * proceso estadístico, Tabla 5; «en la práctica», la sección que se cita en
 * cada etapa.
 */
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'

type Tono = 'marino' | 'cielo' | 'magenta'

interface Etapa {
  nombre: string
  /** Color de la caja de la etapa en la Figura 2 del documento. */
  tono: Tono
  rol: string
  pasa: ReactNode
  hace: ReactNode
  practica: ReactNode
  practicaFuente: string
  /** Fases del proceso estadístico que la Tabla 5 asocia a la etapa. */
  fases: string[]
}

const ETAPAS: readonly Etapa[] = [
  {
    nombre: 'Creación',
    tono: 'marino',
    rol: 'Productor del registro',
    pasa: (
      <>
        El dato nace. Una persona diligencia un formulario de inscripción o un funcionario registra una novedad en el
        sistema.
      </>
    ),
    hace: (
      <>
        Es la dependencia que origina los datos. Define el formulario y los controles de captura, y responde por que lo
        registrado sea veraz y esté completo.
      </>
    ),
    practica: (
      <>
        Los sistemas de captura incorporan reglas de validación, y los documentos de identidad se registran en un
        formato estándar, para que el error no entre desde el principio.
      </>
    ),
    practicaFuente: 'Sección 6.5',
    fases: ['Diseño', 'Construcción', 'Recolección o acopio'],
  },
  {
    nombre: 'Almacenamiento',
    tono: 'cielo',
    rol: 'Custodio',
    pasa: <>El dato se guarda en un sistema de información o en una base de datos.</>,
    hace: (
      <>
        Es el área que administra ese sistema o esa base. Garantiza que esté disponible y segura, hace las copias de
        respaldo y controla quién entra.
      </>
    ),
    practica: (
      <>
        Si alguien nuevo pide acceso a una base, el custodio aplica el procedimiento de autorización, pero quien decide
        si el acceso procede es el productor del registro, que sabe para qué se recogieron los datos.
      </>
    ),
    practicaFuente: 'Sección 3.8',
    fases: ['Construcción', 'Recolección o acopio'],
  },
  {
    nombre: 'Validación',
    tono: 'magenta',
    rol: 'Productor del registro y productor estadístico',
    pasa: <>El dato se revisa y se depura: se buscan valores imposibles, contradicciones y registros repetidos.</>,
    hace: (
      <>
        El productor estadístico detecta las inconsistencias al depurar. El productor del registro las corrige en la
        fuente, en el sistema donde nació el dato.
      </>
    ),
    practica: (
      <>
        Una regla de consistencia revisa, por ejemplo, que la fecha de certificación de un curso de Estud-IA sea
        posterior a la de matrícula. Otra verifica que una misma persona no aparezca dos veces.
      </>
    ),
    practicaFuente: 'Sección 10.8',
    fases: ['Procesamiento'],
  },
  {
    nombre: 'Uso y análisis',
    tono: 'marino',
    rol: 'Productor estadístico',
    pasa: <>Con el dato se producen resultados, informes o respuestas a quien pregunta.</>,
    hace: (
      <>
        Es la dependencia que transforma los datos en resultados. Aplica los métodos de depuración y cálculo, y responde
        por la documentación que explica cómo se obtuvo cada cifra.
      </>
    ),
    practica: (
      <>
        La base original se guarda sin cambios y cada transformación se hace con programas que producen bases nuevas.
        Así cualquier resultado se puede reconstruir desde los datos de origen.
      </>
    ),
    practicaFuente: 'Sección 10.8',
    fases: ['Análisis', 'Difusión'],
  },
  {
    nombre: 'Intercambio',
    tono: 'cielo',
    rol: 'Dependencia líder y Oficina Jurídica',
    pasa: <>El dato se comparte con otras dependencias de Sapiencia o con otras entidades.</>,
    hace: (
      <>
        Responden la dependencia líder técnica de la política, el Observatorio de Sapiencia (OdeS), y la Oficina
        Jurídica, que revisa los acuerdos de intercambio.
      </>
    ),
    practica: (
      <>
        Ningún conjunto de datos con información de personas se entrega sin un acuerdo de intercambio o sin anonimizar,
        es decir, sin quitar o reemplazar por códigos lo que permite saber quién es cada persona.
      </>
    ),
    practicaFuente: 'Secciones 6.5 y 9.8',
    fases: ['Difusión'],
  },
  {
    nombre: 'Conservación',
    tono: 'magenta',
    rol: 'Gestión documental y custodio',
    pasa: (
      <>
        El dato se conserva durante el tiempo que fijan las tablas de retención documental, el instrumento que dice
        cuánto se guarda cada tipo de documento.
      </>
    ),
    hace: (
      <>
        El proceso de gestión documental aplica las tablas de retención, y el custodio mantiene el medio donde el dato
        se guarda.
      </>
    ),
    practica: (
      <>
        Se conservan la base original intacta, las bases procesadas de cada publicación y el registro de las
        transformaciones, para que cualquier cifra pueda rastrearse hasta la base y el programa que la produjeron.
      </>
    ),
    practicaFuente: 'Sección 9.16',
    fases: ['Evaluación'],
  },
  {
    nombre: 'Disposición final',
    tono: 'marino',
    rol: 'Custodio',
    pasa: <>Cumplido su tiempo, el dato se elimina o se transfiere al archivo histórico.</>,
    hace: <>El custodio ejecuta la eliminación o la transferencia, con la autorización correspondiente.</>,
    practica: (
      <>
        Tener acceso técnico a una base no da derecho a decidir sobre ella: las decisiones sobre los datos las toma
        quien tiene la competencia para hacerlo, no quien maneja el sistema.
      </>
    ),
    practicaFuente: 'Sección 3.8',
    fases: ['Evaluación'],
  },
]

/**
 * Posición de cada nodo sobre la órbita: la curva cuadrática del trazado
 * (de (0, 74) a (100, 74) con control en (50, −44), en porcentajes del
 * lienzo). Los nodos van de t = 0,06 a t = 0,94, para que la órbita asome
 * antes de la primera etapa y después de la última.
 */
function posicion(i: number): { x: number; y: number } {
  const t = 0.06 + (i * 0.88) / (ETAPAS.length - 1)
  const u = 1 - t
  return { x: 100 * t, y: u * u * 74 + 2 * u * t * -44 + t * t * 74 }
}

export default function CicloDato() {
  const [actual, setActual] = useState(0)
  const base = useId()
  const pestanas = useRef<(HTMLButtonElement | null)[]>([])
  const etapa = ETAPAS[actual]
  const idPanel = `${base}-panel`
  const idPestana = (i: number) => `${base}-etapa-${i}`

  function elegir(i: number, enfocar = false) {
    const destino = (i + ETAPAS.length) % ETAPAS.length
    setActual(destino)
    if (enfocar) pestanas.current[destino]?.focus()
  }

  function teclas(evento: KeyboardEvent<HTMLButtonElement>) {
    const mapa: Record<string, number> = {
      ArrowRight: actual + 1,
      ArrowLeft: actual - 1,
      Home: 0,
      End: ETAPAS.length - 1,
    }
    const destino = mapa[evento.key]
    if (destino === undefined) return
    evento.preventDefault()
    elegir(destino, true)
  }

  return (
    <div className="pg-vi-ciclo">
      <p className="pg-vi-ciclo-ayuda" id={`${base}-ayuda`}>
        Elige una etapa en la órbita o recorre el viaje con los botones de abajo.
      </p>
      <div className="pg-vi-orbita">
        <svg
          className="pg-vi-orbita-trazo"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M0 74 Q50 -44 100 74" vectorEffect="non-scaling-stroke" />
        </svg>
        <div
          className="pg-vi-etapas"
          role="tablist"
          aria-label="Etapas del ciclo de vida del dato"
          aria-describedby={`${base}-ayuda`}
        >
          {ETAPAS.map((e, i) => {
            const { x, y } = posicion(i)
            const estado = i < actual ? ' es-recorrida' : i === actual ? ' es-actual' : ''
            return (
              <button
                key={e.nombre}
                ref={(nodo) => {
                  pestanas.current[i] = nodo
                }}
                type="button"
                role="tab"
                id={idPestana(i)}
                aria-selected={i === actual}
                aria-controls={idPanel}
                tabIndex={i === actual ? 0 : -1}
                className={`pg-vi-etapa${estado}`}
                style={
                  {
                    '--pg-vi-x': `${x}%`,
                    '--pg-vi-y': `${y}%`,
                  } as CSSProperties
                }
                onClick={() => elegir(i)}
                onKeyDown={teclas}
              >
                <span className="pg-vi-nodo" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="pg-vi-etapa-nombre">{e.nombre}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="pg-vi-panel" role="tabpanel" id={idPanel} aria-labelledby={idPestana(actual)} tabIndex={0}>
        <div className="pg-vi-par">
          <h3 className={`pg-caja${etapa.tono === 'marino' ? '' : ` pg-caja-${etapa.tono}`} pg-vi-par-etapa`}>
            {actual + 1}. {etapa.nombre}
            <span className="pg-sr">
              {' '}
              (etapa {actual + 1} de {ETAPAS.length})
            </span>
          </h3>
          <span className="pg-vi-par-guion" aria-hidden="true" />
          <p className="pg-caja pg-caja-borde pg-vi-par-rol">
            <span className="pg-sr">Responde: </span>
            {etapa.rol}
          </p>
        </div>

        <dl className="pg-vi-datos">
          <div>
            <dt>Qué le pasa al dato</dt>
            <dd>{etapa.pasa}</dd>
          </div>
          <div>
            <dt>Qué hace quien responde</dt>
            <dd>{etapa.hace}</dd>
          </div>
          <div>
            <dt>En la práctica</dt>
            <dd>
              {etapa.practica} <span className="pg-vi-seccion">{etapa.practicaFuente}</span>
            </dd>
          </div>
        </dl>

        <div className="pg-vi-pie">
          <p className="pg-vi-fases">
            <span>En el proceso estadístico corresponde a</span>
            {etapa.fases.map((f) => (
              <span key={f} className="pg-etiqueta pg-etiqueta-cielo">
                {f}
              </span>
            ))}
            <span className="pg-vi-seccion">Tabla 5</span>
          </p>
          <div className="pg-vi-mover">
            <button
              type="button"
              className="pg-vi-mover-boton"
              onClick={() => elegir(actual - 1)}
              aria-label="Etapa anterior"
              disabled={actual === 0}
              aria-controls={idPanel}
            >
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
                <path
                  d="M13 8H4m3.5-3.5L4 8l3.5 3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Anterior
            </button>
            <button
              type="button"
              className="pg-vi-mover-boton"
              onClick={() => elegir(actual + 1)}
              aria-label="Etapa siguiente"
              disabled={actual === ETAPAS.length - 1}
              aria-controls={idPanel}
            >
              Siguiente
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
                <path
                  d="M3 8h9m-3.5-3.5L12 8l-3.5 3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
