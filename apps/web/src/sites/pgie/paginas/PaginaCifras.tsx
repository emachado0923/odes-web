/**
 * Tema 1, «¿Por qué cambia una cifra?» (/pgie/por-que-cambia-una-cifra).
 *
 * Todo sale del documento de la política:
 * - el ejemplo de las tres cifras de inglés: sección 13.16, sección 4.9 y Tabla 12;
 * - personas o beneficios, renovaciones y corte: final de la sección 1.6, secciones 3.10 y 3.13;
 * - residencia o sede: secciones 3.10, 4.7 y 11.10;
 * - periodo de referencia, fecha de corte, estados de una cifra y cortes de serie: sección 3.11,
 *   sección 13.7 (Tabla 57) y sección 4.9 (26.057 certificados del cuatrienio 2020-2023);
 * - errores frecuentes: sección 3.13;
 * - distinciones de conteo: secciones 10.22, 3.10, 3.13 y 11.10; glosario: Tabla 4;
 * - lo que se puede exigir de una cifra: secciones 13.16, 3.9, 3.11 y 13.13.
 */
import PaginaTema from '../componentes/PaginaTema'
import { CitaDocumento, Cifra, EnlaceFlecha, Nota, Pildora } from '../componentes/Sistema'
import { rutaTema, temaPorId, urlDocumentoEnPagina } from '../rutas'
import PersonasOBeneficios from './cifras/PersonasOBeneficios'
import TresCifras from './cifras/TresCifras'
import './pagina-cifras.css'

function Seccion({ texto, pagina }: { texto: string; pagina: number }) {
  return (
    <p className="pg-cf-seccion">
      <a className="pg-cf-seccion-enlace" href={urlDocumentoEnPagina(pagina)} target="_blank" rel="noreferrer">
        {texto}
        <span className="pg-sr"> (abre el documento en la página {pagina}, en una pestaña nueva)</span>
      </a>
    </p>
  )
}

const ESTADOS = [
  {
    nombre: 'Preliminar',
    texto: 'Se produce con un corte cercano al cierre del periodo, cuando todavía se esperan novedades. El calendario de difusión anuncia cuándo sale cada una.',
  },
  {
    nombre: 'Definitiva',
    texto: 'Se produce cuando el registro se da por cerrado para ese periodo, por ejemplo al cierre de la legalización de un semestre.',
  },
  {
    nombre: 'Revisada',
    texto: 'Es una definitiva que cambia después de publicada, por un error o por información nueva. Nunca en silencio: va con su nota.',
  },
] as const

const REGLAS_CAMBIO = [
  {
    tipo: 'Revisión programada',
    causa: 'La cifra preliminar pasa a definitiva o llega información con rezago.',
    trato: 'Se anuncia en el calendario o la documentación, y una nota identifica la cifra como revisada.',
  },
  {
    tipo: 'Revisión por cambio de método',
    causa: 'Cambia la fórmula, la fuente o la clasificación.',
    trato: 'Se anuncia antes. La serie se recalcula o lleva una nota de corte de serie, y se actualiza la hoja de vida del indicador.',
  },
  {
    tipo: 'Corrección de error',
    causa: 'Un error en los datos, en el procesamiento o en la presentación.',
    trato: 'Se publica corregida con una nota de fecha y causa, se conserva la versión anterior y se avisa a quienes recibieron la cifra.',
  },
] as const

