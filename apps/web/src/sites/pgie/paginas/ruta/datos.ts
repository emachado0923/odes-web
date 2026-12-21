/**
 * Contenido de la página «Ruta 2026-2030», tomado del capítulo 14 (cronograma,
 * fases y piloto) y del capítulo 15 (seguimiento) de la política.
 *
 * - AÑOS: los hitos de la Tabla 62 y la Figura 23, con su mes, y lo que se hace
 *   en cada semestre según las secciones 14.7 y 14.9 (Tabla 66). Los hitos de
 *   2026 que hablan del proceso interno de escritura del documento no se
 *   muestran: el año se cuenta como formulación y adopción.
 * - PRINCIPAL marca los seis hitos que la Figura 23 señala en el diagrama.
 * - INDICADORES: la Tabla 69 por mecanismo, con las metas intermedias de la
 *   Tabla 72 asociadas a cada indicador.
 */

export type Hito = {
  /** Mes del año (1 a 12). */
  mes: number
  texto: string
  responde: string
  evidencia: string
  /** Uno de los seis hitos que la Figura 23 marca en el cronograma general. */
  principal?: boolean
}

export type Tramo = { cuando: string; que: string }

export type Anio = {
  anio: number
  /** Parte del cronograma (sección 14.6). */
  parte: string
  /** Fase de la ruta (sección 14.3), si la hay. */
  fase?: string
  resumen: string
  hitos: Hito[]
  tramos: Tramo[]
}

export const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const

export const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'] as const

const COMITE = 'Comité Institucional de Gestión y Desempeño'

