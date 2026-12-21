/**
 * /pgie/tus-datos-protegidos — tema 5: cómo protege Sapiencia los datos de las
 * personas. Sale del capítulo 12 (confidencialidad, protección de datos e
 * intercambio), del principio de confidencialidad (6.4), del lineamiento de
 * confidencialidad de la Tabla 21, de la anonimización (3.5, 9.8, Figura 13 y
 * Tabla 39 de la sección 9.15) y del régimen de los créditos condonables (2.10).
 *
 * Dos interacciones: la escala de niveles de acceso (Tabla 52) y la
 * demostración del control de celdas pequeñas (12.5), esta última marcada como
 * ejemplo ilustrativo con cifras inventadas.
 */
import type { ReactNode } from 'react'
import PaginaTema from '../componentes/PaginaTema'
import { Cifra, CitaDocumento, EnlaceFlecha, Figura, Pildora } from '../componentes/Sistema'
import { rutaTema, temaPorId, urlDocumentoEnPagina } from '../rutas'
import DemoCeldas from './proteccion/DemoCeldas'
import NivelesAcceso from './proteccion/NivelesAcceso'
import './pagina-proteccion.css'

/** Primera página del capítulo 12 en el PDF. */
const PAGINA_CAPITULO_12 = 189

const REGIMENES = [
  {
    ley: 'Ley 1581 de 2012',
    tema: 'Datos personales',
    regula: 'Rige el tratamiento de los datos que Sapiencia recoge con fines administrativos.',
  },
  {
    ley: 'Ley 1712 de 2014',
    tema: 'Transparencia',
    regula: 'Presume pública la información y fija cuándo puede clasificarse o reservarse.',
  },
  {
    ley: 'Ley 2335 de 2023',
    tema: 'Reserva estadística',
    regula: 'Protege los datos individuales que se usan con fines estadísticos y prohíbe usarlos para otra cosa.',
  },
  {
    ley: 'Ley 1266 de 2008',
    tema: 'Datos de crédito',
    regula: 'Regula los datos de crédito y la relación con los operadores de información. Importa para los créditos condonables.',
  },
  {
    ley: 'Políticas de Sapiencia',
    tema: 'Seguridad Digital y tratamiento de datos',
    regula: 'Concretan los controles técnicos y organizativos.',
  },
] as const

const PRINCIPIOS = [
  {
    nombre: 'Finalidad',
    texto:
      'Tus datos se usan para los fines que te informaron al recogerlos, entre ellos, de forma expresa, el uso estadístico y la evaluación de los programas.',
  },
  {
    nombre: 'Minimización',
    texto:
      'Se usan solo los datos necesarios. El nombre o el documento se separan de los datos de análisis apenas dejan de hacer falta.',
  },
  {
    nombre: 'Acceso restringido',
    texto: 'Cada persona accede solo a los datos que requiere para sus funciones, y con el detalle que necesita, no más.',
  },
  {
    nombre: 'No revelación',
    texto:
      'Ningún resultado se difunde de forma que permita identificar a alguien, ni directa ni indirectamente. Pesa más que el interés de publicar cifras muy desagregadas.',
    destacado: true,
  },
  {
    nombre: 'Responsabilidad demostrada',
    texto:
      'Sapiencia debe poder demostrar cómo protege los datos: documenta accesos, anonimizaciones, acuerdos de intercambio e incidentes.',
  },
] as const

const VARIABLES = [
  {
    tipo: 'Identificadores directos',
    ejemplos: 'Nombre, número de documento, dirección, teléfono.',
    trato: 'Se eliminan o se cambian por códigos que no permitan recuperar la identidad.',
  },
  {
    tipo: 'Cuasi identificadores',
    ejemplos: 'Edad, sexo, comuna, institución, programa, año de ingreso.',
    trato: 'Solos no identifican a nadie; combinados sí pueden, sobre todo en grupos pequeños.',
  },
  {
    tipo: 'Variables sensibles',
    ejemplos: 'Pertenencia étnica, discapacidad, condición de víctima.',
    trato: 'Su revelación puede causar daño, así que tienen protección reforzada.',
  },
] as const