const ERRORES = [
  {
    titulo: 'Sumar beneficios y llamarlos personas',
    error: (
      <>
        Un informe suma los beneficios de varios fondos o las matrículas de varios programas y presenta el resultado
        como personas atendidas: sobreestima la cobertura. Al revés, contar personas distintas y presentarlas como
        beneficios la subestima. Pasa algo parecido al confundir beneficiarios nuevos con activos: los activos de un
        periodo incluyen a los nuevos y a quienes renovaron.
      </>
    ),
    regla: (
      <>
        Los indicadores del catálogo distinguen de forma expresa personas, beneficios, matrículas, beneficios nuevos y
        renovaciones, y todo producto dice cuál de esas unidades presenta.
      </>
    ),
    seccion: 'Sección 3.13',
  },
  {
    titulo: 'Comparar matrícula por sede con matrícula por residencia',
    error: (
      <>
        Aparece al poner las cifras de Sapiencia al lado de las del SNIES o de las instituciones, que cuentan a los
        estudiantes según dónde queda la sede y no según dónde viven.
      </>
    ),
    regla: <>Cada indicador declara su criterio territorial y los informes advierten cuando combinan fuentes con criterios distintos.</>,
    seccion: 'Secciones 3.13 y 4.7',
  },
  {
    titulo: 'Mezclar cohortes y periodos',
    error: (
      <>
        Una cohorte es el grupo de personas que ingresó en un mismo periodo, y su seguimiento mide cuántas siguen o se
        gradúan después. Un periodo agrupa a todas las personas activas en ese momento, sin importar cuándo entraron.
        Una tasa de permanencia calculada de cada forma mide cosas distintas: no se comparan ni se suman.
      </>
    ),
    regla: (
      <>
        La ficha técnica de cada indicador de trayectoria dice si se calcula por cohorte o por periodo, y las cohortes
        se comparan con el mismo número de periodos transcurridos desde el ingreso.
      </>
    ),
    seccion: 'Sección 3.13',
  },
  {
    titulo: 'Leer una cifra preliminar como si fuera definitiva',
    error: (
      <>
        Se compara una cifra publicada con un corte temprano con otra publicada meses después, y se concluye que una
        está equivocada. Pasa con los beneficiarios de un semestre, que crecen a medida que se legalizan los créditos y
        se registran las renovaciones, y con los certificados de una convocatoria de Estud-IA, que aumentan a medida que
        los operadores reportan resultados.
      </>
    ),
    regla: (
      <>
        Cada cifra dice su estado, el calendario de difusión anuncia cuándo sale la preliminar y cuándo la definitiva, y
        las respuestas a requerimientos indican el estado de la cifra entregada.
      </>
    ),
    seccion: 'Secciones 3.11 y 3.13',
  },
  {
    titulo: 'Tomar la permanencia de Sapiencia por la deserción del SPADIES',
    error: (
      <>
        El SPADIES (Sistema para la Prevención de la Deserción en la Educación Superior) mide la deserción de quienes
        están matriculados en las instituciones. La permanencia que mide Sapiencia es la continuidad del beneficio o de
        la matrícula de sus beneficiarios, y depende de reglas de renovación que no existen en el sistema nacional.
        Alguien puede perder el beneficio y seguir matriculado, o desertar y aparecer con el beneficio vigente hasta el
        siguiente corte.
      </>
    ),
    regla: (
      <>
        Los productos que presentan ambas cifras explican la diferencia, comparan la misma población y nombran los
        indicadores de permanencia de modo que no sugieran que equivalen a la deserción del SPADIES.
      </>
    ),
    seccion: 'Sección 3.13',
  },
] as const

const DISTINCIONES = [
  {
    terminos: ['Beneficiarios', 'Créditos', 'Giros'],
    texto: (
      <>
        Cada registro cuenta algo distinto: el de legalización cuenta el crédito o beneficio otorgado, el de giros
        cuenta la transacción con la institución y el conteo de beneficiarios cuenta personas.
      </>
    ),
  },
  {
    terminos: ['Personas', 'Matrículas'],
    texto: (
      <>
        En @Medellín, la matrícula es una persona en un curso. Quien toma varios cursos es un solo participante, y
        para contarlo así hay que consolidar sus matrículas.
      </>
    ),
  },
  {
    terminos: ['Beneficiarios nuevos', 'Beneficiarios activos'],
    texto: <>Los activos de un periodo incluyen a los nuevos y a quienes renovaron.</>,
  },
  {
    terminos: ['Recursos asignados', 'Comprometidos', 'Girados'],
    texto: (
      <>Son cifras distintas de los mismos recursos. La política recomienda que el manual de estilo diga cómo etiquetar cada una.</>
    ),
  },
  {
    terminos: ['Periodo académico', 'Vigencia fiscal'],
    texto: (
      <>
        Los fondos se miden por semestre académico, los programas de formación por convocatoria y la gestión por
        vigencia fiscal. La hoja de vida del indicador dice cómo pasar de uno a otro.
      </>
    ),
  },
] as const