export const AÑOS: readonly Anio[] = [
  {
    anio: 2026,
    parte: 'Formulación',
    resumen: 'Sapiencia escribe la política y la adopta. Este año no cuenta dentro de los cuatro de la política: los prepara.',
    hitos: [
      {
        mes: 3,
        texto: 'Alcance y estructura de la política definidos',
        responde: 'Equipo del OdeS',
        evidencia: 'Documento de alcance y esquema de capítulos',
      },
      {
        mes: 11,
        texto: 'Política aprobada por el Comité Institucional de Gestión y Desempeño',
        responde: COMITE,
        evidencia: 'Acta de la sesión del comité',
      },
      {
        mes: 12,
        texto: 'Política adoptada por acto administrativo y Mesa Técnica de Información Estadística creada',
        responde: 'Dirección General',
        evidencia: 'Acto administrativo de adopción',
        principal: true,
      },
    ],
    tramos: [
      {
        cuando: 'Enero a marzo',
        que: 'Se estudian los referentes (el Manual Operativo del MIPG, la NTC PE 1000:2020, la Ley 2335 de 2023 y las guías del DANE) y se decide que el Observatorio de Sapiencia (OdeS) lidere la política.',
      },
      { cuando: 'Abril a septiembre', que: 'Se escribe la política, capítulo por capítulo.' },
      {
        cuando: 'Diciembre',
        que: 'El acto de adopción fija la vigencia, designa al OdeS como dependencia líder técnica, crea la Mesa Técnica y ordena el plan estadístico institucional. Cada dependencia designa su enlace de información y su suplente, y el plan de acción de 2027 incluye el piloto.',
      },
    ],
  },
  {
    anio: 2027,
    parte: 'Piloto e implementación',
    fase: 'Fase 1: fundamentos',
    resumen: 'Primero se prueba en pequeño; después, con lo aprendido, se ponen las bases en toda la entidad.',
    hitos: [
      {
        mes: 1,
        texto: 'Mesa técnica instalada y plan del piloto aprobado: empieza el piloto',
        responde: 'Dependencia líder y mesa técnica',
        evidencia: 'Acta de instalación y plan de trabajo',
        principal: true,
      },
      {
        mes: 4,
        texto: 'Diagnóstico de la capacidad estadística aprobado',
        responde: COMITE,
        evidencia: 'Documento de diagnóstico y acta de aprobación',
      },
      {
        mes: 6,
        texto: 'Informe del piloto y decisión sobre la implementación plena',
        responde: COMITE,
        evidencia: 'Informe del piloto y acta de decisión',
        principal: true,
      },
      {
        mes: 12,
        texto: 'Inventarios completos aprobados y calendario de difusión de 2028 publicado',
        responde: 'Dependencia líder',
        evidencia: 'Inventarios aprobados y calendario en la página web',
      },
    ],
    tramos: [
      {
        cuando: 'Enero a junio',
        que: 'Piloto: los procedimientos y formatos se prueban con una operación estadística, dos registros administrativos y dos dependencias.',
      },
      {
        cuando: 'Julio a diciembre',
        que: 'Cierre de fundamentos: los cuatro inventarios y el glosario institucional; los procedimientos ya probados entran al Sistema Integrado de Gestión; todas las dependencias revisan la consistencia de sus cifras antes de publicarlas, y se incorpora el plan de capacitación.',
      },
    ],
  },
  {
    anio: 2028,
    parte: 'Implementación',
    fase: 'Fase 2: consolidación',
    resumen: 'Se fortalecen los registros priorizados, se documentan las operaciones y se publica el catálogo de indicadores.',
    hitos: [
      {
        mes: 12,
        texto: 'Plan estadístico institucional aprobado',
        responde: COMITE,
        evidencia: 'Plan aprobado y acta',
        principal: true,
      },
    ],
    tramos: [
      {
        cuando: 'Enero a junio',
        que: 'Se diagnostican de dos a cuatro registros priorizados y se formulan sus planes de fortalecimiento; empieza la documentación de las operaciones de nivel intermedio y la operación piloto llega al nivel completo.',
      },
      {
        cuando: 'Julio a diciembre',
        que: 'Diccionarios y metadatos de los registros priorizados, catálogo de indicadores en la web, primera consulta de satisfacción completa, inventarios actualizados y plan estadístico institucional, que programa 2029 y 2030.',
      },
    ],
  },
  {
    anio: 2029,
    parte: 'Implementación',
    fase: 'Fase 3: profundización',
    resumen: 'Llegan la primera auditoría con la norma técnica y los primeros datos abiertos.',
    hitos: [
      {
        mes: 12,
        texto: 'Primera auditoría interna con la NTC PE 1000:2020 realizada',
        responde: 'Auditores internos',
        evidencia: 'Informe de auditoría',
        principal: true,
      },
    ],
    tramos: [
      {
        cuando: 'Enero a junio',
        que: 'Segundo diagnóstico de la capacidad estadística, que mide el avance frente a la línea de base de 2027, e inicio de los estándares de metadatos DDI y Dublin Core.',
      },
      {
        cuando: 'Julio a diciembre',
        que: 'Primeros conjuntos de datos abiertos anonimizados, operaciones de nivel intermedio llevadas a procesos reproducibles y primera auditoría interna, sobre la operación piloto.',
      },
    ],
  },
  {
    anio: 2030,
    parte: 'Implementación y cierre',
    fase: 'Fase 3: profundización',
    resumen: 'Sapiencia pide al DANE que evalúe la calidad de su información y evalúa la política.',
    hitos: [
      {
        mes: 6,
        texto: 'Solicitud de evaluación presentada al DANE',
        responde: 'Comité y dependencia líder',
        evidencia: 'Comunicación de solicitud y soportes',
      },
      {
        mes: 12,
        texto: 'Evaluación de la política concluida',
        responde: 'Dependencia líder y Oficina de Planeación',
        evidencia: 'Informe de evaluación publicado',
        principal: true,
      },
    ],
    tramos: [
      {
        cuando: 'Enero a junio',
        que: 'Se prepara y se presenta la solicitud de evaluación de la calidad estadística ante el DANE, y se cierran los planes de mejoramiento.',
      },
      {
        cuando: 'Julio a diciembre',
        que: 'Evaluación de la política, actualización del diagnóstico y formulación de la política del periodo siguiente.',
      },
    ],
  },
]

/* ---------- Piloto, enero a junio de 2027 (Tabla 64 y Figura 25) ---------- */

export type FilaPiloto = {
  actividad: string
  /** Meses de 2027 en que ocurre (1 a 6). */
  desde: number
  hasta: number
  /** Hito del piloto que la Figura 25 marca en ese mes. */
  hito?: number
  /** Fila resumen del diagnóstico de 12 semanas. */
  resumen?: boolean
}

