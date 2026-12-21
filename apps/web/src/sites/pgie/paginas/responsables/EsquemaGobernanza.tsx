/**
 * Figura 9 del documento (página 102), redibujada e interactiva: las ocho
 * cajas del esquema de gobernanza en sus tres niveles, con los mismos colores
 * y conectores del original. Cada caja es un botón; al elegirla, el panel de
 * al lado cuenta qué hace esa instancia según las secciones 6.7 y 7.2 a 7.7.
 *
 * En escritorio las cajas se ubican en una rejilla de 12 columnas (más la de
 * los rótulos de nivel) para que las flechas verticales caigan donde se
 * cruzan las cajas de dos niveles; en celular se apilan en el orden del DOM.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { urlDocumentoEnPagina } from '../../rutas'

type Nivel = 'directivo' | 'tecnico' | 'operativo'
type Tono = 'marino' | 'cielo' | 'magenta' | 'borde'
/** Conector hacia la caja de la izquierda: línea con rombo o con flecha. */
type Une = 'rombo' | 'flecha'

interface Funcion {
  quien?: string
  texto: string
}

interface Instancia {
  id: string
  nombre: string
  /** El rótulo de la caja en la Figura 9, si lo tiene. */
  rol?: string
  /** Qué es la instancia, para la línea de apoyo bajo el nombre en el panel. */
  papel: string
  nivel: Nivel
  tono: Tono
  /** Columnas en la rejilla de escritorio (la 1 es la de los rótulos). */
  columnas: string
  une?: Une
  resumen: string
  funciones: Funcion[]
  nota?: string
  seccion: string
}

const NIVELES: Record<Nivel, { nombre: string; fila: number }> = {
  directivo: { nombre: 'Nivel directivo', fila: 1 },
  tecnico: { nombre: 'Nivel técnico', fila: 3 },
  operativo: { nombre: 'Nivel operativo', fila: 5 },
}

