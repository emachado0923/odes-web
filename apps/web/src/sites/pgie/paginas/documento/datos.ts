/**
 * Datos de la página «Documento y formatos», tomados del documento de la
 * política (verificados contra su texto):
 *
 * - CAPITULOS: los 17 capítulos con la página del PDF en que empieza cada uno
 *   (índice de contenido; la página impresa al pie coincide con la del PDF).
 *   El resumen de cada uno sale de la sección 1.3 y del índice.
 * - ROLES: la Tabla 1 (sección 1.7, «Ruta de lectura del documento por tipo de
 *   destinatario»), con los capítulos prioritarios y el uso de cada rol.
 * - ANEXOS: los 20 formatos del capítulo 17. `paginas` es el rango de páginas
 *   del PDF que ocupa cada formato, de su título al final de su tabla; el PDF
 *   suelto de apps/web/public/pgie/anexos lleva esas páginas enteras, así que
 *   cuando dos formatos comparten una página, los dos archivos la traen.
 *   `kb` es el peso de cada archivo (KiB, como los 8,5 MB del documento).
 * - SIGLAS: la tabla «Siglas y abreviaturas» (página 11).
 */
import type { IdTema } from '../../rutas'

export interface Capitulo {
  numero: number
  titulo: string
  pagina: number
  resumen: string
  /** Página temática del micrositio que lo explica, si la hay. */
  tema?: IdTema
  /** Los capítulos 8, 9 y 10 son los tres mecanismos de la política. */
  mecanismo?: 1 | 2 | 3
}

export const CAPITULOS: readonly Capitulo[] = [
  {
    numero: 1,
    titulo: 'Presentación e introducción',
    pagina: 12,
    resumen: 'Qué es el documento, para qué sirve, a quién va dirigido y cómo leerlo según tu rol.',
  },
  {
    numero: 2,
    titulo: 'Marco normativo y de referencia',
    pagina: 19,
    resumen: 'Las normas en que se apoya: la Ley 2335 de 2023, el MIPG, la protección de datos y las normas técnicas del DANE.',
  },
  {
    numero: 3,
    titulo: 'Marco conceptual',
    pagina: 32,
    resumen: 'Los términos que usa la política, con un solo significado y trazables a las definiciones del DANE.',
    tema: 'cifras',
  },
  {
    numero: 4,
    titulo: 'Contexto institucional y ecosistema de datos',
    pagina: 45,
    resumen: 'Sapiencia, sus programas y los actores que producen y usan información sobre la educación postsecundaria en Medellín.',
  },
  {
    numero: 5,
    titulo: 'Diagnóstico de la capacidad estadística',
    pagina: 69,
    resumen: 'El método para diagnosticar con qué condiciones produce y usa la entidad su información estadística.',
  },
  {
    numero: 6,
    titulo: 'La política',
    pagina: 89,
    resumen: 'La política propiamente dicha: su declaración, sus objetivos, sus principios y sus lineamientos.',
    tema: 'politica',
  },
  {
    numero: 7,
    titulo: 'Gobernanza, roles y responsabilidades',
    pagina: 101,
    resumen: 'El comité, la dependencia líder, la mesa técnica y las dependencias productoras con sus enlaces.',
    tema: 'responsables',
  },
  {
    numero: 8,
    titulo: 'Planeación estadística',
    pagina: 116,
    resumen: 'Los actores y los inventarios de la información que se produce y de la que se necesita.',
    mecanismo: 1,
  },
  {
    numero: 9,
    titulo: 'Fortalecimiento de los registros administrativos',
    pagina: 133,
    resumen: 'El diagnóstico, el diseño, la documentación y la anonimización de los registros.',
    tema: 'viaje',
    mecanismo: 2,
  },
  {
    numero: 10,
    titulo: 'Calidad estadística',
    pagina: 151,
    resumen: 'Las fases del proceso estadístico y los requisitos de la NTC PE 1000:2020.',
    tema: 'viaje',
    mecanismo: 3,
  },
  {
    numero: 11,
    titulo: 'Gestión de indicadores estratégicos',
    pagina: 176,
    resumen: 'Cómo se formula cada indicador, cómo se documenta en su hoja de vida y cómo se calcula y reporta.',
  },
  {
    numero: 12,
    titulo: 'Confidencialidad, protección de datos e intercambio de información',
    pagina: 189,
    resumen: 'Los niveles de acceso, la protección de los datos personales y las reglas para compartir información.',
    tema: 'proteccion',
  },
  {
    numero: 13,
    titulo: 'Difusión, acceso y uso de la información',
    pagina: 201,
    resumen: 'El calendario, los productos y canales, los datos abiertos, las correcciones y la forma de citar las cifras.',
    tema: 'consulta',
  },
  {
    numero: 14,
    titulo: 'Criterios diferenciales y ruta de implementación',
    pagina: 214,
    resumen: 'Los niveles de implementación y la ruta por fases, con su cronograma de 2026 a 2030.',
    tema: 'ruta',
  },
  {
    numero: 15,
    titulo: 'Seguimiento, evaluación y mejora continua',
    pagina: 237,
    resumen: 'Los indicadores de la política, sus informes de seguimiento, sus evidencias y su evaluación.',
  },
  {
    numero: 16,
    titulo: 'Articulación con otras políticas del MIPG',
    pagina: 248,
    resumen: 'Cómo se conecta con Gobierno Digital, Seguridad Digital, Transparencia, Gestión Documental y las demás.',
  },
  {
    numero: 17,
    titulo: 'Anexos',
    pagina: 257,
    resumen: 'Los 20 formatos para poner la política en práctica.',
    tema: 'documento',
  },
]

