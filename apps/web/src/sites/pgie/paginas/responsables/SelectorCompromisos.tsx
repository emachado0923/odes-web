/**
 * «¿Qué haces con los datos?»: los compromisos de la sección 6.8 según la
 * relación de cada persona con la información (captura, análisis, difusión,
 * supervisión de contratos). Pestañas con el patrón de WAI-ARIA: flechas,
 * Inicio y Fin mueven el foco y eligen; solo la pestaña activa está en el
 * orden de tabulación.
 */
import { useRef, useState, type KeyboardEvent } from 'react'

const TRAZO = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

interface Relacion {
  id: string
  pestaña: string
  icono: () => React.JSX.Element
  titulo: string
  compromisos: string[]
  practica: { titulo: string; texto: string }
  seccion: string
}

const RELACIONES: Relacion[] = [
  {
    id: 'captura',
    pestaña: 'Capturo datos',
    icono: () => (
      <>
        <rect x="7" y="6" width="22" height="28" rx="2.5" {...TRAZO} />
        <path d="M12 14h12M12 20h12M12 26h6" {...TRAZO} />
        <circle cx="29" cy="30" r="3.2" className="pg-icono-punto" />
      </>
    ),
    titulo: 'Si registras datos',
    compromisos: [
      'Registra el dato en el momento en que ocurre el hecho que lo origina, con la definición del glosario institucional y en el formato previsto.',
      'No dejes vacíos los campos obligatorios ni los llenes con valores ficticios para pasar una validación.',
      'No corrijas datos por fuera del sistema en el que se capturan.',
      'Si el formulario o el sistema te lleva a registrar un dato de forma distinta a la prevista, avísale al enlace de información de tu dependencia.',
    ],
    practica: {
      titulo: 'En la inscripción a los fondos o a Estud-IA',
      texto:
        'Quien recibe los datos de un aspirante responde por que el número de identificación, la institución y el programa o curso queden registrados como aparecen en los soportes.',
    },
    seccion: 'Sección 6.8',
  },
  {
    id: 'analisis',
    pestaña: 'Analizo información',
    icono: () => (
      <>
        <path d="M6 33h28" {...TRAZO} />
        <path d="M9 27l7-8 6 5 9-12" {...TRAZO} />
        <circle cx="16" cy="19" r="2.4" className="pg-icono-nodo" {...TRAZO} />
        <circle cx="22" cy="24" r="2.4" className="pg-icono-nodo" {...TRAZO} />
        <circle cx="31" cy="12" r="3.2" className="pg-icono-punto" />
      </>
    ),
    titulo: 'Si analizas información',
    compromisos: [
      'Trabaja sobre la versión de la base que autorizó el custodio y anota su fecha de corte.',
      'Conserva los programas o las instrucciones de cada cálculo, para que otra persona pueda reproducirlo.',
      'Documenta los filtros y las exclusiones que aplicaste.',
      'Pasa los resultados por los controles de consistencia antes de entregarlos y advierte en cada entrega las limitaciones de los datos.',
      'No intentes reidentificar personas en bases anonimizadas (las que se transformaron para que nadie pueda saber a quién pertenecen), no guardes datos individuales en dispositivos o cuentas personales y borra las copias de trabajo al terminar.',
    ],
    practica: {
      titulo: 'Si encuentras un error en el origen',
      texto:
        'Se lo informas al productor del registro en lugar de corregirlo en tu copia. Así el error se corrige donde nace, en la fuente.',
    },
    seccion: 'Secciones 6.4 y 6.8',
  },
  {
    id: 'difusion',
    pestaña: 'Difundo cifras',
    icono: () => (
      <>
        <rect x="5" y="8" width="30" height="20" rx="2.5" {...TRAZO} />
        <path d="M15 34h10M20 28v6" {...TRAZO} />
        <path d="M11 22v-4M17 22v-8M23 22v-6" {...TRAZO} />
        <circle cx="29" cy="14" r="3.2" className="pg-icono-punto" />
      </>
    ),
    titulo: 'Si publicas o comunicas cifras',
    compromisos: [
      'Usa solo cifras que hayan pasado los controles de consistencia.',
      'En cada pieza, cita la fuente, la fecha de corte y la definición empleada.',
      'Respeta las fechas del calendario de difusión.',
      'Tramita las correcciones con la nota que las explica.',
    ],
    practica: {
      titulo: 'Si dos dependencias no coinciden en una cifra',
      texto:
        'Mientras la diferencia no se resuelva, la cifra no se publica o sale con la advertencia de que está en revisión. Así Sapiencia no publica dos valores sin explicación.',
    },
    seccion: 'Secciones 6.8 y 7.14',
  },
  {
    id: 'supervision',
    pestaña: 'Superviso contratos',
    icono: () => (
      <>
        <path d="M9 5h14l6 6v12" {...TRAZO} />
        <path d="M23 5v6h6M9 5v28h10" {...TRAZO} />
        <path d="M13 15h10M13 20h6" {...TRAZO} />
        <circle cx="27" cy="29" r="5.5" {...TRAZO} />
        <path d="m31 33 4 4" {...TRAZO} />
        <circle cx="27" cy="29" r="2.2" className="pg-icono-punto" />
      </>
    ),
    titulo: 'Si supervisas contratos o convenios con datos',
    compromisos: [
      'Antes de recibir cada producto, verifica que lleguen las bases, los códigos, la documentación y los metadatos previstos en la Tabla 24.',
      'Al terminar el contrato, exige el certificado de devolución o destrucción de los datos personales.',
      'Deja constancia de esas verificaciones en tus informes de supervisión.',
    ],
    practica: {
      titulo: 'Recibir sin verificar no es un descuido menor',
      texto:
        'Es un incumplimiento de los deberes de supervisión, porque deja a la entidad sin poder reproducir ni sustentar los resultados que recibió.',
    },
    seccion: 'Secciones 6.8 y 7.10',
  },
]

