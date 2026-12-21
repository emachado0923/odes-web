/**
 * Contenido de «La política en breve», tomado del capítulo 6 del documento
 * (secciones 6.1 a 6.10, Tablas 20, 21 y 22, Figura 8) y de la sección 2.2
 * (Figura 1). Las páginas del documento que se citan son las impresas al pie,
 * que coinciden con las del PDF.
 */

export type IdMecanismo = 'planeacion' | 'registros' | 'calidad'

/** Los tres mecanismos de la política en el MIPG (Tabla 20, Figura 8). */
export const MECANISMOS: readonly {
  id: IdMecanismo
  nombre: string
  /** Productos verificables del mecanismo, según la Figura 8. */
  productos: string
}[] = [
  {
    id: 'planeacion',
    nombre: 'Planeación estadística',
    productos: 'Directorio de actores, inventarios, diagnóstico y plan estadístico.',
  },
  {
    id: 'registros',
    nombre: 'Fortalecimiento de registros administrativos',
    productos: 'Diagnósticos de registros, planes de fortalecimiento, diccionarios y metadatos, bases anonimizadas.',
  },
  {
    id: 'calidad',
    nombre: 'Calidad estadística',
    productos: 'Documentación metodológica, controles de consistencia, auditorías internas y calendario de difusión.',
  },
]

/** Los siete objetivos específicos (sección 6.2 y Tabla 20). */
export const OBJETIVOS: readonly {
  numero: number
  corto: string
  causa: string
  mecanismo: IdMecanismo
  capitulo: string
}[] = [
  {
    numero: 1,
    corto: 'Identificar y documentar la oferta y las necesidades de información',
    causa: 'Ausencia de inventarios consolidados',
    mecanismo: 'planeacion',
    capitulo: '8',
  },
  {
    numero: 2,
    corto: 'Formalizar roles, responsabilidades e instancias sobre la información',
    causa: 'Roles y responsabilidades sin formalizar',
    mecanismo: 'planeacion',
    capitulo: '7',
  },
  {
    numero: 3,
    corto: 'Mejorar la calidad y el aprovechamiento de los registros priorizados',
    causa: 'Registros diseñados sin previsión de uso estadístico',
    mecanismo: 'registros',
    capitulo: '9',
  },
  {
    numero: 7,
    corto: 'Mejorar la interoperabilidad y la reproducibilidad',
    causa: 'Limitada interoperabilidad entre sistemas',
    mecanismo: 'registros',
    capitulo: '9 y 16',
  },
  {
    numero: 4,
    corto: 'Aplicar la NTC PE 1000:2020 en las operaciones priorizadas',
    causa: 'Documentación metodológica incompleta',
    mecanismo: 'calidad',
    capitulo: '10 y 11',
  },
  {
    numero: 5,
    corto: 'Proteger los datos personales y la reserva estadística',
    causa: 'Riesgo asociado al manejo de datos sensibles',
    mecanismo: 'calidad',
    capitulo: '12',
  },
  {
    numero: 6,
    corto: 'Mejorar la accesibilidad de la información',
    causa: 'Documentación metodológica incompleta',
    mecanismo: 'calidad',
    capitulo: '13',
  },
]