const ETAPAS_ANONIMIZACION = [
  {
    titulo: 'Para qué y para quién',
    texto: 'Una base que se publica en la web exige más protección que una entregada con acuerdo de confidencialidad.',
  },
  { titulo: 'Clasificar las variables', texto: 'Directas, cuasi identificadores y sensibles.' },
  { titulo: 'Medir el riesgo', texto: 'Cuántas personas comparten cada combinación de cuasi identificadores.' },
  {
    titulo: 'Aplicar técnicas',
    texto: 'Suprimir o recodificar variables (edades en rangos), suprimir celdas, perturbar valores o generar datos sintéticos.',
  },
  { titulo: 'Verificar', texto: 'Se mide de nuevo el riesgo y se comprueba que la base siga sirviendo.' },
] as const

const PASOS_INTERCAMBIO = [
  'La dependencia líder recibe la solicitud y verifica que tenga una finalidad legal.',
  'Identifica la dependencia que produce los datos pedidos.',
  'Con ella, evalúa si basta con entregarlos agregados o anonimizados, en lugar de identificados.',
  'Si la finalidad exige datos identificados, la Oficina Jurídica revisa la base legal y elabora el acuerdo de intercambio.',
  'Firmado el acuerdo, el custodio prepara los datos y los transmite por un canal seguro.',
  'La dependencia líder anota la entrega en el registro de intercambios de la entidad.',
] as const

const PASOS_INCIDENTE = [
  { titulo: 'Contener', texto: 'Por ejemplo, retirar una publicación o revocar un acceso.' },
  { titulo: 'Evaluar', texto: 'Qué alcance tuvo y qué datos se afectaron.' },
  {
    titulo: 'Notificar',
    texto: 'A las autoridades y a los titulares cuando la norma lo exija, en particular a la Superintendencia de Industria y Comercio.',
  },
  { titulo: 'Corregir', texto: 'Las causas, para que no se repita.' },
  { titulo: 'Registrar', texto: 'El incidente y las lecciones aprendidas, que pasan a los procedimientos y a la capacitación.' },
] as const

const PREGUNTAS: readonly { pregunta: string; seccion: string; respuesta: ReactNode }[] = [
  {
    pregunta: '¿Puede aparecer mi nombre en una cifra o un informe estadístico de Sapiencia?',
    seccion: 'Secciones 6.4 y 12.2',
    respuesta: (
      <p>
        No. El principio de no revelación prohíbe difundir cualquier resultado que permita identificar a una persona,
        directa o indirectamente, y está por encima del interés de publicar cifras muy detalladas.
      </p>
    ),
  },
  {
    pregunta: '¿Por qué en algunos cuadros hay celdas vacías o comunas agrupadas?',
    seccion: 'Sección 12.5',
    respuesta: (
      <p>
        Porque esas celdas tenían menos casos que el umbral, que la política recomienda en cinco. Para que nadie pueda
        reconocer a esas personas, la celda se suprime, se agrupa con otras categorías o se presenta en rangos. A veces
        hay que suprimir una segunda celda para que la primera no se pueda deducir restando del total.
      </p>
    ),
  },
  {
    pregunta: '¿Basta con borrar el nombre y la cédula para que una base sea anónima?',
    seccion: 'Secciones 3.5 y 9.8',
    respuesta: (
      <p>
        No. La combinación de edad, sexo, barrio, institución y programa puede delatar a alguien, sobre todo en grupos
        pequeños. Por eso la anonimización mide el riesgo de esas combinaciones y aplica técnicas hasta que cada una se
        repite en suficientes personas.
      </p>
    ),
  },
  {
    pregunta: '¿Qué diferencia hay entre seudonimizar y anonimizar?',
    seccion: 'Sección 12.4',
    respuesta: (
      <p>
        Seudonimizar es cambiar tu nombre y tu documento por un código interno; la tabla que une el código con tu
        identidad se guarda aparte. Como con esa tabla se puede saber quién eres, los datos seudonimizados siguen siendo
        datos personales. Anonimizar, en cambio, hace que ya no sea posible identificarte.
      </p>
    ),
  },
  {
    pregunta: '¿Un investigador puede recibir mis datos?',
    seccion: 'Sección 12.7',
    respuesta: (
      <p>
        Puede recibir microdatos anonimizados: los de uso público, sin trámite, o los de uso restringido, con una
        solicitud y un acuerdo de confidencialidad firmado por él y su institución. En ningún caso recibe nombres ni
        números de documento.
      </p>
    ),
  },
  {
    pregunta: '¿Sapiencia comparte mis datos con otras entidades?',
    seccion: 'Sección 12.6 y Tabla 21',
    respuesta: (
      <p>
        Tus datos identificados solo se intercambian con otras entidades públicas, con una finalidad legal y mediante
        un acuerdo de intercambio. Antes se evalúa si bastan datos agregados o anonimizados. El acuerdo prohíbe usar
        los datos para otros fines, intentar reidentificar a las personas o pasarlos a terceros sin autorización.
      </p>
    ),
  },
  {
    pregunta: 'Tengo un crédito condonable. ¿Las estadísticas se usan para cobrarme o para decidir mi condonación?',
    seccion: 'Sección 2.10',
    respuesta: (
      <p>
        No. La reserva estadística prohíbe usar las bases de análisis para acciones de cobro, para decidir una solicitud
        de condonación o para responder consultas sobre una persona. Esas acciones se hacen sobre el registro
        administrativo de origen, con las reglas de la Ley 1266 de 2008.
      </p>
    ),
  },
  {
    pregunta: 'Soy menor de edad. ¿Quién autoriza el uso de mis datos?',
    seccion: 'Sección 12.10',
    respuesta: (
      <p>
        Tu representante legal, después de consultar tu opinión según tu madurez. El formulario pide tu fecha de
        nacimiento para saber si eres menor y, si lo eres, recoge esa autorización con la finalidad estadística y de
        evaluación escrita de forma expresa.
      </p>
    ),
  },
  {
    pregunta: '¿Sapiencia sube bases con datos personales a herramientas de inteligencia artificial?',
    seccion: 'Sección 12.13',
    respuesta: (
      <p>
        No está permitido. La política prohíbe cargar en herramientas de inteligencia artificial generativa o en
        traductores en línea microdatos identificados o seudonimizados, listados de beneficiarios, documentos con datos
        personales y bases de trabajo, sin importar el propósito.
      </p>
    ),
  },
  {
    pregunta: '¿Qué pasa si se filtra un dato?',
    seccion: 'Sección 12.9',
    respuesta: (
      <p>
        Quien lo detecte avisa de inmediato a la dependencia líder y al área de tecnologías de la información. Se
        contiene el incidente, se evalúa su alcance, se notifica a las autoridades y a los titulares cuando la norma lo
        exige, se corrigen las causas y se registra lo aprendido.
      </p>
    ),
  },
]