/** Selección de la Tabla 4 con los términos más útiles para leer una cifra. */
const TERMINOS = [
  ['Indicador estratégico', 'Expresión cuantitativa que mide el cumplimiento de los objetivos de la entidad o de los planes de desarrollo.'],
  ['Registro administrativo', 'Datos recogidos y conservados por una entidad en el cumplimiento de sus funciones o competencias misionales.'],
  ['Operación estadística', 'Aplicación del proceso estadístico sobre un objeto de estudio que conduce a la producción de información estadística.'],
  ['Información estadística', 'Conjunto de resultados y la documentación que los soporta, obtenidos a partir de operaciones estadísticas, registros administrativos y otras fuentes.'],
  ['Metadatos', 'Información que describe los datos y los procesos que los generan, y que permite su comprensión, uso y conservación.'],
  ['Diccionario de datos', 'Descripción de cada variable de una base: nombre, tipo, formato, valores válidos y definición.'],
] as const

const EXIGIBLE = [
  {
    nombre: 'Indicador',
    pregunta: '¿Qué indicador del catálogo mide?',
    ejemplo: 'Indicador 1.2.8.5 del plan de desarrollo',
  },
  {
    nombre: 'Fecha de corte',
    pregunta: '¿Con qué fecha se sacó de la base?',
    ejemplo: 'Octubre de 2025',
  },
  {
    nombre: 'Unidad de conteo',
    pregunta: '¿Cuenta personas, beneficios, matrículas o certificados?',
    ejemplo: 'Personas participantes',
  },
  {
    nombre: 'Fuente',
    pregunta: '¿De qué publicación y de qué base sale?',
    ejemplo: 'Seguimiento del plan indicativo',
  },
] as const

