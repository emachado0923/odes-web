/**
 * Escala de los cuatro niveles de acceso de la Tabla 52 (sección 12.3), de lo
 * más abierto a lo más protegido. Se elige un nivel (pestañas con teclado:
 * flechas, Inicio y Fin) y se ve qué contiene, quién accede y con qué
 * condiciones. Las explicaciones salen de las secciones 12.3, 12.4, 12.6 y
 * 12.7; nada se agrega por fuera del documento.
 */
import { useId, useRef, useState, type KeyboardEvent } from 'react'

interface Nivel {
  numero: number
  nombre: string
  corto: string
  contiene: string
  quien: string
  condiciones: string
  /** ¿El registro lleva nombre o documento? Solo el nivel 4. */
  identificado: boolean
  explicacion: string[]
  secciones: string
}

const NIVELES: readonly Nivel[] = [
  {
    numero: 1,
    nombre: 'Público agregado',
    corto: 'Público',
    contiene: 'Resultados agregados con control de revelación: cuadros, conteos e indicadores por grupos.',
    quien: 'Cualquier persona.',
    condiciones: 'Acceso libre.',
    identificado: false,
    explicacion: [
      'Son las cifras que Sapiencia publica. Antes de salir, cada cuadro pasa por un control que busca celdas con muy pocos casos y las agrupa o las suprime, para que nadie pueda reconocerte en un número.',
    ],
    secciones: 'Secciones 12.3 y 12.5',
  },
  {
    numero: 2,
    nombre: 'Microdatos de uso público',
    corto: 'Microdatos públicos',
    contiene: 'Microdatos anonimizados para difusión general: una fila por registro, sin nada que permita saber de quién es.',
    quien: 'Cualquier persona.',
    condiciones: 'Acceso libre con términos de uso.',
    identificado: false,
    explicacion: [
      'Se publican en formatos abiertos después de anonimizarlos. Un investigador los puede usar sin hacer ningún trámite.',
    ],
    secciones: 'Secciones 12.3 y 12.7',
  },
  {
    numero: 3,
    nombre: 'Microdatos de uso restringido',
    corto: 'Microdatos restringidos',
    contiene: 'Microdatos anonimizados con mayor detalle que los de uso público.',
    quien: 'Investigadores y entidades.',
    condiciones: 'Solicitud y acuerdo de confidencialidad.',
    identificado: false,
    explicacion: [
      'El investigador describe su proyecto, los datos que necesita y por qué. El acuerdo lo firman él y su institución, y lo compromete a compartir sus resultados con Sapiencia antes de publicarlos.',
      'Nunca se entregan nombres ni números de documento. Si el proyecto necesita cruzar fuentes, el cruce lo hace Sapiencia y entrega la base ya anonimizada.',
    ],
    secciones: 'Secciones 12.3 y 12.7',
  },
  {
    numero: 4,
    nombre: 'Datos identificados',
    corto: 'Identificados',
    contiene: 'Registros con identificadores, como el nombre o el número de documento.',
    quien: 'Personal autorizado de Sapiencia y entidades públicas con una finalidad legal.',
    condiciones: 'Perfil de acceso interno o acuerdo de intercambio.',
    identificado: true,
    explicacion: [
      'Dentro de Sapiencia rige el mínimo privilegio: cada persona ve solo los registros y las variables que necesita para sus funciones. Los perfiles se definen por roles, no por personas, y se revisan al menos una vez al año y cada vez que alguien cambia de funciones o se va de la entidad.',
      'Hacia afuera, estos datos solo salen hacia otra entidad pública con un acuerdo de intercambio que diga para qué se usan.',
    ],
    secciones: 'Secciones 12.3, 12.4 y 12.6',
  },
]

export default function NivelesAcceso() {
  const base = useId()
  const [actual, setActual] = useState(0)
  const pestanas = useRef<(HTMLButtonElement | null)[]>([])
  const nivel = NIVELES[actual]

  function mover(indice: number) {
    const i = (indice + NIVELES.length) % NIVELES.length
    setActual(i)
    pestanas.current[i]?.focus()
  }

  function alTeclado(evento: KeyboardEvent<HTMLButtonElement>) {
    const teclas: Record<string, () => void> = {
      ArrowRight: () => mover(actual + 1),
      ArrowDown: () => mover(actual + 1),
      ArrowLeft: () => mover(actual - 1),
      ArrowUp: () => mover(actual - 1),
      Home: () => mover(0),
      End: () => mover(NIVELES.length - 1),
    }
    const accion = teclas[evento.key]
    if (accion) {
      evento.preventDefault()
      accion()
    }
  }

  return (
    <div className="pg-pr-niveles">
      <div className="pg-pr-escala">
        <p className="pg-pr-escala-extremos" aria-hidden="true">
          <span>Más abierto</span>
          <span>Más protegido</span>
        </p>
        <div className="pg-pr-escala-pista" role="tablist" aria-label="Niveles de acceso a la información estadística">
          {NIVELES.map((n, i) => (
            <button
              key={n.numero}
              ref={(el) => {
                pestanas.current[i] = el
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${n.numero}`}
              aria-selected={i === actual}
              aria-controls={`${base}-panel`}
              tabIndex={i === actual ? 0 : -1}
              className={`pg-pr-escala-nivel pg-pr-tono-${n.numero}${i === actual ? ' es-actual' : ''}`}
              onClick={() => setActual(i)}
              onKeyDown={alTeclado}
            >
              <span className="pg-pr-escala-nodo" aria-hidden="true">
                {n.numero}
              </span>
              <span className="pg-pr-escala-nombre">
                <span className="pg-sr">Nivel {n.numero}: </span>
                {n.nombre}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div
        className={`pg-pr-nivel pg-pr-tono-${nivel.numero}`}
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-tab-${nivel.numero}`}
        tabIndex={0}
      >
        <div className="pg-pr-nivel-cabeza">
          <h3 className="pg-pr-nivel-titulo">
            <span className="pg-pr-nivel-num" aria-hidden="true">
              {nivel.numero}
            </span>
            <span>
              <span className="pg-sr">Nivel {nivel.numero}: </span>
              {nivel.nombre}
            </span>
          </h3>
          <span className={`pg-pr-identificado${nivel.identificado ? ' es-si' : ''}`}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
              {nivel.identificado ? (
                <>
                  <circle cx="10" cy="7" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M4.5 16c1.2-3 3.1-4.4 5.5-4.4s4.3 1.4 5.5 4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="10" cy="7" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M4.5 16c1.2-3 3.1-4.4 5.5-4.4s4.3 1.4 5.5 4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M3 3l14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </>
              )}
            </svg>
            {nivel.identificado ? 'Lleva nombre o documento' : 'Sin nombre ni documento'}
          </span>
        </div>

        <dl className="pg-pr-nivel-datos">
          <div>
            <dt>Qué contiene</dt>
            <dd>{nivel.contiene}</dd>
          </div>
          <div>
            <dt>Quién accede</dt>
            <dd>{nivel.quien}</dd>
          </div>
          <div>
            <dt>Con qué condiciones</dt>
            <dd>{nivel.condiciones}</dd>
          </div>
        </dl>

        <div className="pg-pr-nivel-texto">
          {nivel.explicacion.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="pg-pr-fuente">{nivel.secciones}. Niveles según la Tabla 52.</p>
        </div>
      </div>
    </div>
  )
}
