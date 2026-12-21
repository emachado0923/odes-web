/**
 * El ejemplo central del tema 1: las tres cifras de la formación en inglés de
 * 2025 (sección 13.16 y Tabla 12 del documento, con el detalle de la sección
 * 4.9). El lector elige una cifra y ve qué cuenta, quiénes entran, su periodo
 * y corte, su etapa y dónde se publicó, y si trae lo que la política exige a
 * toda cifra difundida: indicador del catálogo, fecha de corte y unidad de
 * conteo.
 *
 * Patrón de pestañas WAI-ARIA con activación automática: flechas, Inicio y
 * Fin mueven la selección; solo la pestaña elegida entra en el orden de Tab.
 */
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

type Tono = 'cielo' | 'magenta' | 'naranja'

interface Exigencia {
  /** true: el documento lo identifica para esta cifra. */
  hay: boolean
  texto: string
}

interface CifraIngles {
  id: string
  valor: string
  /** Número para dibujar la barra en una escala común. */
  numero: number
  nombre: string
  tono: Tono
  /** Posición en la línea de etapas: 0 participa, 1 se forma, 2 se certifica. */
  etapa: 0 | 1 | 2
  queCuenta: ReactNode
  quienesEntran: ReactNode
  corte: ReactNode
  publicada: ReactNode
  indicador: Exigencia
  fechaCorte: Exigencia
  unidad: Exigencia
  paraLeerla?: ReactNode
}

const CIFRAS: readonly CifraIngles[] = [
  {
    id: 'beneficiarios',
    valor: '7.621',
    numero: 7621,
    nombre: 'beneficiarios',
    tono: 'cielo',
    etapa: 0,
    queCuenta: (
      <>
        Personas que participan en estrategias de formación o aprendizaje en inglés. Es lo que mide el indicador
        1.2.8.5 del plan de desarrollo del Distrito.
      </>
    ),
    quienesEntran: (
      <>Los cursos en convenio con la Universidad EAFIT, la formación con ESUMER y los cursos de inglés de la plataforma @Medellín.</>
    ),
    corte: (
      <>Acumulado a octubre de 2025, frente a una meta de 18.000 personas para el cuatrienio. En 2024 el logro había sido de 2.133.</>
    ),
    publicada: (
      <>
        Seguimiento del plan indicativo que se reporta al Departamento Administrativo de Planeación, y balance de
        gestión de 2025.
      </>
    ),
    indicador: { hay: true, texto: 'Indicador 1.2.8.5 del plan de desarrollo' },
    fechaCorte: { hay: true, texto: 'Octubre de 2025' },
    unidad: { hay: true, texto: 'Personas participantes' },
    paraLeerla: (
      <>
        Es una cifra acumulada. Mientras no exista una llave única que identifique a cada persona en todos los
        programas, la política pide presentar los acumulados como suma de participaciones anuales, con la advertencia
        de que una misma persona puede estar contada más de una vez.
      </>
    ),
  },
  {
    id: 'formadas',
    valor: '6.174',
    numero: 6174,
    nombre: 'personas formadas',
    tono: 'magenta',
    etapa: 1,
    queCuenta: <>Personas que se formaron en inglés durante 2025 con la Universidad EAFIT y la Institución Universitaria ESUMER.</>,
    quienesEntran: (
      <>Solo los dos convenios: 10.787 postulados y 4.062 admitidos en EAFIT y 2.112 admitidos en ESUMER.</>
    ),
    corte: <>La vigencia 2025, informada en enero de 2026.</>,
    publicada: <>Nota oficial de la Alcaldía de Medellín, enero de 2026.</>,
    indicador: { hay: false, texto: 'No se identifica' },
    fechaCorte: { hay: true, texto: 'Vigencia 2025 (enero de 2026)' },
    unidad: { hay: true, texto: 'Personas formadas' },
  },
  {
    id: 'certificados',
    valor: '5.529',
    numero: 5529,
    nombre: 'certificados',
    tono: 'naranja',
    etapa: 2,
    queCuenta: <>Certificados obtenidos en la formación con EAFIT y ESUMER. Cuenta certificados, no participantes.</>,
    quienesEntran: (
      <>
        Quienes llegaron a certificarse en los dos convenios. El mismo balance reporta, aparte, 2.092 personas atendidas
        desde la Ciudadela Digital.
      </>
    ),
    corte: <>La vigencia 2025, según el balance de gestión.</>,
    publicada: <>Balance de gestión de 2025.</>,
    indicador: { hay: false, texto: 'No se identifica' },
    fechaCorte: { hay: true, texto: 'Vigencia 2025' },
    unidad: { hay: true, texto: 'Certificados' },
    paraLeerla: (
      <>
        Los certificados siguen llegando después de que un curso cierra, porque los operadores los reportan con
        rezago: una cifra de certificados tomada en un corte temprano puede crecer en el siguiente.
      </>
    ),
  },
]

const MAXIMO = Math.max(...CIFRAS.map((c) => c.numero))
const ETAPAS = ['Participa', 'Se forma', 'Se certifica'] as const