function NoIgual() {
  return (
    <svg className="pg-cf-noigual" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path d="M5 9.5h14M5 14.5h14M15.5 5l-7 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export default function PaginaCifras() {
  const consulta = temaPorId('consulta')
  const viaje = temaPorId('viaje')
  return (
    <PaginaTema
      tema="cifras"
      bajada={
        <>
          <p>
            Porque cada cifra cuenta algo concreto, con una fecha concreta. La formación en inglés de 2025 aparece en
            tres publicaciones oficiales con tres números distintos, y los tres pueden ser correctos.
          </p>
          <p>
            Aquí ves por qué pasa, cómo la política evita que esas diferencias se lean como errores y qué puedes
            pedirle a cualquier cifra de Sapiencia para entenderla.
          </p>
        </>
      }
    >
      {/* 1. El ejemplo central, interactivo. */}
      <section aria-labelledby="pg-cf-tres">
        <Pildora numero="1" id="pg-cf-tres">
          Tres cifras para la misma formación en inglés
        </Pildora>
        <div className="pg-lectura">
          <p>
            De Medellínglish, la estrategia de bilingüismo del Distrito en la que participa Sapiencia, circularon tres
            cifras distintas para 2025: en notas de prensa, en el seguimiento del plan indicativo y en el balance de
            gestión. Mira qué hay detrás de cada una.
          </p>
        </div>
        <TresCifras fuente={<Seccion texto="Secciones 4.9 y 13.16 y Tabla 12 del documento" pagina={212} />} />

        <div className="pg-dupla pg-cf-cambia pg-cf-dupla-centro">
          <div className="pg-dupla-texto">
            <h3 className="pg-cf-h3">Lo que cambia con la política</h3>
            <p>
              El problema no eran los números, sino que ninguna publicación explicaba la diferencia. Ahora toda cifra de
              estos programas que se difunda dice el <strong>indicador del catálogo</strong>, la{' '}
              <strong>fecha de corte</strong> y la <strong>unidad de conteo</strong>, y las notas de prensa remiten a la
              página web donde está esa documentación.
            </p>
            <p>
              Lo que se reporta a la Alcaldía, lo que se publica en la web y lo que sale en prensa viene de la misma base y
              del mismo corte. Si la nota sale antes del cierre, la cifra va como preliminar y se actualiza en la web.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <CitaDocumento seccion="sección 13.16">
              Las tres cifras pueden ser correctas, porque miden poblaciones, cortes y etapas distintas.
            </CitaDocumento>
          </div>
        </div>
      </section>

      {/* 2. Personas o beneficios. */}
      <section aria-labelledby="pg-cf-personas">
        <Pildora numero="2" id="pg-cf-personas">
          ¿Personas o beneficios?
        </Pildora>
        <div className="pg-dupla pg-cf-dupla-centro">
          <div className="pg-dupla-texto">
            <p>
              Cuando el Concejo de Medellín, un organismo de control o la ciudadanía pregunta cuántas personas
              accedieron a la educación postsecundaria con apoyo de Sapiencia en un año, la respuesta puede variar por
              tres razones, todas válidas:
            </p>
            <ol className="pg-cf-razones">
              <li>
                <strong>Qué se cuenta:</strong> personas o beneficios.
              </li>
              <li>
                <strong>Qué entra:</strong> si se incluyen o no las renovaciones.
              </li>
              <li>
                <strong>Cuándo se mira:</strong> la fecha de corte de la base.
              </li>
            </ol>
          </div>
          <div className="pg-dupla-figura">
            <PersonasOBeneficios />
          </div>
        </div>

        <h3 className="pg-cf-h3">Cómo lo previene la política</h3>
        <ul className="pg-cf-previene">
          <li>
            <span className="pg-cf-previene-titulo">Glosario institucional</span>
            <span>Las definiciones se adoptan en un glosario de uso obligatorio: una sola forma de decir «beneficiario».</span>
          </li>
          <li>
            <span className="pg-cf-previene-titulo">Ficha técnica de cada indicador</span>
            <span>Cada indicador estratégico tiene una definición única, una fuente consolidada y un responsable identificado.</span>
          </li>
          <li>
            <span className="pg-cf-previene-titulo">Fecha de corte y versión de la base</span>
            <span>Cada producto indica con qué corte y con qué versión de la base se hizo.</span>
          </li>
        </ul>
        <Seccion texto="Secciones 1.6, 3.10 y 3.13 del documento" pagina={16} />
      </section>

      {/* 3. Residencia o sede. */}
      <section aria-labelledby="pg-cf-territorio">
        <Pildora numero="3" id="pg-cf-territorio">
          ¿Dónde vive o dónde estudia?
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Los programas de Sapiencia se dirigen, en general, a personas que <strong>viven</strong> en Medellín. El
              SNIES (Sistema Nacional de Información de la Educación Superior, del Ministerio de Educación Nacional) cuenta
              la matrícula según el municipio donde queda la <strong>sede</strong> de la institución. Ninguna de las dos
              fuentes se equivoca, pero mezclarlas produce comparaciones indebidas.
            </p>
            <p>
              Por eso cada indicador declara su criterio territorial: los beneficiarios por comuna se cuentan por
              residencia y los giros por institución, por sede. Los dos no se mezclan en un mismo cuadro.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <div className="pg-tabla-marco pg-cf-tabla-territorio" role="region" aria-label="Residencia frente a sede: dos casos" tabIndex={0}>
              <table className="pg-tabla">
                <caption>Dos personas, dos maneras de contarlas</caption>
                <thead>
                  <tr>
                    <th scope="col">Caso</th>
                    <th scope="col">
                      Para Sapiencia
                      <span className="pg-cf-th-nota">cuenta por residencia</span>
                    </th>
                    <th scope="col">
                      Matrícula de Medellín
                      <span className="pg-cf-th-nota">cuenta por sede</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Vive en un corregimiento de Medellín y estudia en otro municipio del Valle de Aburrá</th>
                    <td>
                      <span className="pg-etiqueta pg-etiqueta-cielo">Sí</span>
                    </td>
                    <td>
                      <span className="pg-etiqueta pg-etiqueta-magenta">No</span>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Vive en otro municipio y estudia en una institución de Medellín</th>
                    <td>
                      <span className="pg-etiqueta pg-etiqueta-magenta">No</span>
                    </td>
                    <td>
                      <span className="pg-etiqueta pg-etiqueta-cielo">Sí</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <Seccion texto="Secciones 3.10, 4.7 y 11.10 del documento" pagina={40} />
          </div>
        </div>
      </section>

      {/* 4. Una cifra tiene fecha. */}
      <section aria-labelledby="pg-cf-fecha">
        <Pildora numero="4" id="pg-cf-fecha">
          Una cifra tiene fecha
        </Pildora>
        <div className="pg-dupla pg-cf-dupla-centro">
          <div className="pg-dupla-texto">
            <p>
              Dos cifras del mismo periodo con distinta fecha de corte pueden diferir, porque entre un corte y otro llegan
              novedades: legalizaciones tardías, certificados reportados después de cerrar un curso, retiros,
              correcciones o giros reversados. Por eso un mismo informe no trae cifras de un indicador y periodo con
              cortes distintos.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <dl className="pg-cf-definiciones">
              <div>
                <dt>Periodo de referencia</dt>
                <dd>
                  El intervalo al que se refiere la cifra: el semestre 2027-1 para los beneficiarios activos o la vigencia
                  fiscal 2027 para los recursos girados.
                </dd>
              </div>
              <div>
                <dt>Fecha de corte</dt>
                <dd>El momento en que se sacó la información de la base. Puede llegar días o meses después.</dd>
              </div>
            </dl>
          </div>
        </div>

        <h3 className="pg-cf-h3">Los tres estados de una cifra</h3>
        <ol className="pg-cf-estados">
          {ESTADOS.map((e) => (
            <li key={e.nombre}>
              <span className="pg-cf-estado-nodo" aria-hidden="true" />
              <span className="pg-cf-estado-nombre">{e.nombre}</span>
              <span className="pg-cf-estado-texto">{e.texto}</span>
            </li>
          ))}
        </ol>
        <details className="pg-desplegable">
          <summary>Reglas para revisar y corregir una cifra publicada (Tabla 57)</summary>
          <div className="pg-desplegable-cuerpo">
            <div className="pg-tabla-marco pg-cf-tabla-plana" role="region" aria-label="Tabla 57, reglas para revisiones y correcciones" tabIndex={0}>
              <table className="pg-tabla">
                <thead>
                  <tr>
                    <th scope="col">Tipo de cambio</th>
                    <th scope="col">Causa</th>
                    <th scope="col">Tratamiento</th>
                  </tr>
                </thead>
                <tbody>
                  {REGLAS_CAMBIO.map((r) => (
                    <tr key={r.tipo}>
                      <th scope="row">{r.tipo}</th>
                      <td data-rotulo="Causa">{r.causa}</td>
                      <td data-rotulo="Tratamiento">{r.trato}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="pg-cf-fuente">Tabla 57, sección 13.7 del documento. Redibujada y resumida.</p>
          </div>
        </details>

        <h3 className="pg-cf-h3">Cuando la serie se corta</h3>
        <div className="pg-dupla pg-cf-dupla-centro">
          <div className="pg-dupla-texto">
            <p>
              Una serie se lee de corrido solo si todos sus valores usan la misma definición, fuente y método. Si algo
              cambia, la serie tiene un corte: la ficha técnica lo anota con su fecha y la serie publicada lo señala con una
              nota.
            </p>
            <p>
              La formación en inglés es un caso: YesMed, EnglishMed y E-lingua contaban certificados; Medellínglish cuenta
              participantes. Otro corte es el Acuerdo Distrital 055 de 2022, que cambió la definición de beneficiario
              al unificar los programas de acceso y permanencia.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <ul className="pg-cf-corte-cifras">
              <li>
                <Cifra
                  valor="26.057"
                  que="certificados de YesMed, EnglishMed y E-lingua entre 2020 y 2023."
                  fuente="Informe de Empalme 2023. Cuenta certificados."
                  tono="magenta"
                />
              </li>
              <li className="pg-cf-corte-marca" aria-hidden="true">
                <span>Corte de serie: de certificados a participantes</span>
              </li>
              <li>
                <Cifra
                  valor="18.000"
                  que="personas es la meta del cuatrienio de Medellínglish."
                  fuente="Indicador 1.2.8.5. Cuenta participantes."
                  tono="cielo"
                />
              </li>
            </ul>
          </div>
        </div>
        <Seccion texto="Secciones 3.11, 4.9 y 13.7 del documento" pagina={41} />
      </section>

      {/* 5. Errores frecuentes. */}
      <section aria-labelledby="pg-cf-errores">
        <Pildora numero="5" id="pg-cf-errores">
          Cinco errores al leer una cifra
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Los errores que más se repiten al interpretar las cifras de Sapiencia. Ábrelos para ver cómo se ven y qué
              regla de la política los evita.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <div className="pg-acordeon pg-cf-errores">
              {ERRORES.map((e) => (
                <details key={e.titulo}>
                  <summary>{e.titulo}</summary>
                  <div className="pg-acordeon-cuerpo">
                    <p className="pg-cf-error-rotulo">Cómo se ve</p>
                    <p>{e.error}</p>
                    <p className="pg-cf-error-rotulo">Qué exige la política</p>
                    <p>{e.regla}</p>
                    <p className="pg-cf-error-fuente">{e.seccion}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. No es lo mismo + glosario. */}
      <section aria-labelledby="pg-cf-nolomismo">
        <Pildora numero="6" id="pg-cf-nolomismo">
          No es lo mismo
        </Pildora>
        <div className="pg-lectura">
          <p>
            Estas son las distinciones que más confusión generan en la información de Sapiencia. La política recomienda
            que el manual de estilo diga cómo etiquetar cada una.
          </p>
        </div>
        <ul className="pg-cf-pares">
          {DISTINCIONES.map((d) => (
            <li key={d.terminos.join('-')}>
              <p className="pg-cf-pares-terminos">
                {d.terminos.map((t, i) => (
                  <span key={t} className="pg-cf-pares-termino">
                    {i > 0 && <NoIgual />}
                    <span>{t}</span>
                  </span>
                ))}
                <span className="pg-sr">: no son lo mismo.</span>
              </p>
              <p className="pg-cf-pares-texto">{d.texto}</p>
            </li>
          ))}
        </ul>
        <Seccion texto="Secciones 3.10, 3.13, 10.22 y 11.10 del documento" pagina={173} />

        <details className="pg-desplegable">
          <summary>Glosario: términos de uso frecuente (Tabla 4, selección)</summary>
          <div className="pg-desplegable-cuerpo">
            <dl className="pg-cf-glosario">
              {TERMINOS.map(([termino, definicion]) => (
                <div key={termino}>
                  <dt>{termino}</dt>
                  <dd>{definicion}</dd>
                </div>
              ))}
            </dl>
            <p className="pg-cf-fuente">
              Tabla 4, sección 3.5 del documento, a partir de la Ley 2335 de 2023, el Manual Operativo del MIPG y el sistema
              de consulta de conceptos del DANE.
            </p>
          </div>
        </details>
      </section>

      {/* 7. Lo que puedes exigir. */}
      <section aria-labelledby="pg-cf-exigir">
        <Pildora numero="7" id="pg-cf-exigir">
          Lo que puedes exigir de una cifra de Sapiencia
        </Pildora>
        <div className="pg-lectura">
          <p>
            Busca estas cuatro cosas en cualquier cifra de Sapiencia y, si falta alguna, pregunta por ella. Debajo de
            cada una ves cómo luce con la cifra de 7.621 beneficiarios.
          </p>
        </div>
        <ol className="pg-cf-exigir">
          {EXIGIBLE.map((x) => (
            <li key={x.nombre}>
              <span className="pg-cf-exigir-nombre">{x.nombre}</span>
              <span className="pg-cf-exigir-pregunta">{x.pregunta}</span>
              <span className="pg-cf-exigir-ejemplo">
                <span className="pg-sr">Ejemplo: </span>
                {x.ejemplo}
              </span>
            </li>
          ))}
        </ol>
        <Seccion texto="Secciones 3.9, 3.11, 13.13 y 13.16 del documento" pagina={212} />
        <Nota titulo="Y si vas a citarla">
          <p>
            Pregunta si es preliminar o definitiva: la preliminar puede cambiar y se cita así. Nombra a Sapiencia, el
            producto, su versión o fecha de corte, la fecha en que la consultaste y la dirección estable donde está.
          </p>
        </Nota>
        <div className="pg-cf-siguientes">
          <EnlaceFlecha a={rutaTema(consulta)}>Cómo pedir, usar y citar una cifra</EnlaceFlecha>
          <EnlaceFlecha a={rutaTema(viaje)}>De dónde sale un dato</EnlaceFlecha>
        </div>
      </section>
    </PaginaTema>
  )
}