export const PILOTO: readonly FilaPiloto[] = [
  { actividad: 'Instalar la Mesa Técnica y aprobar su reglamento', desde: 1, hasta: 1, hito: 1 },
  { actividad: 'Plan de trabajo con criterios de éxito y equipo del diagnóstico', desde: 1, hasta: 1 },
  { actividad: 'Confirmar la operación y los dos registros piloto', desde: 1, hasta: 1 },
  { actividad: 'Diagnóstico de la capacidad estadística (12 semanas)', desde: 2, hasta: 4, resumen: true },
  { actividad: 'Recopilación documental y autodiagnóstico del DANE', desde: 2, hasta: 2 },
  { actividad: 'Mesas de trabajo con todas las dependencias', desde: 2, hasta: 3 },
  { actividad: 'Primera versión de los inventarios de operaciones, indicadores y necesidades', desde: 3, hasta: 3 },
  { actividad: 'Definiciones comunes de los 10 indicadores de mayor uso', desde: 3, hasta: 4 },
  { actividad: 'Diagnóstico de los dos registros piloto', desde: 3, hasta: 5 },
  { actividad: 'Árbol de problemas, nivel de implementación y diagnóstico aprobado', desde: 4, hasta: 4, hito: 4 },
  { actividad: 'Revisión previa a la difusión en todos los productos del OdeS', desde: 3, hasta: 5 },
  { actividad: 'Diccionario y metadatos del registro de beneficiarios', desde: 4, hasta: 5 },
  { actividad: 'Ficha metodológica y plan general de la operación piloto', desde: 4, hasta: 5 },
  { actividad: 'Consulta corta de satisfacción y priorización de brechas', desde: 5, hasta: 5 },
  { actividad: 'Evaluación del piloto, informe al Comité y decisión', desde: 6, hasta: 6, hito: 6 },
]

/** Tabla 65: componentes del piloto, su alcance y su criterio de éxito. */
export const CRITERIOS_PILOTO: readonly { componente: string; alcance: string; criterio: string }[] = [
  {
    componente: 'Operación estadística piloto',
    alcance: 'Caracterización periódica de la población beneficiaria, a cargo del OdeS',
    criterio: 'Ficha metodológica y plan general elaborados y revisados en la mesa técnica',
  },
  {
    componente: 'Registro piloto de fondos',
    alcance: 'Registro de beneficiarios del Programa Único de Acceso y Permanencia',
    criterio: 'Ficha de diagnóstico, diccionario de datos y metadatos elaborados y publicados en la intranet',
  },
  {
    componente: 'Registro piloto de programas',
    alcance: 'Un registro de los programas de la Subdirección para la Gestión de la Educación Postsecundaria',
    criterio: 'Ficha de diagnóstico elaborada y plan de fortalecimiento propuesto',
  },
  {
    componente: 'Diagnóstico de la capacidad estadística',
    alcance: 'Todas las dependencias, en doce semanas',
    criterio: 'Documento aprobado por el comité en abril de 2027 con el nivel de implementación identificado',
  },
  {
    componente: 'Inventarios iniciales',
    alcance: 'Primera versión de los inventarios de operaciones, indicadores y necesidades',
    criterio: 'Inventarios revisados en la mesa técnica con participación de al menos 80 % de las dependencias',
  },
  {
    componente: 'Definiciones comunes',
    alcance: 'Diez indicadores de mayor uso',
    criterio: 'Definiciones adoptadas en acta de la mesa técnica e incorporadas al glosario',
  },
  {
    componente: 'Revisión previa a la difusión',
    alcance: 'Todos los productos del OdeS publicados durante el piloto',
    criterio: 'Todos los productos con registro de revisión por una persona distinta del autor',
  },
  {
    componente: 'Mesa técnica',
    alcance: 'Sesiones ordinarias cada dos meses y extraordinarias según necesidad',
    criterio: 'Al menos tres sesiones con quórum y actas aprobadas',
  },
  {
    componente: 'Consulta de satisfacción',
    alcance: 'Versión corta aplicada a usuarios internos y externos del directorio de actores',
    criterio: 'Resultados tabulados e incorporados en la priorización de brechas',
  },
  {
    componente: 'Tiempos y carga',
    alcance: 'Registro de la duración real y de las horas dedicadas por las dependencias piloto',
    criterio: 'Bitácora completa y diferencias explicadas en el informe del piloto',
  },
]