const INSTANCIAS: Instancia[] = [
  {
    id: 'direccion',
    nombre: 'Dirección General',
    rol: 'Adopción de la política',
    papel: 'Adopción de la política',
    nivel: 'directivo',
    tono: 'marino',
    columnas: '2 / 6',
    resumen:
      'Pone la política en vigor: la adopta mediante un acto administrativo, después de que el Comité Institucional de Gestión y Desempeño la aprueba.',
    funciones: [
      { texto: 'En el acto de adopción fija la vigencia de la política.' },
      { texto: 'Designa la dependencia líder técnica, que es el Observatorio de Sapiencia (OdeS).' },
      { texto: 'Crea la Mesa Técnica de Información Estadística.' },
      { texto: 'Ordena elaborar el primer plan estadístico institucional.' },
    ],
    seccion: 'Secciones 6.7 y 7.1',
  },
  {
    id: 'comite',
    nombre: 'Comité Institucional de Gestión y Desempeño',
    papel: 'Instancia directiva de la política',
    nivel: 'directivo',
    tono: 'marino',
    columnas: '6 / 10',
    une: 'rombo',
    resumen:
      'Es el comité que el Decreto 1499 de 2017 establece en cada entidad para orientar el MIPG, el Modelo Integrado de Planeación y Gestión.',
    funciones: [
      {
        texto:
          'Aprueba la política, el diagnóstico de la capacidad estadística, la priorización de brechas y el plan de fortalecimiento, y gestiona los recursos para ejecutarlo.',
      },
      {
        texto:
          'Hace seguimiento cada semestre con el informe de la dependencia líder y conoce los resultados de las auditorías internas de calidad estadística.',
      },
      {
        texto:
          'Decide lo que no se resuelve en el nivel técnico: quién responde por un registro o un indicador, los cambios en los sistemas con efectos en el presupuesto y la difusión de información con efectos sensibles.',
      },
    ],
    nota: 'Sus decisiones quedan en actas, que hacen parte de las evidencias de la política.',
    seccion: 'Secciones 7.1 y 7.2',
  },
  {
    id: 'control',
    nombre: 'Control Interno',
    rol: 'Evaluación independiente',
    papel: 'Evaluación independiente',
    nivel: 'directivo',
    tono: 'borde',
    columnas: '10 / 14',
    une: 'flecha',
    resumen: 'Evalúa desde afuera si la política se cumple, sin ejecutarla.',
    funciones: [
      { texto: 'Incluye la política en su plan anual de auditorías.' },
      { texto: 'Verifica que se cumplan los lineamientos y que existan las evidencias.' },
      { texto: 'Hace seguimiento a los planes de mejoramiento.' },
    ],
    nota: 'Las auditorías internas de calidad estadística se hacen con la NTC PE 1000:2020, la Norma Técnica de la Calidad del Proceso Estadístico, y pueden contar con auditores formados en ella, internos o externos.',
    seccion: 'Sección 7.7',
  },
  {
    id: 'lider',
    nombre: 'Dependencia líder técnica',
    rol: 'Coordinación, estándares y verificación',
    papel: 'Coordinación, estándares y verificación',
    nivel: 'tecnico',
    tono: 'cielo',
    columnas: '2 / 8',
    resumen:
      'Es el Observatorio de Sapiencia (OdeS). Coordina la política y es el referente técnico de las demás dependencias.',
    funciones: [
      { texto: 'Elabora y mantiene al día los inventarios de oferta y de necesidades de información.' },
      { texto: 'Coordina el diagnóstico de la capacidad estadística.' },
      { texto: 'Propone los estándares de documentación, las definiciones comunes y las clasificaciones.' },
      { texto: 'Acompaña a las dependencias productoras a diagnosticar y documentar sus registros.' },
      { texto: 'Revisa la consistencia de las cifras antes de publicarlas y administra el calendario de difusión.' },
      { texto: 'Prepara el informe semestral para el comité y lleva la secretaría técnica de la Mesa.' },
    ],
    nota: 'Responde por sus métodos, sus revisiones y su documentación, no por la calidad de los registros de otras dependencias. Si depura un dato una y otra vez, se lo comunica a quien lo produce para que lo corrija en la fuente.',
    seccion: 'Sección 7.3',
  },
  {
    id: 'mesa',
    nombre: 'Mesa Técnica de Información Estadística',
    rol: 'Definiciones comunes',
    papel: 'Definiciones comunes',
    nivel: 'tecnico',
    tono: 'cielo',
    columnas: '8 / 14',
    une: 'rombo',
    resumen:
      'Es la única instancia nueva que crea la política: el lugar donde se toman las decisiones técnicas que afectan a más de una dependencia.',
    funciones: [
      {
        texto:
          'La integran la dependencia líder, que la coordina, los enlaces de las dependencias productoras y un delegado de Tecnologías de la información y otro de Planeación. Jurídica, Comunicaciones y Control Interno asisten como invitados cuando el tema lo pide.',
      },
      { texto: 'Sesiona cada dos meses, y en forma extraordinaria cuando la dependencia líder la convoca.' },
      {
        texto:
          'Adopta las definiciones comunes, como beneficiario activo, participante certificado, periodo académico o población por comuna de residencia, y las clasificaciones que deben usar los registros.',
      },
      {
        texto:
          'Valida los inventarios antes de que lleguen al comité, analiza las revisiones de calidad de los registros y revisa el calendario de difusión.',
      },
    ],
    nota: 'Decide por consenso. Sus definiciones entran al glosario institucional de variables e indicadores, que todas las dependencias deben usar.',
    seccion: 'Secciones 7.4 y 7.12',
  },
  {
    id: 'apoyo',
    nombre: 'Planeación, Jurídica, Comunicaciones y Talento Humano',
    papel: 'Dependencias de apoyo',
    nivel: 'operativo',
    tono: 'borde',
    columnas: '2 / 6',
    resumen: 'Cuatro dependencias que intervienen en aspectos específicos de la política.',
    funciones: [
      {
        quien: 'Planeación',
        texto:
          'lleva las acciones de la política al plan de acción y a los proyectos de inversión, coordina el FURAG (Formulario Único de Reporte y Avance de Gestión) en lo que toca a esta política y la acompaña en el Sistema Integrado de Gestión.',
      },
      {
        quien: 'Jurídica',
        texto:
          'asesora en protección de datos personales, reserva estadística y transparencia, revisa los acuerdos de intercambio y las cláusulas sobre datos, y conceptúa si una información es pública, clasificada o reservada.',
      },
      {
        quien: 'Comunicaciones',
        texto:
          'difunde los productos según el calendario, cuida que cada pieza use las cifras validadas y remite a la dependencia líder las preguntas de los medios sobre cifras no publicadas.',
      },
      {
        quien: 'Talento Humano',
        texto:
          'incluye la política en el plan institucional de capacitación y participa en la actualización del manual de funciones.',
      },
    ],
    nota: 'También apoyan Gestión Documental, que incluye la documentación estadística en las tablas de retención, y Atención a la Ciudadanía, que remite a la dependencia líder las peticiones de información estadística para que se respondan con cifras validadas.',
    seccion: 'Sección 7.7',
  },
  {
    id: 'productoras',
    nombre: 'Dependencias productoras y enlaces',
    papel: 'Productoras de registros',
    nivel: 'operativo',
    tono: 'magenta',
    columnas: '6 / 10',
    resumen:
      'Son las que registran los datos, calculan indicadores o hacen operaciones estadísticas en su trabajo diario. En Sapiencia, las principales son la Dirección Técnica de Fondos y la Subdirección para la Gestión de la Educación Postsecundaria.',
    funciones: [
      { texto: 'Garantizan que lo registrado sea veraz, completo y oportuno.' },
      {
        texto:
          'Aplican las definiciones y clasificaciones de la Mesa y mantienen al día el diccionario de datos de sus registros.',
      },
      { texto: 'Corrigen en la fuente los errores que se identifiquen.' },
      {
        texto:
          'Avisan a la dependencia líder de cualquier cambio en formularios, sistemas o reglas que afecte los datos.',
      },
      { texto: 'Responden por el cálculo de los indicadores a su cargo.' },
    ],
    nota: 'Cada una designa por escrito un enlace de información y un suplente, que la representan en la Mesa.',
    seccion: 'Secciones 4.1 y 7.5',
  },
  {
    id: 'ti',
    nombre: 'Tecnologías de la información',
    rol: '(custodio)',
    papel: 'Custodio de la infraestructura',
    nivel: 'operativo',
    tono: 'magenta',
    columnas: '10 / 14',
    une: 'rombo',
    resumen: 'Custodia la infraestructura en la que se capturan, guardan y procesan los datos.',
    funciones: [
      { texto: 'Administra los sistemas de información y las bases de datos.' },
      { texto: 'Da acceso solo según los perfiles que autorizan los productores de cada registro.' },
      { texto: 'Hace las copias de respaldo y garantiza la recuperación de la información.' },
      { texto: 'Lleva a los sistemas las reglas de validación y los cambios acordados en la Mesa.' },
      {
        texto:
          'Facilita la extracción de los datos en formatos abiertos y documenta la estructura técnica de las bases.',
      },
    ],
    nota: 'Muchas mejoras son cambios técnicos de bajo costo: una regla que no deja registrar un documento con formato inválido, una lista desplegable en lugar de texto libre o una llave que impide duplicar un registro.',
    seccion: 'Sección 7.6',
  },
]