export function capitulo(numero: number): Capitulo {
  const c = CAPITULOS.find((x) => x.numero === numero)
  if (!c) throw new Error(`Capítulo desconocido: ${numero}`)
  return c
}

/** Numeral de capítulo como en el documento: «01», «17». */
export function numeral(numero: number): string {
  return String(numero).padStart(2, '0')
}

export type IdRol = 'externos' | 'direccion' | 'enlaces' | 'lider' | 'ti' | 'juridica' | 'planeacion' | 'control'

export interface Rol {
  id: IdRol
  /** Nombre corto del botón. */
  nombre: string
  /** Destinatario tal como lo nombra la Tabla 1. */
  destinatario: string
  /** Quiénes son, en una frase (secciones 1.4, 1.7, 1.8 y 7.5). */
  quienes: string
  capitulos: readonly number[]
  /** El rol lee todo el documento; `capitulos` son los de especial atención. */
  todos?: boolean
  /** El rol usa también los anexos. */
  anexos?: boolean
  /** Uso que puede dar al contenido (columna «Uso» de la Tabla 1). */
  uso: string
}

/** Orden del selector: primero el público del micrositio; luego, el de la Tabla 1. */
export const ROLES: readonly Rol[] = [
  {
    id: 'externos',
    nombre: 'Usuarios externos',
    destinatario: 'Usuarios externos',
    quienes: 'Organismos de control, Concejo de Medellín, instituciones de educación superior y ciudadanía.',
    capitulos: [1, 3, 13],
    uso: 'Conocer las reglas de producción y difusión, los términos empleados y los medios de acceso a la información.',
  },
  {
    id: 'direccion',
    nombre: 'Dirección y Comité',
    destinatario: 'Dirección General y Comité Institucional de Gestión y Desempeño',
    quienes: 'Aprueban la política, asignan los recursos y hacen seguimiento a su implementación.',
    capitulos: [1, 6, 7, 14, 15],
    uso: 'Aprobar la política, asignar recursos, designar responsables y recibir los informes de seguimiento.',
  },
  {
    id: 'enlaces',
    nombre: 'Enlaces y dependencias productoras',
    destinatario: 'Enlaces de información y dependencias productoras',
    quienes:
      'Las dependencias que originan registros, calculan indicadores o hacen operaciones estadísticas, y la persona que cada una designa como su enlace de información.',
    capitulos: [3, 7, 8, 9, 10],
    anexos: true,
    uso: 'Diligenciar inventarios y formatos, documentar registros y operaciones, aplicar controles de consistencia.',
  },
  {
    id: 'lider',
    nombre: 'Dependencia líder',
    destinatario: 'Dependencia líder',
    quienes: 'El Observatorio de Sapiencia (OdeS), que coordina la parte técnica de la política.',
    capitulos: [5, 8, 10, 13, 15],
    todos: true,
    uso: 'Coordinar la implementación, consolidar inventarios, elaborar informes y custodiar evidencias.',
  },
  {
    id: 'ti',
    nombre: 'Tecnologías de la información',
    destinatario: 'Área de tecnologías de la información',
    quienes: 'Custodia la infraestructura donde se capturan, almacenan y procesan los datos, y administra los sistemas y las bases.',
    capitulos: [7, 9, 12, 13, 16],
    uso: 'Implementar controles de captura, custodiar bases, gestionar accesos y soportar la difusión.',
  },
  {
    id: 'juridica',
    nombre: 'Oficina Jurídica',
    destinatario: 'Oficina Jurídica',
    quienes: 'Se ocupa de la base normativa de la política, de las responsabilidades que asigna y de la protección de los datos.',
    capitulos: [2, 7, 12],
    uso: 'Sustentar el acto de adopción, revisar acuerdos de intercambio y condiciones de tratamiento de datos.',
  },
  {
    id: 'planeacion',
    nombre: 'Oficina de Planeación',
    destinatario: 'Oficina de Planeación',
    quienes: 'Verifica que las acciones de la política entren en el plan de acción de cada vigencia.',
    capitulos: [5, 8, 11, 14, 15],
    uso: 'Incorporar acciones en el plan de acción, articular indicadores estratégicos y reportar el FURAG.',
  },
  {
    id: 'control',
    nombre: 'Control Interno',
    destinatario: 'Oficina de Control Interno',
    quienes: 'Incluye la política en sus auditorías y verifica lo que reporta la dependencia líder.',
    capitulos: [10, 14, 15],
    uso: 'Incluir la política en el plan anual de auditoría y verificar las evidencias reportadas.',
  },
]