/* ---------- Fases (Figura 22 y Tabla 60) ---------- */

export type Fase = {
  numero: number
  nombre: string
  cuando: string
  idea: string
  acciones: { accion: string; producto: string }[]
}

export const FASES: readonly Fase[] = [
  {
    numero: 1,
    nombre: 'Fundamentos',
    cuando: '2027',
    idea: 'Lo que es condición de todo lo demás.',
    acciones: [
      { accion: 'Adoptar la política y crear la mesa técnica', producto: 'Acto administrativo' },
      { accion: 'Designar la dependencia líder y los enlaces', producto: 'Comunicaciones de designación' },
      { accion: 'Hacer el diagnóstico de la capacidad estadística', producto: 'Diagnóstico aprobado' },
      { accion: 'Elaborar los cuatro inventarios y el directorio de actores', producto: 'Inventarios aprobados' },
      { accion: 'Adoptar definiciones comunes de los indicadores de mayor uso', producto: 'Glosario institucional' },
      { accion: 'Revisar la consistencia de todos los productos antes de publicarlos', producto: 'Registros de revisión' },
    ],
  },
  {
    numero: 2,
    nombre: 'Consolidación',
    cuando: '2028',
    idea: 'Fortalecer las fuentes y documentar cómo se produce cada cifra.',
    acciones: [
      {
        accion: 'Diagnosticar los registros priorizados y formular sus planes de fortalecimiento',
        producto: 'Fichas resumen y planes',
      },
      { accion: 'Elaborar diccionarios y metadatos de los registros priorizados', producto: 'Diccionarios publicados' },
      { accion: 'Documentar las operaciones de nivel intermedio', producto: 'Planes generales, documentos y fichas' },
      { accion: 'Publicar el calendario de difusión y el catálogo de indicadores', producto: 'Publicaciones en la web' },
      { accion: 'Aplicar la primera consulta de satisfacción', producto: 'Informe de resultados' },
      { accion: 'Elaborar el plan estadístico institucional', producto: 'Plan aprobado' },
    ],
  },
  {
    numero: 3,
    nombre: 'Profundización',
    cuando: '2029 y 2030',
    idea: 'Auditar, abrir los datos y prepararse para la evaluación del DANE.',
    acciones: [
      { accion: 'Primera auditoría interna con la NTC PE 1000:2020', producto: 'Informe de auditoría' },
      { accion: 'Publicar conjuntos de datos abiertos anonimizados', producto: 'Conjuntos publicados' },
      { accion: 'Implementar los estándares DDI y Dublin Core', producto: 'Catálogo de metadatos' },
      { accion: 'Llevar las operaciones a procesos reproducibles', producto: 'Repositorio con los programas' },
      { accion: 'Preparar la evaluación del DANE', producto: 'Solicitud de evaluación' },
    ],
  },
]

/** Sección 14.4: lo que debe existir para pasar de una fase a la siguiente. */
export const CONDICIONES: readonly { de: string; a: string; cuando: string; lista: string[] }[] = [
  {
    de: 'Fundamentos',
    a: 'Consolidación',
    cuando: 'Se verifica en el informe anual de 2027.',
    lista: [
      'La política adoptada.',
      'La dependencia líder y los enlaces de información designados.',
      'La mesa técnica funcionando, con al menos tres sesiones realizadas.',
      'El diagnóstico de la capacidad estadística aprobado.',
      'Los cuatro inventarios elaborados.',
    ],
  },
  {
    de: 'Consolidación',
    a: 'Profundización',
    cuando: 'Se verifica en el informe anual de 2028.',
    lista: [
      'Al menos dos registros priorizados diagnosticados y con su plan de fortalecimiento en ejecución.',
      'Las operaciones de nivel intermedio documentadas.',
      'El calendario de difusión publicado.',
      'El plan estadístico institucional aprobado.',
    ],
  },
]

/* ---------- Indicadores (Tabla 69) y metas intermedias (Tabla 72) ---------- */

export type Meta = { semestre: string; meta: string }