function Marca({ hay }: { hay: boolean }) {
  return (
    <svg className={`pg-cf-marca${hay ? ' es-si' : ''}`} viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
      {hay ? (
        <path d="m7.8 12.3 2.9 2.9 5.6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M8.5 12h7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  )
}

export default function TresCifras({ fuente }: { fuente?: ReactNode }) {
  const base = useId()
  const [elegida, setElegida] = useState(0)
  const botones = useRef<(HTMLButtonElement | null)[]>([])
  const cifra = CIFRAS[elegida]

  function elegir(i: number) {
    const n = (i + CIFRAS.length) % CIFRAS.length
    setElegida(n)
    botones.current[n]?.focus()
  }

  function alTeclado(e: KeyboardEvent<HTMLButtonElement>) {
    const teclas: Record<string, () => void> = {
      ArrowDown: () => elegir(elegida + 1),
      ArrowRight: () => elegir(elegida + 1),
      ArrowUp: () => elegir(elegida - 1),
      ArrowLeft: () => elegir(elegida - 1),
      Home: () => elegir(0),
      End: () => elegir(CIFRAS.length - 1),
    }
    const accion = teclas[e.key]
    if (accion) {
      e.preventDefault()
      accion()
    }
  }

  const filas: { rotulo: string; valor: ReactNode }[] = [
    { rotulo: 'Qué cuenta', valor: cifra.queCuenta },
    { rotulo: 'Quiénes entran', valor: cifra.quienesEntran },
    { rotulo: 'Periodo y corte', valor: cifra.corte },
    { rotulo: 'Dónde se publicó', valor: cifra.publicada },
  ]
  const exigencias: { rotulo: string; e: Exigencia }[] = [
    { rotulo: 'Indicador del catálogo', e: cifra.indicador },
    { rotulo: 'Fecha de corte', e: cifra.fechaCorte },
    { rotulo: 'Unidad de conteo', e: cifra.unidad },
  ]

  return (
    <div className="pg-cf-tres">
      <div className="pg-cf-selector">
        <p className="pg-cf-selector-ayuda" id={`${base}-ayuda`}>
          Elige una cifra. Las barras están en la misma escala.
        </p>
        <div className="pg-cf-pestanas" role="tablist" aria-label="Las tres cifras de la formación en inglés de 2025" aria-orientation="vertical">
          {CIFRAS.map((c, i) => {
            const activa = i === elegida
            return (
              <button
                key={c.id}
                ref={(el) => {
                  botones.current[i] = el
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${c.id}`}
                aria-selected={activa}
                aria-controls={`${base}-panel`}
                tabIndex={activa ? 0 : -1}
                className={`pg-cf-pestana pg-cf-tono-${c.tono}${activa ? ' es-activa' : ''}`}
                onClick={() => setElegida(i)}
                onKeyDown={alTeclado}
              >
                <span className="pg-cf-pestana-valor">{c.valor}</span>
                <span className="pg-cf-pestana-nombre">{c.nombre}</span>
                <span className="pg-cf-barra" aria-hidden="true">
                  <span className="pg-cf-barra-relleno" style={{ width: `${(c.numero / MAXIMO) * 100}%` }} />
                </span>
              </button>
            )
          })}
        </div>
        {fuente}
      </div>

      <div
        className={`pg-cf-panel pg-cf-tono-${cifra.tono}`}
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-tab-${cifra.id}`}
        aria-live="polite"
      >
        <div className="pg-cf-panel-cabeza">
          <h3 className="pg-cf-panel-titulo">
            <span className="pg-cf-panel-valor">{cifra.valor}</span> {cifra.nombre}
          </h3>
          <ol className="pg-cf-etapas" aria-label="Etapa que mide">
            {ETAPAS.map((etapa, i) => (
              <li key={etapa} className={i === cifra.etapa ? 'es-actual' : undefined} aria-current={i === cifra.etapa ? 'step' : undefined}>
                <span className="pg-cf-etapa-nodo" aria-hidden="true" />
                <span className="pg-cf-etapa-texto">{etapa}</span>
              </li>
            ))}
          </ol>
        </div>

        <dl className="pg-cf-ficha">
          {filas.map((f) => (
            <div key={f.rotulo} className="pg-cf-ficha-fila">
              <dt>{f.rotulo}</dt>
              <dd>{f.valor}</dd>
            </div>
          ))}
        </dl>

        <div className="pg-cf-exige">
          <p className="pg-cf-exige-titulo">Lo que la política exige que acompañe a esta cifra</p>
          <ul className="pg-cf-exige-lista">
            {exigencias.map(({ rotulo, e }) => (
              <li key={rotulo} className={e.hay ? 'es-si' : 'es-no'}>
                <Marca hay={e.hay} />
                <span>
                  <span className="pg-cf-exige-rotulo">{rotulo}</span>
                  <span className="pg-cf-exige-texto">{e.texto}</span>
                </span>
              </li>
            ))}
          </ul>
          {cifra.paraLeerla && <p className="pg-cf-paraleerla">{cifra.paraLeerla}</p>}
        </div>
      </div>
    </div>
  )
}