export default function PaginaProteccion() {
  const consulta = temaPorId('consulta')
  const responsables = temaPorId('responsables')

  return (
    <PaginaTema
      tema="proteccion"
      bajada={
        <>
          <p>
            La mayor parte de las cifras de Sapiencia sale de datos de personas: aspirantes, beneficiarios y
            participantes de sus programas. Tal vez tú.
          </p>
          <p>
            La política deja que esos datos sirvan para medir y evaluar con una condición que no cambia: ningún
            resultado se publica de forma que permita reconocerte.
          </p>
        </>
      }
    >
      {/* 1. Por qué importa */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-importa">
        <Pildora numero="1" id="pg-pr-importa">
          Por qué importa
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Entre los principios de la política está el de <strong>confidencialidad</strong>: tus datos individuales
              se usan solo para el fin con el que se recogieron o con fines estadísticos, y ningún resultado se publica
              de una forma que permita identificarte.
            </p>
            <CitaDocumento seccion="sección 6.4">
              Ningún resultado se difunde de forma que permita identificar a las personas, en especial cuando se trata
              de grupos pequeños o de datos sensibles.
            </CitaDocumento>
            <p className="pg-pr-tras-cita">
              Para cumplirlo no basta una ley. Sobre la información estadística de Sapiencia se aplican varias al mismo
              tiempo, cada una con su parte, y ninguna reemplaza a las demás.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <Figura
              numero={19}
              titulo="Regímenes normativos que concurren sobre la información estadística de Sapiencia"
              fuente="Sección 12.1. Elaboración propia a partir de la Ley 1266 de 2008, la Ley 1581 de 2012, la Ley 1712 de 2014 y la Ley 2335 de 2023."
            >
              <div className="pg-pr-regimenes">
                <p className="pg-pr-regimenes-centro">La información estadística de Sapiencia</p>
                <ul className="pg-pr-regimenes-lista">
                  {REGIMENES.map((r) => (
                    <li key={r.ley}>
                      <span className="pg-pr-regimen-tema">{r.tema}</span>
                      <span className="pg-pr-regimen-ley">{r.ley}</span>
                      <span className="pg-pr-regimen-regula">{r.regula}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Figura>
          </div>
        </div>
      </section>

      {/* 2. Principios */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-principios">
        <Pildora numero="2" id="pg-pr-principios">
          Cinco principios para proteger tus datos
        </Pildora>
        <ol className="pg-rejilla pg-pr-principios">
          {PRINCIPIOS.map((p, i) => (
            <li key={p.nombre} className={`pg-ficha${'destacado' in p ? ' pg-ficha-marino pg-pr-principio-clave' : ''}`}>
              <span className="pg-ficha-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="pg-ficha-titulo">{p.nombre}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
        <p className="pg-pr-fuente">Sección 12.2.</p>
      </section>

      {/* 3. Niveles de acceso */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-niveles">
        <Pildora numero="3" id="pg-pr-niveles">
          De lo público a lo identificado: cuatro niveles de acceso
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              La Ley 1712 de 2014, de transparencia, parte de que la información pública es de todos, pero permite negar
              el acceso a la <strong>clasificada</strong>, cuando entregarla dañaría derechos como tu intimidad.
            </p>
            <p>
              Tus datos personales en los registros de Sapiencia son, en general, información clasificada; los
              resultados agregados y anonimizados son públicos. Entre esos extremos hay cuatro niveles: elige uno para
              ver qué contiene y quién puede verlo.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <Figura
              tipo="Tabla"
              numero={52}
              titulo="Niveles de acceso a la información estadística"
              fuente="Sección 12.3. Elaboración propia a partir de la Ley 1712 de 2014, la Ley 1581 de 2012 y la Ley 2335 de 2023."
            >
              <NivelesAcceso />
            </Figura>
          </div>
        </div>
      </section>

      {/* 4. Celdas con pocos casos */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-celdas">
        <Pildora numero="4" id="pg-pr-celdas">
          Un cuadro también puede delatar
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Un cuadro de participantes de Estud-IA por comuna, curso y condición de discapacidad puede tener celdas con
              uno o dos casos. Quien conoce la comunidad podría saber quiénes son, aunque el cuadro no traiga ningún
              nombre.
            </p>
            <p>
              Por eso todo cuadro que se publica pasa antes por un <strong>control de revelación</strong>: se buscan las
              celdas con menos casos que el umbral y se suprimen, se agrupan o se presentan en rangos. En los tableros
              interactivos la regla va programada, porque al combinar filtros aparecen celdas pequeñas nuevas.
            </p>
            <div className="pg-pr-umbral">
              <Cifra
                valor="5"
                que="casos por celda es el umbral mínimo que la política recomienda para los cuadros que se publican. Si el cuadro combina variables sensibles, el umbral es mayor."
                fuente="Sección 12.5"
                tono="naranja"
              />
            </div>
          </div>
          <div className="pg-dupla-figura">
            <Figura
              titulo="Ejemplo ilustrativo: participantes con discapacidad en un curso, por comuna"
              fuente="Las comunas van con letras y las cifras son inventadas para mostrar la regla: no son datos de Sapiencia. Umbral y técnicas según la sección 12.5."
            >
              <DemoCeldas />
            </Figura>
          </div>
        </div>
      </section>

      {/* 5. Anonimizar */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-anonimizar">
        <Pildora numero="5" id="pg-pr-anonimizar">
          Anonimizar es más que borrar el nombre
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              <strong>Anonimizar</strong> es transformar los datos para que ya no sea posible identificar, directa ni
              indirectamente, a las personas. Quitar el nombre y el número de documento no alcanza: la combinación de
              edad, sexo, barrio, institución y programa puede delatar a alguien, sobre todo en grupos pequeños.
            </p>
            <p>
              La política sigue la guía de anonimización del Departamento Administrativo Nacional de Estadística (DANE),
              el ente rector del Sistema Estadístico Nacional. Lo primero es reconocer qué tanto puede identificarte
              cada dato.
            </p>
          </div>
          <ul className="pg-dupla-figura pg-pr-variables">
            {VARIABLES.map((v, i) => (
              <li key={v.tipo} className={`pg-pr-variable pg-pr-variable-${i + 1}`}>
                <h3 className="pg-pr-variable-tipo">{v.tipo}</h3>
                <p className="pg-pr-variable-ejemplos">{v.ejemplos}</p>
                <p className="pg-pr-variable-trato">{v.trato}</p>
              </li>
            ))}
          </ul>
        </div>

        <Figura
          numero={13}
          titulo="Flujograma de anonimización de bases de datos"
          fuente="Sección 9.8. Elaboración propia a partir de la Guía para la anonimización de datos estructurados del DANE."
        >
          <ol className="pg-pr-flujo">
            {ETAPAS_ANONIMIZACION.map((e, i) => (
              <li key={e.titulo} className="pg-pr-flujo-etapa">
                <span className={`pg-caja pg-pr-flujo-caja${i === ETAPAS_ANONIMIZACION.length - 1 ? ' pg-caja-magenta' : ''}`}>
                  <span className="pg-pr-flujo-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  {e.titulo}
                </span>
                <span className="pg-pr-flujo-texto">{e.texto}</span>
              </li>
            ))}
          </ol>
          <div className="pg-pr-flujo-salidas">
            <p>
              <span className="pg-etiqueta pg-etiqueta-naranja">¿El riesgo sigue alto?</span> Se aplican técnicas
              adicionales: se vuelve al paso 4.
            </p>
            <p>
              <span className="pg-etiqueta pg-etiqueta-naranja">¿Se pierde demasiada utilidad?</span> Se evalúa otra
              forma de acceso, como un entorno controlado.
            </p>
            <p>
              <span className="pg-etiqueta">Aprobación final</span> La dependencia que produce el registro, con el
              concepto de la dependencia líder.
            </p>
          </div>
        </Figura>

        <details className="pg-desplegable pg-pr-desplegable">
          <summary>¿Cuándo una base es lo bastante segura para publicarla?</summary>
          <div className="pg-desplegable-cuerpo">
            <p className="pg-lectura">
              La política fija umbrales para medir el riesgo de que alguien sea reidentificado, es decir, reconocido en una
              base que no trae su nombre. Estos tres son los que más te protegen en una base abierta.
            </p>
            <ul className="pg-pr-umbrales">
              <li>
                <Cifra
                  valor="5"
                  que={
                    <>
                      personas, como mínimo, deben compartir cada combinación de rasgos para publicar una base abierta (
                      <span className="pg-pr-sin-corte">k-anonimato</span>). Si la base se entrega bajo acuerdo, 3.
                    </>
                  }
                  tono="cielo"
                />
              </li>
              <li>
                <Cifra
                  valor="2"
                  que={
                    <>
                      valores distintos, como mínimo, de cada variable sensible en cada grupo (
                      <span className="pg-pr-sin-corte">l-diversidad</span>). Diez personas con la misma discapacidad
                      revelan esa condición aunque no se sepa quién es cada una.
                    </>
                  }
                  tono="magenta"
                />
              </li>
              <li>
                <Cifra
                  valor="0,2"
                  que="es la probabilidad máxima de reidentificación que puede tener un registro en una base abierta (riesgo individual máximo)."
                  tono="naranja"
                />
              </li>
            </ul>
            <p className="pg-pr-fuente">Tabla 39, sección 9.15. Umbrales de referencia de la política.</p>
          </div>
        </details>
      </section>

      {/* 6. Menores de edad */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-menores">
        <Pildora numero="6" id="pg-pr-menores">
          Si eres menor de edad o estás en la media
        </Pildora>
        <div className="pg-dupla pg-pr-menores">
          <div className="pg-dupla-texto">
            <p>
              Muchos aspirantes terminan la media a los dieciséis o diecisiete años, y los programas de orientación se
              dirigen a décimo y undécimo. Para ellos las reglas se refuerzan.
            </p>
            <h3 className="pg-pr-menores-titulo">Al recoger tus datos</h3>
            <ul className="pg-pr-lista">
              <li>
                Lo autoriza tu representante legal, después de consultar tu opinión según tu madurez, y siempre en tu
                interés superior.
              </li>
              <li>
                El formulario pide tu fecha de nacimiento. Si eres menor, recoge esa autorización con la finalidad
                estadística y de evaluación escrita de forma expresa.
              </li>
              <li>
                Solo se pide lo indispensable, como institución, grado, comuna y preferencias de formación. Los datos
                sensibles que no hagan falta no se recogen.
              </li>
            </ul>
          </div>
          <div className="pg-dupla-figura">
            <h3 className="pg-pr-menores-titulo">Al usar y publicar resultados</h3>
            <ul className="pg-pr-lista">
              <li>
                Tu paso a la educación postsecundaria se mide con la Secretaría de Educación del Distrito, que
                administra el Sistema Integrado de Matrícula (SIMAT), y con el Ministerio de Educación Nacional, sobre
                bases seudonimizadas.
              </li>
              <li>
                Los resultados salen agregados por comuna, zona o conjunto de instituciones. Cada institución recibe
                solo los suyos.
              </li>
              <li>
                No se difunden resultados individuales ni listas con nombres, ni siquiera a los colegios, salvo base
                legal expresa y un acuerdo que lo regule.
              </li>
              <li>
                Al terminar la evaluación, los datos que no se necesitan se eliminan de forma segura y queda registro.
              </li>
            </ul>
          </div>
        </div>
        <p className="pg-pr-fuente">Sección 12.10.</p>
      </section>

      {/* 7. Intercambio e investigadores */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-intercambio">
        <Pildora numero="7" id="pg-pr-intercambio">
          Cuando tus datos salen de Sapiencia
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <div className="pg-pr-lineamiento">
              <span className="pg-etiqueta pg-etiqueta-magenta">Obligatorio</span>
              <p className="pg-pr-lineamiento-texto">
                Ningún conjunto de datos con información individual se entrega sin acuerdo de intercambio o sin
                anonimización.
              </p>
              <p className="pg-pr-fuente">Lineamiento de confidencialidad, sección 6.5 y Tabla 21.</p>
            </div>
            <p>
              Sapiencia necesita datos del Instituto Colombiano para la Evaluación de la Educación (ICFES), del
              Ministerio de Educación Nacional, del SISBÉN y de las instituciones de educación superior. Todo
              intercambio con nombres o documentos se formaliza con un <strong>acuerdo</strong> que prohíbe usarlos para
              otros fines, reidentificar a las personas o pasarlos a terceros.
            </p>
            <p>
              Los <strong>investigadores</strong> trabajan con microdatos anonimizados, nunca con nombres ni documentos.
              Si un proyecto necesita cruzar fuentes, el cruce lo hace Sapiencia y entrega la base ya anonimizada
              (sección 12.7).
            </p>
            <p>
              <EnlaceFlecha a={rutaTema(consulta)}>Cómo pedir y usar los datos</EnlaceFlecha>
            </p>
          </div>
          <div className="pg-dupla-figura">
            <Figura
              numero={20}
              titulo="Flujograma de atención de solicitudes de intercambio de información"
              fuente="Sección 12.6. Elaboración propia a partir de la Guía para realizar intercambios de información del DANE."
            >
              <ol className="pg-pasos pg-pr-pasos-compactos">
                {PASOS_INTERCAMBIO.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ol>
            </Figura>
          </div>
        </div>
      </section>

      {/* 8. Créditos condonables */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-creditos">
        <Pildora numero="8" id="pg-pr-creditos">
          Tu crédito condonable: un dato, dos usos
        </Pildora>
        <p className="pg-lectura">
          Los créditos que administra Sapiencia, aunque sean condonables, son obligaciones de pago, y sus datos también
          se rigen por la Ley 1266 de 2008, de datos financieros y de crédito. La política separa dos usos del mismo
          dato.
        </p>
        <div className="pg-pr-usos">
          <div className="pg-pr-uso pg-pr-uso-admin">
            <h3 className="pg-pr-uso-titulo">Uso administrativo</h3>
            <p>
              Cobrar, decidir una solicitud de condonación, responder consultas sobre una persona y, cuando se hace,
              reportar el estado de la obligación a un operador de información.
            </p>
            <p className="pg-pr-uso-regla">
              Se hace sobre el registro administrativo de origen, con la Ley 1266 de 2008 y los reglamentos de los
              fondos.
            </p>
          </div>
          <div className="pg-pr-uso-muro" aria-hidden="true">
            <span />
          </div>
          <div className="pg-pr-uso pg-pr-uso-estadistico">
            <h3 className="pg-pr-uso-titulo">Uso estadístico</h3>
            <p>
              Calcular la tasa de condonación por cohorte, el saldo de cartera por fondo o los créditos legalizados por
              comuna y corregimiento. Se publica agregado y lo protege la reserva estadística de la Ley 2335 de 2023.
            </p>
            <p className="pg-pr-uso-regla">
              Las bases de análisis llegan sin datos de contacto y seudonimizadas, y la reserva prohíbe usarlas para
              cobrar, decidir una condonación o responder sobre una persona.
            </p>
          </div>
        </div>
        <p className="pg-pr-fuente">Sección 2.10.</p>
      </section>

      {/* 9. Incidentes, nube e inteligencia artificial */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-cuidado">
        <Pildora numero="9" id="pg-pr-cuidado">
          Si algo sale mal, y dónde no van tus datos
        </Pildora>
        <div className="pg-pr-cuidado">
          <details className="pg-desplegable">
            <summary>Atención de incidentes: qué pasa si se filtra un dato</summary>
            <div className="pg-desplegable-cuerpo">
              <p>
                Hay un incidente cuando los datos se pierden, se alteran, se divulgan o alguien accede a ellos sin
                autorización. Quien lo detecte avisa <strong>de inmediato</strong> a la dependencia líder y al área de
                tecnologías de la información. Después:
              </p>
              <ol className="pg-pr-cinco">
                {PASOS_INCIDENTE.map((p) => (
                  <li key={p.titulo}>
                    <strong>{p.titulo}.</strong> {p.texto}
                  </li>
                ))}
              </ol>
              <p className="pg-pr-fuente">
                Sección 12.9. La dependencia líder informa los incidentes al Comité Institucional de Gestión y Desempeño.
              </p>
            </div>
          </details>
          <details className="pg-desplegable">
            <summary>Nube, correo e inteligencia artificial: dónde no van tus datos</summary>
            <div className="pg-desplegable-cuerpo">
              <p>
                Las bases con datos personales no viajan como adjunto de correo sin cifrar ni se guardan en dispositivos
                personales. En la nube, solo en servicios autorizados por Sapiencia y aprobados por el área de tecnologías
                de la información.
              </p>
              <h3 className="pg-pr-lista-titulo pg-pr-lista-titulo-no">Prohibido</h3>
              <ul className="pg-pr-lista pg-pr-lista-no">
                <li>
                  Cuentas personales de almacenamiento, herramientas no autorizadas y servicios gratuitos que usen los
                  datos para sus propios fines, aunque la base esté seudonimizada.
                </li>
                <li>
                  Cargar en inteligencia artificial generativa o en traductores en línea microdatos identificados o
                  seudonimizados, listados de beneficiarios o documentos con datos personales.
                </li>
              </ul>
              <h3 className="pg-pr-lista-titulo">Permitido, con una herramienta aprobada</h3>
              <ul className="pg-pr-lista">
                <li>
                  Redactar documentos metodológicos, escribir programas o analizar resultados agregados ya publicados o
                  datos sintéticos, si la persona revisa el resultado y responde por él.
                </li>
              </ul>
              <p className="pg-pr-fuente">Secciones 12.8 y 12.13.</p>
            </div>
          </details>
        </div>
      </section>

      {/* 10. Preguntas frecuentes */}
      <section className="pg-pr-seccion" aria-labelledby="pg-pr-preguntas">
        <Pildora numero="10" id="pg-pr-preguntas">
          Preguntas frecuentes
        </Pildora>
        <div className="pg-acordeon pg-pr-acordeon">
          {PREGUNTAS.map((p) => (
            <details key={p.pregunta}>
              <summary>{p.pregunta}</summary>
              <div className="pg-acordeon-cuerpo">
                {p.respuesta}
                <p className="pg-pr-fuente">{p.seccion}.</p>
              </div>
            </details>
          ))}
        </div>
        <div className="pg-pr-cierre">
          <a className="pg-enlace" href={urlDocumentoEnPagina(PAGINA_CAPITULO_12)} target="_blank" rel="noreferrer">
            Lee el capítulo 12 completo en el documento (PDF)
          </a>
          <EnlaceFlecha a={rutaTema(responsables)}>Quién responde por cada cifra</EnlaceFlecha>
        </div>
      </section>
    </PaginaTema>
  )
}