export type Indicador = {
  numero: number
  nombre: string
  /** La fórmula de la Tabla 69, dicha en palabras. */
  mide: string
  periodicidad: 'Semestral' | 'Anual'
  metas: Meta[]
  /** Sus metas se muestran en «La política en breve» (Tabla 22), no aquí. */
  metasEnBreve?: boolean
  nota?: string
}

export const MECANISMOS: readonly { nombre: string; indicadores: Indicador[] }[] = [
  {
    nombre: 'Planeación estadística',
    indicadores: [
      {
        numero: 1,
        nombre: 'Inventarios actualizados',
        mide: 'Cuántos de los cuatro inventarios se actualizaron en la vigencia.',
        periodicidad: 'Anual',
        metas: [{ semestre: '2027-2', meta: '100 %: los cuatro inventarios aprobados' }],
      },
      {
        numero: 2,
        nombre: 'Acciones de la parte estratégica cumplidas',
        mide: 'Qué porcentaje de las acciones programadas se cumplió.',
        periodicidad: 'Semestral',
        metas: [
          { semestre: '2027-1', meta: 'Se reportan las actividades del piloto cumplidas' },
          { semestre: '2027-2', meta: '80 % de las acciones del semestre' },
        ],
      },
    ],
  },
  {
    nombre: 'Registros administrativos',
    indicadores: [
      {
        numero: 3,
        nombre: 'Registros con diccionario y metadatos',
        mide: 'Qué parte de los registros del inventario está documentada.',
        periodicidad: 'Semestral',
        metas: [
          { semestre: '2028-2', meta: '30 % del inventario y todos los priorizados' },
          { semestre: '2030-2', meta: '60 % de los registros' },
        ],
      },
      {
        numero: 4,
        nombre: 'Registros priorizados diagnosticados',
        mide: 'Qué parte de los registros priorizados ya tiene diagnóstico.',
        periodicidad: 'Anual',
        metas: [{ semestre: '2028-1', meta: 'Al menos 50 %, con los dos del piloto' }],
      },
      {
        numero: 5,
        nombre: 'Unicidad en registros priorizados',
        mide: 'Qué parte de los registros revisados no tiene duplicados por su llave.',
        periodicidad: 'Semestral',
        metas: [{ semestre: '2029-1', meta: '95 % sin duplicados' }],
      },
    ],
  },
  {
    nombre: 'Calidad estadística',
    indicadores: [
      {
        numero: 6,
        nombre: 'Operaciones con documentación mínima según su nivel',
        mide: 'Qué parte de las operaciones del inventario tiene su documentación completa.',
        periodicidad: 'Semestral',
        metas: [
          { semestre: '2028-1', meta: '50 % de las operaciones' },
          { semestre: '2029-2', meta: '90 % de las operaciones' },
        ],
      },
      {
        numero: 7,
        nombre: 'Productos con revisión previa registrada',
        mide: 'Qué parte de los productos publicados pasó por la revisión antes de salir.',
        periodicidad: 'Semestral',
        metas: [
          { semestre: '2027-1', meta: '100 % de los productos del OdeS' },
          { semestre: '2027-2', meta: '100 % en todas las dependencias' },
        ],
      },
      {
        numero: 8,
        nombre: 'Correcciones de cifras publicadas',
        mide: 'Cuántas cifras publicadas se corrigieron por un error.',
        periodicidad: 'Semestral',
        metas: [{ semestre: '2029-2', meta: '20 % menos que en 2028' }],
        nota: 'No tiene meta de reducción al comienzo: al revisar mejor se encuentran más errores, y una meta temprana invitaría a no registrarlos.',
      },
    ],
  },
  {
    nombre: 'Difusión',
    indicadores: [
      {
        numero: 9,
        nombre: 'Cumplimiento del calendario',
        mide: 'Qué parte de los productos se publicó en la fecha anunciada.',
        periodicidad: 'Semestral',
        metas: [],
        metasEnBreve: true,
      },
      {
        numero: 10,
        nombre: 'Satisfacción de usuarios',
        mide: 'Qué parte de quienes responden la consulta se declara satisfecha o muy satisfecha.',
        periodicidad: 'Anual',
        metas: [
          { semestre: '2028-2', meta: 'Línea de base con la primera consulta completa' },
          { semestre: '2030-2', meta: '5 puntos más que en 2028' },
        ],
      },
    ],
  },
]