/** Lectura en tres momentos que la sección 1.7 recomienda a los enlaces de información. */
export const MOMENTOS_ENLACES: readonly { cuando: string; capitulos: readonly number[]; consulta?: readonly number[]; formatos?: boolean }[] = [
  { cuando: 'Al ser designado', capitulos: [1, 3, 7] },
  { cuando: 'Al empezar los inventarios y el diagnóstico', capitulos: [8, 9], consulta: [5], formatos: true },
  { cuando: 'Al documentar una operación o difundir un producto', capitulos: [10, 12, 13] },
]

export type IdGrupo = 'planear' | 'registros' | 'calidad' | 'intercambio' | 'seguimiento'

export const GRUPOS: readonly { id: IdGrupo; titulo: string; bajada: string }[] = [
  {
    id: 'planear',
    titulo: 'Planear e inventariar',
    bajada: 'Para saber qué información produce Sapiencia, cuál le piden y qué cambia.',
  },
  {
    id: 'registros',
    titulo: 'Registros y datos',
    bajada: 'Para documentar las bases, diagnosticar los registros y anonimizar antes de entregar.',
  },
  {
    id: 'calidad',
    titulo: 'Calidad y difusión',
    bajada: 'Para revisar cada cifra antes de publicarla, anunciar qué se publica y escuchar a quien la usa.',
  },
  {
    id: 'intercambio',
    titulo: 'Intercambio y confidencialidad',
    bajada: 'Para pedir datos detallados y comprometerse a cuidarlos.',
  },
  {
    id: 'seguimiento',
    titulo: 'Seguimiento',
    bajada: 'Para organizar el piloto, dejar constancia de las decisiones y revisar la política.',
  },
]

export interface Anexo {
  numero: number
  nombre: string
  grupo: IdGrupo
  /** Para qué sirve. */
  para: string
  /** Quién lo diligencia y cuándo. */
  quien: string
  /** Campos principales, en una línea. */
  campos: string
  /** Páginas del PDF que ocupa: [primera, última]. */
  paginas: readonly [number, number]
  archivo: string
  kb: number
  /** Algo más que traen sus páginas, además de otros anexos. */
  nota?: string
}