/** Flechas verticales entre niveles: van donde se cruzan las dos cajas. */
const FLECHAS = [
  { fila: 2, columnas: '6 / 8' },
  { fila: 4, columnas: '3 / 5' },
  { fila: 4, columnas: '8 / 10' },
  { fila: 4, columnas: '11 / 13' },
]

const CLASE_TONO: Record<Tono, string> = {
  marino: 'pg-caja',
  cielo: 'pg-caja pg-caja-cielo',
  magenta: 'pg-caja pg-caja-magenta',
  borde: 'pg-caja pg-caja-borde',
}

const ID_PANEL = 'pg-re-panel'

/** Posición en la rejilla de escritorio, en variables: en celular la rejilla es otra (dos columnas). */
function enRejilla(fila: number, columnas?: string): CSSProperties {
  return { '--pg-re-fila': fila, ...(columnas && { '--pg-re-col': columnas }) } as CSSProperties
}

/** `children` va debajo de la figura, en su misma columna (la cita de la sección 7.3). */
export default function EsquemaGobernanza({ children }: { children?: ReactNode }) {
  const [elegida, setElegida] = useState('comite')
  const panel = useRef<HTMLDivElement>(null)
  const actual = INSTANCIAS.find((i) => i.id === elegida) ?? INSTANCIAS[0]

  function elegir(id: string) {
    setElegida(id)
    // En celular el panel queda debajo de las ocho cajas: se acerca a la vista.
    if (window.matchMedia('(max-width: 859px)').matches) {
      const suave = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
      requestAnimationFrame(() =>
        panel.current?.scrollIntoView({ block: 'nearest', behavior: suave ? 'smooth' : 'auto' }),
      )
    }
  }

  const niveles = Object.keys(NIVELES) as Nivel[]

  return (
    <div className="pg-re-gobernanza">
      <div className="pg-re-columna">
        <figure className="pg-figura pg-re-figura">
          <figcaption className="pg-figura-cabeza">
            <span className="pg-figura-rotulo">Figura 9</span>
            <span className="pg-figura-titulo">Esquema de gobernanza de la información estadística en Sapiencia</span>
          </figcaption>
          <p className="pg-re-ayuda" id="pg-re-ayuda">
            Elige una instancia para ver qué hace.
          </p>
          <div className="pg-re-esquema" role="group" aria-labelledby="pg-re-ayuda">
            {niveles.map((nivel) => (
              <NivelEsquema key={nivel} nivel={nivel} elegida={elegida} alElegir={elegir} />
            ))}
            {FLECHAS.map((f) => (
              <span
                key={f.columnas + f.fila}
                className="pg-re-flecha"
                style={enRejilla(f.fila, f.columnas)}
                aria-hidden="true"
              >
                <svg viewBox="0 0 16 40" width="16" height="40" focusable="false" preserveAspectRatio="xMidYMax meet">
                  <path
                    d="M8 2v32m-5-6 5 6 5-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            ))}
          </div>
          <p className="pg-re-figura-fuente">
            Redibujada de la Figura 9 del documento (sección 7.1). Las funciones de cada instancia salen de las
            secciones 6.7 y 7.2 a 7.7.{' '}
            <a className="pg-enlace" href={urlDocumentoEnPagina(102)} target="_blank" rel="noreferrer">
              Ver la figura original<span className="pg-sr"> (abre el documento en PDF, página 102)</span>
            </a>
          </p>
        </figure>
        {children}
      </div>

      <div className="pg-re-panel" id={ID_PANEL} ref={panel} aria-live="polite">
        <h3 className="pg-re-panel-titulo">{actual.nombre}</h3>
        <p className="pg-re-panel-papel">
          {actual.papel} · {NIVELES[actual.nivel].nombre.toLowerCase()}
        </p>
        <p className="pg-re-panel-resumen">{actual.resumen}</p>
        <ul className="pg-re-lista">
          {actual.funciones.map((f) => (
            <li key={f.texto}>
              {f.quien && <strong>{f.quien}</strong>} {f.texto}
            </li>
          ))}
        </ul>
        {actual.nota && <p className="pg-re-panel-nota">{actual.nota}</p>}
        <p className="pg-re-panel-fuente">{actual.seccion}</p>
      </div>
    </div>
  )
}

function NivelEsquema({ nivel, elegida, alElegir }: { nivel: Nivel; elegida: string; alElegir: (id: string) => void }) {
  const { nombre, fila } = NIVELES[nivel]
  return (
    <>
      <span className="pg-re-nivel" style={enRejilla(fila)} aria-hidden="true">
        {nombre}
      </span>
      {INSTANCIAS.filter((i) => i.nivel === nivel).map((i, n, lista) => (
        <div
          key={i.id}
          className={`pg-re-celda${i.une ? ` pg-re-une-${i.une}` : ''}${
            n === lista.length - 1 && lista.length % 2 === 1 ? ' pg-re-celda-sola' : ''
          }`}
          style={enRejilla(fila, i.columnas)}
        >
          <button
            type="button"
            className={`${CLASE_TONO[i.tono]} pg-re-caja`}
            aria-pressed={elegida === i.id}
            aria-controls={ID_PANEL}
            onClick={() => alElegir(i.id)}
          >
            <span className="pg-sr">{nombre}: </span>
            <span className="pg-re-caja-nombre">{i.nombre}</span>
            {i.rol && <span className="pg-re-caja-rol">{i.rol}</span>}
          </button>
        </div>
      ))}
    </>
  )
}