/** Los diez principios (sección 6.4), cada uno con su sentido en una frase. */
export const PRINCIPIOS: readonly { nombre: string; sentido: string }[] = [
  {
    nombre: 'Relevancia',
    sentido: 'Se produce la información que alguien necesita; la que no responde a una necesidad se revisa.',
  },
  {
    nombre: 'Aprovechamiento de los datos existentes',
    sentido:
      'Antes de pedirte datos nuevos, se mira si ya están en los registros de Sapiencia o de otra entidad. Así se pregunta menos y cuesta menos.',
  },
  {
    nombre: 'Independencia técnica',
    sentido: 'Métodos y resultados se definen con criterios técnicos: una cifra no se presenta distinto porque convenga.',
  },
  {
    nombre: 'Transparencia metodológica',
    sentido:
      'Conceptos, fuentes, métodos y limitaciones se publican, y un cambio de método se anuncia antes y se explica.',
  },
  {
    nombre: 'Coherencia',
    sentido:
      'Todas las dependencias usan la misma definición y la misma fuente para un mismo indicador; si dos cifras difieren por criterios distintos, se explica por qué.',
  },
  {
    nombre: 'Confidencialidad',
    sentido:
      'Tus datos individuales solo se usan para lo que se recogieron o con fines estadísticos, y ningún resultado se publica de forma que te identifique.',
  },
  {
    nombre: 'Oportunidad y puntualidad',
    sentido: 'Los resultados salen con el menor rezago que permita su calidad y en las fechas anunciadas en el calendario.',
  },
  {
    nombre: 'Enfoque diferencial',
    sentido:
      'La información se desagrega para ver las brechas entre grupos de población, con las categorías del DANE y cuidando la confidencialidad.',
  },
  {
    nombre: 'Responsabilidad sobre la fuente',
    sentido: 'Un error se corrige donde nació, y lo corrige quien produjo el dato.',
  },
  {
    nombre: 'Mejora continua',
    sentido:
      'Lo que muestran el seguimiento, las auditorías internas y la consulta a los usuarios se vuelve acciones del año siguiente.',
  },
]

/** Agrupación de la columna «Mecanismo» de la Tabla 21, en el orden del documento. */
export const GRUPOS_LINEAMIENTO = [
  'Planeación',
  'Gobernanza',
  'Registros',
  'Calidad',
  'Confidencialidad',
  'Difusión',
] as const
export type GrupoLineamiento = (typeof GRUPOS_LINEAMIENTO)[number]

/** Tabla 21. Lineamientos de la política por mecanismo. */
export const LINEAMIENTOS: readonly {
  grupo: GrupoLineamiento
  texto: string
  obligatorio: boolean
  fases: readonly (1 | 2 | 3)[]
}[] = [
  {
    grupo: 'Planeación',
    texto: 'Mantener actualizados los inventarios de operaciones, indicadores, registros y necesidades',
    obligatorio: true,
    fases: [1],
  },
  {
    grupo: 'Planeación',
    texto: 'Incorporar las acciones de fortalecimiento en el plan de acción y en proyectos de inversión',
    obligatorio: true,
    fases: [1],
  },
  {
    grupo: 'Planeación',
    texto: 'Verificar fuentes existentes antes de crear una operación o un registro',
    obligatorio: false,
    fases: [1],
  },
  {
    grupo: 'Gobernanza',
    texto: 'Designar dependencia responsable para cada registro, indicador y operación',
    obligatorio: true,
    fases: [1],
  },
  {
    grupo: 'Gobernanza',
    texto: 'Adoptar definiciones comunes en la Mesa Técnica de Información Estadística',
    obligatorio: false,
    fases: [1],
  },
  {
    grupo: 'Registros',
    texto: 'Documentar los registros priorizados con diccionario de datos y metadatos',
    obligatorio: true,
    fases: [1, 2],
  },
  {
    grupo: 'Registros',
    texto: 'Incorporar reglas de validación en los sistemas de captura',
    obligatorio: false,
    fases: [2],
  },
  { grupo: 'Registros', texto: 'Corregir los errores en la fuente', obligatorio: true, fases: [1] },
  {
    grupo: 'Calidad',
    texto: 'Contar con plan general, documento metodológico y ficha para las operaciones de difusión pública',
    obligatorio: true,
    fases: [2],
  },
  {
    grupo: 'Calidad',
    texto: 'Aplicar controles de consistencia antes de toda difusión',
    obligatorio: true,
    fases: [1],
  },
  {
    grupo: 'Calidad',
    texto: 'Realizar auditorías internas con base en la NTC PE 1000:2020',
    obligatorio: true,
    fases: [3],
  },
  {
    grupo: 'Confidencialidad',
    texto: 'Entregar datos individuales solo con acuerdo de intercambio o anonimización',
    obligatorio: true,
    fases: [1],
  },
  { grupo: 'Difusión', texto: 'Publicar un calendario de difusión', obligatorio: true, fases: [2] },
  {
    grupo: 'Difusión',
    texto: 'Disponer conjuntos de datos abiertos anonimizados',
    obligatorio: false,
    fases: [3],
  },
]