export default function SelectorCompromisos() {
  const [activa, setActiva] = useState(0)
  const pestañas = useRef<(HTMLButtonElement | null)[]>([])
  const r = RELACIONES[activa]

  function alTeclear(e: KeyboardEvent<HTMLButtonElement>) {
    const total = RELACIONES.length
    const destinos: Record<string, number> = {
      ArrowRight: (activa + 1) % total,
      ArrowDown: (activa + 1) % total,
      ArrowLeft: (activa - 1 + total) % total,
      ArrowUp: (activa - 1 + total) % total,
      Home: 0,
      End: total - 1,
    }
    const destino = destinos[e.key]
    if (destino === undefined) return
    e.preventDefault()
    setActiva(destino)
    pestañas.current[destino]?.focus()
  }

  return (
    <div className="pg-re-selector">
      <p className="pg-re-selector-pregunta" id="pg-re-pregunta">
        ¿Qué haces con los datos?
      </p>
      <div className="pg-re-pestanas" role="tablist" aria-labelledby="pg-re-pregunta">
        {RELACIONES.map((rel, i) => (
          <button
            key={rel.id}
            ref={(el) => {
              pestañas.current[i] = el
            }}
            type="button"
            role="tab"
            id={`pg-re-tab-${rel.id}`}
            className="pg-re-pestana"
            aria-selected={i === activa}
            aria-controls="pg-re-compromisos"
            tabIndex={i === activa ? 0 : -1}
            onClick={() => setActiva(i)}
            onKeyDown={alTeclear}
          >
            <svg viewBox="0 0 40 40" width="34" height="34" className="pg-icono" aria-hidden="true" focusable="false">
              <rel.icono />
            </svg>
            <span>{rel.pestaña}</span>
          </button>
        ))}
      </div>

      <div
        className="pg-re-compromisos"
        id="pg-re-compromisos"
        role="tabpanel"
        aria-labelledby={`pg-re-tab-${r.id}`}
        tabIndex={0}
      >
        <div>
          <h3 className="pg-re-compromisos-titulo">{r.titulo}</h3>
          <ul className="pg-re-lista pg-re-lista-amplia">
            {r.compromisos.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <aside className="pg-ficha pg-ficha-cielo pg-re-practica">
          <p className="pg-ficha-titulo">{r.practica.titulo}</p>
          <p>{r.practica.texto}</p>
          <p className="pg-re-panel-fuente">{r.seccion}</p>
        </aside>
      </div>
    </div>
  )
}