export const ANEXOS: readonly Anexo[] = [
  {
    numero: 1,
    nombre: 'Formulario de caracterización de operaciones estadísticas',
    grupo: 'planear',
    para: 'Describir de la misma manera cada operación estadística, para compararlas, encontrar duplicidades y vacíos y asignarle su nivel de exigencia.',
    quien: 'La dependencia responsable de la operación, con la dependencia líder, al hacer el inventario y en cada actualización anual.',
    campos:
      '23 campos: nombre, dependencia, objetivos, tipo de operación, universo, unidades, fuentes, cobertura, periodicidad, variables, indicadores, desagregaciones, documentación y nivel de exigencia propuesto.',
    paginas: [257, 258],
    archivo: 'anexo-01-caracterizacion-operaciones-estadisticas.pdf',
    kb: 664,
    nota: 'La primera página trae también la introducción del capítulo de anexos.',
  },
  {
    numero: 2,
    nombre: 'Formulario de caracterización de indicadores',
    grupo: 'planear',
    para: 'Documentar cada indicador. Diligenciado y aprobado, se convierte en la hoja de vida que se publica en el catálogo de indicadores.',
    quien: 'La dependencia que calcula el indicador, al hacer el inventario y cada vez que se propone uno nuevo o se modifica uno.',
    campos:
      'Código, nombre, tipo, definición, fórmula, numerador, denominador, unidad, fuente, periodicidad, desagregaciones, responsable, interpretación, limitaciones e historial de cambios, con un ejemplo.',
    paginas: [259, 260],
    archivo: 'anexo-02-caracterizacion-indicadores.pdf',
    kb: 666,
  },
  {
    numero: 3,
    nombre: 'Formulario de caracterización de registros administrativos',
    grupo: 'planear',
    para: 'Completar el registro de activos de información con lo necesario para valorar el potencial estadístico de cada registro y priorizarlo para el diagnóstico.',
    quien: 'La dependencia productora del registro, al hacer el inventario y en cada actualización.',
    campos:
      '20 campos: nombre, dependencia, custodio, objetivo, medio de almacenamiento, unidad de registro, identificadores, variables, coberturas, volumen, clasificación, datos sensibles, problemas conocidos y potencial estadístico.',
    paginas: [260, 261],
    archivo: 'anexo-03-caracterizacion-registros-administrativos.pdf',
    kb: 666,
  },
  {
    numero: 4,
    nombre: 'Formulario de caracterización de demandas de información',
    grupo: 'planear',
    para: 'Registrar cada necesidad de información con el detalle suficiente para compararla con lo que ya se produce.',
    quien: 'Se aplica a los actores internos y externos al hacer el inventario de necesidades y cada año: en mesas de trabajo, en reuniones o en línea.',
    campos:
      'Una fila por necesidad: actor, tema, descripción, variables, desagregación territorial y poblacional, periodicidad, uso previsto, prioridad, situación actual y fuente actual.',
    paginas: [261, 262],
    archivo: 'anexo-04-caracterizacion-demandas-informacion.pdf',
    kb: 666,
  },
  {
    numero: 6,
    nombre: 'Registro de requerimientos de información',
    grupo: 'planear',
    para: 'Documentar la atención de cada solicitud de información estadística y encontrar las preguntas que se repiten, para producir esa información de forma regular.',
    quien: 'Lo lleva la dependencia líder con lo que le remiten las dependencias que atienden solicitudes. Se analiza al menos una vez al año.',
    campos:
      'Consecutivo y radicado, fechas de recepción y de respuesta, tipo de solicitante, canal, tema, información solicitada, dependencia que responde, situación, soporte del cálculo y revisión previa.',
    paginas: [263, 264],
    archivo: 'anexo-06-registro-requerimientos-informacion.pdf',
    kb: 666,
  },
  {
    numero: 13,
    nombre: 'Formato de novedad del inventario',
    grupo: 'planear',
    para: 'Avisar que se creó, se modificó o se suprimió una operación estadística, un indicador o un registro administrativo.',
    quien: 'La dependencia donde ocurre el cambio, dentro del mes siguiente. La dependencia líder actualiza el inventario.',
    campos:
      'Tipo de elemento, código y nombre, tipo de novedad, fecha, descripción, justificación, efecto sobre las series y sobre las publicaciones, documentación actualizada y responsable.',
    paginas: [269, 270],
    archivo: 'anexo-13-formato-novedad-inventario.pdf',
    kb: 666,
  },
  {
    numero: 7,
    nombre: 'Modelo de diccionario de datos',
    grupo: 'registros',
    para: 'Describir cada variable de una base: su nombre técnico, su etiqueta, su definición, su tipo y sus valores válidos.',
    quien: 'Las dependencias productoras, para sus registros, y las responsables de operaciones, para sus bases. Cada versión se guarda con su fecha de vigencia.',
    campos: 'Nombre técnico, etiqueta, definición, tipo, valores válidos y clasificación, con un ejemplo de un registro de beneficiarios.',
    paginas: [264, 264],
    archivo: 'anexo-07-modelo-diccionario-datos.pdf',
    kb: 662,
  },
  {
    numero: 8,
    nombre: 'Ficha resumen del diagnóstico de un registro administrativo',
    grupo: 'registros',
    para: 'Resumir el diagnóstico de cada registro priorizado y decir qué tanto se puede aprovechar con fines estadísticos.',
    quien: 'La elabora la dependencia líder y la valida la dependencia productora antes de formular el plan de fortalecimiento.',
    campos:
      'Entorno institucional, recolección, calidad de la base (completitud, validez, unicidad, coherencia, consistencia e identificación), documentación, uso estadístico, fortalezas, debilidades, potencial y recomendaciones.',
    paginas: [264, 265],
    archivo: 'anexo-08-ficha-diagnostico-registro-administrativo.pdf',
    kb: 666,
  },
  {
    numero: 17,
    nombre: 'Estructura del documento de anonimización de una base de datos',
    grupo: 'registros',
    para: 'Dejar por escrito cada decisión que se toma al preparar una base para publicarla como datos abiertos o entregarla a alguien de afuera, hasta comprobar el riesgo que queda.',
    quien: 'La dependencia productora o la responsable de la operación, con el concepto de la dependencia líder. Su primera aplicación se prevé con los datos abiertos de 2029.',
    campos:
      '10 secciones: identificación de la base, finalidad y usuarios, clasificación de las variables, riesgo inicial, técnicas aplicadas, riesgo residual, utilidad, decisión, versiones y responsables.',
    paginas: [273, 274],
    archivo: 'anexo-17-documento-anonimizacion.pdf',
    kb: 666,
  },
  {
    numero: 9,
    nombre: 'Lista de chequeo del proceso estadístico',
    grupo: 'calidad',
    para: 'Verificar, fase por fase, que una operación estadística cumple lo que exige el proceso estadístico.',
    quien: 'Se usa en las auditorías internas de calidad estadística y en la autoevaluación de las operaciones de nivel completo.',
    campos: '25 aspectos en ocho fases, de las necesidades a la evaluación; para cada uno, si se cumple, la evidencia y las observaciones.',
    paginas: [265, 267],
    archivo: 'anexo-09-lista-chequeo-proceso-estadistico.pdf',
    kb: 669,
  },
  {
    numero: 16,
    nombre: 'Estructura de la ficha metodológica de una operación estadística',
    grupo: 'calidad',
    para: 'Contarles a los usuarios, en corto y siempre de la misma forma, cómo se produce una operación estadística. Acompaña sus productos y se publica en la página web.',
    quien: 'La dependencia responsable de cada operación de nivel intermedio o completo, antes de la primera difusión de sus resultados.',
    campos:
      '14 elementos: nombre y sigla, objetivo, alcance, tipo de operación, universo, unidades, cobertura, periodicidad, variables e indicadores, desagregaciones, fuentes, metodología, limitaciones y responsable.',
    paginas: [272, 273],
    archivo: 'anexo-16-ficha-metodologica-operacion.pdf',
    kb: 667,
  },
  {
    numero: 18,
    nombre: 'Registro de revisión previa a la difusión',
    grupo: 'calidad',
    para: 'Dejar constancia de que un producto con cifras se revisó antes de publicarse, y de quién lo revisó.',
    quien: 'Una persona distinta de quien elaboró el producto, antes de publicar cualquier informe, tablero, infografía, presentación o respuesta con cifras.',
    campos:
      '10 campos: producto, fecha y versión, fuente y corte, definiciones, coherencia aritmética, redondeo, comparación, confidencialidad, presentación y resultado.',
    paginas: [274, 275],
    archivo: 'anexo-18-revision-previa-difusion.pdf',
    kb: 666,
  },
  {
    numero: 10,
    nombre: 'Modelo de calendario de difusión',
    grupo: 'calidad',
    para: 'Anunciar con anticipación qué se va a publicar y cuándo, y hacer seguimiento a que se cumpla.',
    quien: 'La dependencia líder, cada año antes de empezar la vigencia. Se revisa en la mesa técnica y se publica en la página web.',
    campos: 'Producto, dependencia, periodo de referencia, fecha prevista, estado y observaciones, donde se justifica cada cambio de fecha.',
    paginas: [267, 267],
    archivo: 'anexo-10-modelo-calendario-difusion.pdf',
    kb: 662,
  },
  {
    numero: 5,
    nombre: 'Formulario de consulta de satisfacción de usuarios',
    grupo: 'calidad',
    para: 'Preguntar a quienes usan las cifras de Sapiencia qué tan fácil es encontrarlas, qué tan útiles y claras son y qué les falta.',
    quien: 'Se aplica al menos una vez al año a los usuarios externos e internos, de preferencia en línea.',
    campos:
      '12 preguntas: tipo de usuario, frecuencia de uso, productos consultados, seis valoraciones de 1 a 5, formatos preferidos, información que no encuentra y sugerencias.',
    paginas: [262, 263],
    archivo: 'anexo-05-consulta-satisfaccion-usuarios.pdf',
    kb: 666,
  },
  {
    numero: 11,
    nombre: 'Formato de solicitud de intercambio o de acceso a microdatos',
    grupo: 'intercambio',
    para: 'Pedirle a Sapiencia un intercambio de información entre entidades o el acceso a microdatos de uso restringido para una investigación.',
    quien: 'La entidad o el investigador que solicita. Lo recibe la dependencia líder, que verifica la finalidad y la base legal con la Oficina Jurídica.',
    campos:
      'Solicitante, tipo de solicitud, finalidad, base legal o proyecto, datos solicitados, por qué no bastan datos agregados, periodicidad, seguridad, personas con acceso, plazo de uso y compromiso de publicación.',
    paginas: [267, 268],
    archivo: 'anexo-11-solicitud-intercambio-acceso-microdatos.pdf',
    kb: 666,
  },
  {
    numero: 12,
    nombre: 'Cláusulas modelo del acuerdo de confidencialidad',
    grupo: 'intercambio',
    para: 'Dar la base técnica de los acuerdos de confidencialidad que firman investigadores y entidades para recibir datos de Sapiencia.',
    quien: 'La Oficina Jurídica hace la redacción definitiva de cada acuerdo. Las cláusulas son una referencia y no sustituyen el concepto jurídico.',
    campos:
      'Objeto, uso exclusivo, no reidentificación, no transferencia, seguridad, publicación de resultados, aviso de incidentes en 24 horas, disposición final e incumplimiento.',
    paginas: [268, 269],
    archivo: 'anexo-12-clausulas-acuerdo-confidencialidad.pdf',
    kb: 666,
  },
  {
    numero: 14,
    nombre: 'Plan de trabajo del piloto de implementación',
    grupo: 'seguimiento',
    para: 'Precisar el alcance del piloto: la operación y los registros que se prueban, el equipo, las actividades, los productos y los criterios de éxito.',
    quien: 'La dependencia líder con la mesa técnica, en enero de 2027. Lo aprueba el Comité Institucional de Gestión y Desempeño.',
    campos:
      '12 campos: objetivo, dependencias, operación y registros piloto, equipo técnico, actividades de enero a junio de 2027, productos, criterios de éxito, riesgos, recursos, seguimiento y aprobación.',
    paginas: [270, 271],
    archivo: 'anexo-14-plan-trabajo-piloto.pdf',
    kb: 666,
  },
  {
    numero: 15,
    nombre: 'Modelo de acta de la Mesa Técnica de Información Estadística',
    grupo: 'seguimiento',
    para: 'Dejar constancia de las decisiones técnicas de la mesa, como las definiciones comunes de variables e indicadores, para que todas las dependencias las apliquen.',
    quien: 'La dependencia líder, que hace la secretaría técnica, dentro de los cinco días hábiles siguientes a cada sesión. Se aprueba en la sesión siguiente.',
    campos:
      '10 campos: número y fecha, tipo de sesión, asistentes y quórum, orden del día, seguimiento de compromisos, desarrollo de los temas, decisiones, asuntos para el comité, compromisos y firmas.',
    paginas: [271, 272],
    archivo: 'anexo-15-acta-mesa-tecnica.pdf',
    kb: 667,
  },
  {
    numero: 19,
    nombre: 'Matriz de observaciones de la revisión de la política',
    grupo: 'seguimiento',
    para: 'Registrar las observaciones que se hacen cuando la política se revisa, con la respuesta que recibió cada una.',
    quien: 'La consolida la dependencia líder. Se usa en las revisiones de la política, como la que sigue a la evaluación del piloto y la evaluación de 2030.',
    campos: '8 campos: consecutivo, dependencia, capítulo y sección, observación, tipo, respuesta, estado y fechas.',
    paginas: [275, 275],
    archivo: 'anexo-19-matriz-observaciones-revision.pdf',
    kb: 662,
  },
  {
    numero: 20,
    nombre: 'Informe del piloto de implementación: estructura',
    grupo: 'seguimiento',
    para: 'Evaluar el piloto frente a su plan de trabajo (Anexo 14) y proponerle al comité el paso a la implementación plena.',
    quien: 'La dependencia líder, en junio de 2027, con los aportes de las dependencias participantes y de la mesa técnica.',
    campos:
      '10 secciones: resumen, objetivos y alcance, actividades, resultados del diagnóstico, de los registros y de la operación piloto, consulta de satisfacción, dificultades, ajustes propuestos y recomendación.',
    paginas: [276, 276],
    archivo: 'anexo-20-informe-piloto-implementacion.pdf',
    kb: 661,
  },
]