/** Fases de la ruta de implementación (capítulo 14, secciones 14.3 y 14.5). */
export const FASES: Record<1 | 2 | 3, { nombre: string; anios: string }> = {
  1: { nombre: 'Fundamentos', anios: '2027' },
  2: { nombre: 'Consolidación', anios: '2028' },
  3: { nombre: 'Profundización', anios: '2029 y 2030' },
}

/** Tabla 22. Metas por objetivo específico (valores acumulados al cierre de cada año). */
export const METAS: readonly {
  objetivo: number
  corto: string
  indicador: string
  m2027: string
  m2028: string
  m2030: string
}[] = [
  {
    objetivo: 1,
    corto: 'Oferta y necesidades de información',
    indicador:
      'Inventarios de operaciones, indicadores, registros y necesidades con versión aprobada y actualizada en la vigencia',
    m2027: 'Cuatro inventarios aprobados en versión inicial',
    m2028: 'Cuatro inventarios actualizados y catálogo de indicadores publicado',
    m2030: 'Inventarios actualizados cada año y plan estadístico institucional evaluado',
  },
  {
    objetivo: 2,
    corto: 'Roles y responsabilidades',
    indicador:
      'Proporción de registros, indicadores y operaciones inventariados con dependencia responsable designada',
    m2027: '100 % de los elementos inventariados con responsable',
    m2028: '100 % con responsable y enlace con suplente vigente',
    m2030: '100 % y matriz de responsabilidades revisada tras cada cambio de estructura',
  },
  {
    objetivo: 3,
    corto: 'Registros priorizados',
    indicador: 'Registros priorizados con diagnóstico, plan de fortalecimiento y diccionario de datos',
    m2027: 'Dos registros piloto diagnosticados con diccionario',
    m2028: 'Entre dos y cuatro registros adicionales con plan en ejecución',
    m2030: 'Todos los registros priorizados con diccionario y metadatos publicados',
  },
  {
    objetivo: 4,
    corto: 'NTC PE 1000:2020 en las operaciones',
    indicador: 'Operaciones de difusión pública con plan general, documento metodológico y ficha metodológica',
    m2027: 'Operación piloto con ficha metodológica y plan general',
    m2028: 'Operaciones de nivel intermedio documentadas y operación piloto en nivel completo',
    m2030: 'Auditoría interna realizada y solicitud de evaluación presentada al DANE',
  },
  {
    objetivo: 5,
    corto: 'Datos personales y reserva estadística',
    indicador:
      'Proporción de entregas de datos individuales realizadas con acuerdo de intercambio o anonimización',
    m2027: '100 % de las entregas con acuerdo o anonimización',
    m2028: '100 % y registro de entregas en operación',
    m2030: '100 % y ningún incidente de reidentificación registrado',
  },
  {
    objetivo: 6,
    corto: 'Accesibilidad de la información',
    indicador:
      'Proporción de productos difundidos en la fecha del calendario y documentación metodológica publicada',
    m2027: 'Calendario de difusión de 2028 publicado en diciembre de 2027',
    m2028: '90 % de los productos difundidos en la fecha anunciada',
    m2030: '95 % en la fecha anunciada y conjuntos de datos abiertos anonimizados publicados',
  },
  {
    objetivo: 7,
    corto: 'Interoperabilidad y reproducibilidad',
    indicador: 'Cifras de mayor uso calculadas con definición común y proceso reproducible',
    m2027: 'Diez indicadores con definición común adoptada',
    m2028: 'Diez indicadores con cálculo reproducible en repositorio',
    m2030: 'Operaciones de nivel intermedio migradas a procesos reproducibles',
  },
]