/** Los 20 formatos en un solo PDF (páginas 257 a 276). */
export const ANEXOS_JUNTOS = { archivo: 'anexos-1-a-20.pdf', paginas: 20, kb: 737 } as const

export const RUTA_ANEXOS = '/pgie/anexos'

/** Números de los otros anexos que aparecen en las páginas de este. */
export function anexosVecinos(anexo: Anexo): number[] {
  const [ini, fin] = anexo.paginas
  return ANEXOS.filter((o) => o.numero !== anexo.numero && o.paginas[0] <= fin && o.paginas[1] >= ini)
    .map((o) => o.numero)
    .sort((a, b) => a - b)
}

export const SIGLAS: readonly [string, string][] = [
  ['CEPAL', 'Comisión Económica para América Latina y el Caribe'],
  ['CIGD', 'Comité Institucional de Gestión y Desempeño'],
  ['CIIU', 'Clasificación Industrial Internacional Uniforme'],
  ['CINE', 'Clasificación Internacional Normalizada de la Educación'],
  ['CONPES', 'Consejo Nacional de Política Económica y Social'],
  ['CUOC', 'Clasificación Única de Ocupaciones para Colombia'],
  ['DANE', 'Departamento Administrativo Nacional de Estadística'],
  ['DDI', 'Data Documentation Initiative'],
  ['DIVIPOLA', 'División Político Administrativa de Colombia'],
  ['ETDH', 'Educación para el Trabajo y el Desarrollo Humano'],
  ['FURAG', 'Formulario Único de Reporte y Avance de Gestión'],
  ['GSBPM', 'Modelo Genérico del Proceso Estadístico (Generic Statistical Business Process Model)'],
  ['ICET', 'Índice de Capacidad Estadística Territorial'],
  ['ICFES', 'Instituto Colombiano para la Evaluación de la Educación'],
  ['ITM', 'Institución Universitaria ITM (Instituto Tecnológico Metropolitano)'],
  ['MDI', 'Medición del Desempeño Institucional'],
  ['MIPG', 'Modelo Integrado de Planeación y Gestión'],
  ['NTC PE 1000', 'Norma Técnica de la Calidad del Proceso Estadístico'],
  ['OCDE', 'Organización para la Cooperación y el Desarrollo Económicos'],
  ['OdeS', 'Observatorio de Sapiencia'],
  ['OLE', 'Observatorio Laboral para la Educación'],
  ['SEN', 'Sistema Estadístico Nacional'],
  ['SIET', 'Sistema de Información de la Educación para el Trabajo y el Desarrollo Humano'],
  ['SIMAT', 'Sistema Integrado de Matrícula'],
  ['SISBÉN', 'Sistema de Identificación de Potenciales Beneficiarios de Programas Sociales'],
  ['SNIES', 'Sistema Nacional de Información de la Educación Superior'],
  ['SPADIES', 'Sistema para la Prevención de la Deserción en la Educación Superior'],
  ['TIC', 'Tecnologías de la información y las comunicaciones'],
  ['UNECE', 'Comisión Económica de las Naciones Unidas para Europa'],
]

/** Peso en KiB, con punto de miles si hiciera falta («664 KB»). */
export function peso(kb: number): string {
  return `${kb.toLocaleString('es-CO')} KB`
}
