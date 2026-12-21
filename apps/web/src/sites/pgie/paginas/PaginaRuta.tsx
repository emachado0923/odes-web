/**
 * /pgie/ruta-2026-2030 — tema 7: cómo se pone en marcha la política.
 *
 * Sale de los capítulos 14 (ruta, cronograma y piloto) y 15 (seguimiento):
 * la lógica de las tres partes (14.6), la línea de tiempo con los hitos de la
 * Tabla 62 y la Figura 23 (interactiva, por años), el piloto de 2027 (14.8,
 * Tabla 64, Figura 25 y Tabla 65), las fases (Figura 22 y Tabla 60; DDI y
 * Dublin Core van en profundización, como en las Tablas 60 y 66), las
 * condiciones para pasar de fase (14.4), el ciclo de seguimiento (Figura 26),
 * los diez indicadores con sus metas (Tablas 69 y 72) y la evaluación de 2030
 * (15.5). Los riesgos y los recursos (14.5, 14.11, 14.12) no se muestran.
 */
import { Link } from 'react-router'
import PaginaTema from '../componentes/PaginaTema'
import { Cifra, CitaDocumento, Figura, Nota, Pildora } from '../componentes/Sistema'
import { CONDICIONES, CRITERIOS_PILOTO, FASES, MECANISMOS, MESES, MESES_CORTOS, PILOTO } from './ruta/datos'
import LineaTiempo from './ruta/LineaTiempo'
import { rutaTema, temaPorId } from '../rutas'
import './pagina-ruta.css'

const PARTES = [
  {
    verbo: 'Formular',
    cuando: '2026',
    que: 'Se escribe la política y se adopta por acto administrativo en diciembre de 2026.',
  },
  {
    verbo: 'Probar',
    cuando: 'Enero a junio de 2027',
    que: 'Un piloto pequeño: una operación estadística, dos registros administrativos y dos dependencias.',
  },
  {
    verbo: 'Implementar',
    cuando: 'Julio de 2027 a 2030',
    que: 'Toda la entidad, con lo aprendido, en tres fases: fundamentos, consolidación y profundización.',
  },
] as const

const GLOSARIO = [
  {
    termino: 'MIPG',
    def: 'Modelo Integrado de Planeación y Gestión: el marco con el que las entidades públicas planean, ejecutan, siguen y evalúan su gestión.',
  },
  {
    termino: 'DANE',
    def: 'Departamento Administrativo Nacional de Estadística, la entidad que lidera esta política en el país y evalúa la calidad estadística.',
  },
  {
    termino: 'NTC PE 1000:2020',
    def: 'La norma técnica que fija los requisitos que debe cumplir el proceso de producción de una operación estadística para que su información sea de calidad.',
  },
  {
    termino: 'Operación estadística',
    def: 'Un trabajo hecho para producir cifras sobre un tema, como la caracterización periódica de la población beneficiaria.',
  },
  {
    termino: 'Registro administrativo',
    def: 'Los datos que Sapiencia recoge para un trámite o un servicio, como la inscripción a una convocatoria. No se diseñan para hacer estadística, pero de ellos salen muchas cifras.',
  },
  {
    termino: 'Los cuatro inventarios',
    def: 'Las listas de las operaciones estadísticas, los indicadores y los registros administrativos de Sapiencia, y de la información que necesitan quienes usan sus cifras.',
  },
  {
    termino: 'Anonimizar',
    def: 'Transformar los datos para que no sea posible identificar, directa o indirectamente, a las personas.',
  },
  {
    termino: 'DDI y Dublin Core',
    def: 'Estándares para describir datos: DDI documenta las operaciones y sus variables; Dublin Core describe un recurso con datos básicos como título, autor, fecha, tema y formato.',
  },
] as const

const DECISIONES = [
  {
    titulo: 'Implementación plena, como estaba prevista',
    cuando: 'Si se cumplen los criterios de éxito.',
  },
  {
    titulo: 'Implementación plena, con ajustes',
    cuando: 'Si los criterios se cumplen en parte por causa de los instrumentos o de los tiempos: el Comité aprueba los cambios al cronograma.',
  },
  {
    titulo: 'Extender el piloto',
    cuando: 'Si los productos principales, en especial el diagnóstico aprobado, todavía no existen. Se extiende por un periodo definido.',
  },
] as const

const CICLO = [
  {
    titulo: 'Plan de acción',
    cada: 'Cada año',
    que: 'Las acciones de la política entran al plan de acción de Sapiencia y se reportan por los mismos canales que el resto.',
    quien: 'Oficina de Planeación',
  },
  {
    titulo: 'Tablero de seguimiento',
    cada: 'Cada mes',
    que: 'Muestra el estado de acciones, hitos e indicadores. La mesa técnica lo revisa al inicio de cada sesión.',
    quien: 'Dependencia líder',
  },
  {
    titulo: 'Informe semestral',
    cada: 'Cada semestre',
    que: 'Avance de las acciones, valor de los indicadores, correcciones de cifras y decisiones que se proponen.',
    quien: 'Dependencia líder, ante el Comité',
  },
  {
    titulo: 'Informe anual',
    cada: 'Cada año',
    que: 'Verifica las condiciones para pasar de fase y trae la consulta de satisfacción. Se publica en la web.',
    quien: 'Dependencia líder; el Comité certifica',
  },
  {
    titulo: 'Plan de mejoramiento',
    cada: 'Con el informe anual',
    que: 'Cada hallazgo se vuelve una acción con responsable, plazo y producto, y entra a la planeación del año siguiente.',
    quien: 'Dependencia líder; lo aprueba el Comité',
  },
] as const

const PREGUNTAS_EVALUACION = [
  '¿En qué medida se hicieron las acciones previstas y se alcanzaron las metas de los indicadores?',
  '¿Qué cambió en la calidad de los registros, en la documentación de las operaciones y en la coherencia de las cifras?',
  '¿Cómo cambió la satisfacción de quienes usan la información?',
  '¿Qué ayudó y qué dificultó la implementación?',
  '¿Qué ajustes necesita la política para su siguiente periodo?',
] as const

function Candado() {
  return (
    <svg className="pg-ru-candado" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">
      <path
        d="M13 18v-5a7 7 0 0 1 14 0v5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="9" y="18" width="22" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="20" cy="25" r="2.4" className="pg-icono-punto" />
      <path d="M20 27.4v2.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export default function PaginaRuta() {
  return (
    <PaginaTema
      tema="ruta"
      bajada={
        <>
          <p>
            Por partes. La política se adopta en diciembre de 2026; en el primer semestre de 2027 se prueba en pequeño y,
            desde julio de 2027 hasta 2030, se aplica en toda la entidad en tres fases.
          </p>
          <p>
            Cada fase se abre cuando la anterior deja sus bases puestas, no cuando llega una fecha. Aquí ves los hitos de
            cada año, el piloto mes a mes y cómo se medirá si la política avanza.
          </p>
        </>
      }
    >
      {/* 1. La lógica */}
      <section aria-labelledby="ru-logica">
        <Pildora numero="1" id="ru-logica">
          Primero se prueba, después se exige
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Una política no cambia la forma de trabajar de una entidad de un día para otro. Por eso esta se pone en marcha
              en tres partes: formular con participación, probar en pequeña escala e implementar con lo aprendido.
            </p>
            <p>
              Así, a cada dependencia le llegan procedimientos ya probados, y nadie tiene que cumplir un formato antes de
              saber si se puede aplicar con los recursos y sistemas que hay.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <ol className="pg-ru-partes">
              {PARTES.map((p) => (
                <li key={p.verbo}>
                  <span className="pg-ru-partes-nodo" aria-hidden="true" />
                  <span className="pg-ru-partes-verbo">{p.verbo}</span>
                  <span className="pg-ru-partes-cuando">{p.cuando}</span>
                  <span className="pg-ru-partes-que">{p.que}</span>
                </li>
              ))}
            </ol>
            <p className="pg-ru-fuente">Sección 14.6 de la política.</p>
          </div>
        </div>

        <details className="pg-desplegable">
          <summary>Palabras que vas a encontrar</summary>
          <div className="pg-desplegable-cuerpo">
            <dl className="pg-ru-glosario">
              {GLOSARIO.map((g) => (
                <div key={g.termino}>
                  <dt>{g.termino}</dt>
                  <dd>{g.def}</dd>
                </div>
              ))}
            </dl>
          </div>
        </details>
      </section>

      {/* 2. Línea de tiempo */}
      <section aria-labelledby="ru-linea">
        <Pildora numero="2" id="ru-linea">
          Año por año, de 2026 a 2030
        </Pildora>
        <div className="pg-lectura">
          <p>
            Cada hito es un producto que se puede comprobar, como un acta o un informe publicado, y tiene mes y año.
          </p>
        </div>
        <Figura
          numero={23}
          titulo="Cronograma general de formulación e implementación de la política, 2026 a 2030"
          fuente={<span className="pg-ru-fig-fuente">Fuente: Figura 23 y Tabla 62 (sección 14.6), con lo que se hace en cada semestre según las secciones 14.7 y 14.9 (Tabla 66).</span>}
        >
          <LineaTiempo />
        </Figura>
      </section>

      {/* 3. Piloto */}
      <section aria-labelledby="ru-piloto">
        <Pildora numero="3" id="ru-piloto">
          El piloto: enero a junio de 2027
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Antes de pedirle a toda la entidad que trabaje de una nueva manera, la política se prueba en pequeño: solo al
              usar un formato se sabe si las dependencias tienen la información que pide, si los tiempos son realistas y si
              la mesa técnica funciona.
            </p>
            <p>El piloto responde esas preguntas con evidencia y no con supuestos. Lo lidera el Observatorio de Sapiencia.</p>
          </div>
          <div className="pg-dupla-figura">
            <ul className="pg-ru-alcance">
              <li>
                <Cifra
                  valor="1"
                  tono="naranja"
                  que={
                    <>
                      <strong>operación estadística:</strong> la caracterización periódica de la población beneficiaria,
                      que hace el OdeS.
                    </>
                  }
                />
              </li>
              <li>
                <Cifra
                  valor="2"
                  tono="magenta"
                  que={
                    <>
                      <strong>registros administrativos:</strong> el de beneficiarios del Programa Único de Acceso y
                      Permanencia, y uno de los programas de la Subdirección para la Gestión de la Educación Postsecundaria.
                    </>
                  }
                />
              </li>
              <li>
                <Cifra
                  valor="2"
                  tono="cielo"
                  que={
                    <>
                      <strong>dependencias piloto:</strong> la Dirección Técnica de Fondos y la Subdirección para la Gestión
                      de la Educación Postsecundaria.
                    </>
                  }
                />
              </li>
            </ul>
          </div>
        </div>

        <Figura
          numero={25}
          titulo="Cronograma del piloto de implementación, enero a junio de 2027"
          fuente={<span className="pg-ru-fig-fuente">Fuente: Figura 25 y Tabla 64 (sección 14.8). Marzo y abril son los meses de más trabajo a propósito: las mismas mesas sirven para el diagnóstico, los inventarios y las fichas, y las dependencias no se convocan varias veces.</span>}
        >
          <div className="pg-tabla-marco pg-ru-gantt-marco" role="region" aria-label="Actividades del piloto por mes" tabIndex={0}>
            <table className="pg-tabla pg-ru-gantt">
              <thead>
                <tr>
                  <th scope="col">Actividad</th>
                  {MESES_CORTOS.slice(0, 6).map((m) => (
                    <th scope="col" key={m} className="pg-ru-gantt-mes">
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PILOTO.map((fila) => (
                  <tr key={fila.actividad} className={fila.resumen ? 'es-resumen' : undefined}>
                    <th scope="row">{fila.actividad}</th>
                    {[1, 2, 3, 4, 5, 6].map((m) => {
                      const dentro = m >= fila.desde && m <= fila.hasta
                      const clases = [
                        'pg-ru-gantt-celda',
                        dentro ? 'es-dentro' : '',
                        dentro && m === fila.desde ? 'es-inicio' : '',
                        dentro && m === fila.hasta ? 'es-fin' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')
                      return (
                        <td key={m} className={clases}>
                          {dentro && <span className="pg-ru-barra" aria-hidden="true" />}
                          {fila.hito === m && <span className="pg-ru-gantt-hito" aria-hidden="true" />}
                          {dentro && <span className="pg-sr">{fila.hito === m ? 'Sí, con hito' : 'Sí'}</span>}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ol className="pg-ru-meses" aria-label="Actividades del piloto, mes a mes">
            {MESES.slice(0, 6).map((mes, i) => {
              const m = i + 1
              const empiezan = PILOTO.filter((f) => f.desde === m)
              const conHito = PILOTO.some((f) => f.hito === m)
              return (
                <li key={mes} className={conHito ? 'es-hito' : undefined}>
                  <span className="pg-ru-meses-nombre">
                    {mes} de 2027
                    {conHito && <span className="pg-sr"> (hito del piloto)</span>}
                  </span>
                  <ul className="pg-ru-meses-lista">
                    {empiezan.map((f) => (
                      <li key={f.actividad}>
                        {f.actividad}
                        {f.hasta > f.desde && <span className="pg-ru-meses-hasta"> Hasta {MESES[f.hasta - 1]}.</span>}
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ol>
          <p className="pg-ru-gantt-leyenda">
            <span className="pg-ru-gantt-hito" aria-hidden="true" /> Hitos del piloto: la mesa técnica se instala en enero,
            el diagnóstico se aprueba en abril y el informe llega en junio.
          </p>
        </Figura>

        <h3 className="pg-ru-h3">Junio de 2027: la decisión</h3>
        <div className="pg-dupla pg-ru-dupla-decision">
          <div className="pg-dupla-texto">
            <p>
              En junio, la dependencia líder evalúa el piloto y le presenta al Comité Institucional de Gestión y Desempeño
              el informe, los formatos ajustados y el plan para el segundo semestre de 2027 y para 2028.
            </p>
            <p>
              Los criterios de éxito se fijan en enero, antes de empezar, para que la evaluación no se acomode a los
              resultados. En ningún caso se vuelve a empezar la formulación.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <ol className="pg-ru-decisiones" aria-label="Las tres decisiones posibles del Comité">
              {DECISIONES.map((d, i) => (
                <li key={d.titulo}>
                  <span className="pg-ru-decision-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="pg-ru-decision-titulo">{d.titulo}</span>
                  <span className="pg-ru-decision-cuando">{d.cuando}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="pg-acordeon pg-ru-acordeon">
          <details>
            <summary>Qué se prueba en el piloto y cómo se sabe si salió bien (Tabla 65)</summary>
            <div className="pg-ru-acordeon-cuerpo">
              <div className="pg-tabla-marco" role="region" aria-label="Alcance y criterios de éxito del piloto" tabIndex={0}>
                <table className="pg-tabla pg-ru-criterios">
                  <thead>
                    <tr>
                      <th scope="col">Componente</th>
                      <th scope="col">Alcance en el piloto</th>
                      <th scope="col">Criterio de éxito</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CRITERIOS_PILOTO.map((c) => (
                      <tr key={c.componente}>
                        <th scope="row">{c.componente}</th>
                        <td>{c.alcance}</td>
                        <td>{c.criterio}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="pg-ru-fuente">Fuente: Tabla 65 (sección 14.8).</p>
            </div>
          </details>
        </div>
      </section>

      {/* 4. Fases */}
      <section aria-labelledby="ru-fases">
        <Pildora numero="4" id="ru-fases">
          Tres fases, de 2027 a 2030
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Después del piloto, la política se aplica en toda la entidad. Cada fase sube un escalón: primero las bases,
              luego fuentes más fuertes y operaciones documentadas, y al final la auditoría, los datos abiertos y la
              evaluación del DANE.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <Nota titulo="La ruta se ajusta con el diagnóstico">
              <p>
                Si el diagnóstico de 2027 muestra que Sapiencia está más adelantada de lo previsto, algunas acciones se dan
                por cumplidas y la ruta se acorta; si muestra que está más atrás, la primera fase se extiende. La ruta
                ajustada la aprueba el Comité junto con el diagnóstico.
              </p>
            </Nota>
          </div>
        </div>
        <Figura
          numero={22}
          titulo="Ruta de implementación de la política por fases"
          fuente={<span className="pg-ru-fig-fuente">Fuente: Figura 22 y Tabla 60 (sección 14.3). Las acciones y los plazos se ajustan con el diagnóstico aprobado.</span>}
        >
          <ol className="pg-ru-fases">
            {FASES.map((f, i) => {
              const condicion = CONDICIONES[i - 1]
              return (
                <li key={f.nombre} className={`pg-ru-fase pg-ru-fase-${f.numero}`}>
                  <div className="pg-ru-fase-cabeza">
                    <span className="pg-ru-fase-num" aria-hidden="true">
                      {f.numero}
                    </span>
                    <h3 className="pg-ru-fase-nombre">
                      <span className="pg-sr">Fase {f.numero}: </span>
                      {f.nombre}
                    </h3>
                    <span className="pg-ru-fase-cuando">{f.cuando}</span>
                  </div>
                  <p className="pg-ru-fase-idea">{f.idea}</p>
                  {condicion && (
                    <a className="pg-ru-fase-llave" href="#ru-condiciones">
                      Se abre con {condicion.lista.length} condiciones cumplidas
                    </a>
                  )}
                  <details className="pg-ru-fase-detalle">
                    <summary>Sus {f.acciones.length} acciones y productos</summary>
                    <ul className="pg-ru-fase-acciones">
                      {f.acciones.map((a) => (
                        <li key={a.accion}>
                          <span className="pg-ru-fase-accion">{a.accion}</span>
                          <span className="pg-ru-fase-producto">Producto: {a.producto.toLowerCase()}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              )
            })}
          </ol>
        </Figura>
      </section>

      {/* 5. Condiciones */}
      <section aria-labelledby="ru-condiciones">
        <Pildora numero="5" id="ru-condiciones">
          Lo que debe estar listo para pasar de fase
        </Pildora>
        <div className="pg-dupla pg-ru-dupla-condiciones">
          <div className="pg-dupla-texto">
            <p>
              Pasar de fase no depende del calendario: depende de que existan las bases de la fase siguiente. Sin ellas, las
              tareas avanzadas suelen terminar en documentos hechos para cumplir un requisito que nadie aplica.
            </p>
            <p>
              El Comité certifica en el informe anual si se cumplen. Si una falta, puede alargar la fase o reordenar sus
              acciones, pero no abrir la siguiente sin sus condiciones.
            </p>
            <CitaDocumento seccion="sección 14.10">
              Lo que el comité no puede aprobar es el paso a una fase sin cumplir las condiciones […], porque esas
              condiciones no son plazos sino bases.
            </CitaDocumento>
          </div>
          <div className="pg-dupla-figura">
            <div className="pg-ru-condiciones">
              {CONDICIONES.map((c) => (
                <div key={c.a} className="pg-ru-condicion">
                  <div className="pg-ru-condicion-cabeza">
                    <Candado />
                    <h3 className="pg-ru-condicion-titulo">
                      De {c.de.toLowerCase()} a {c.a.toLowerCase()}
                    </h3>
                  </div>
                  <ul className="pg-ru-lista-chequeo">
                    {c.lista.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="pg-ru-condicion-cuando">{c.cuando}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Seguimiento */}
      <section aria-labelledby="ru-seguimiento">
        <Pildora numero="6" id="ru-seguimiento">
          Cómo se sabe si la política avanza
        </Pildora>
        <div className="pg-lectura">
          <p>
            El seguimiento mira tres cosas: si las acciones se hicieron a tiempo y dieron sus productos, si los indicadores
            muestran que la información de Sapiencia mejora y, al final, si la política sirvió. Usa los mismos canales del
            plan de acción de la entidad.
          </p>
        </div>
        <Figura
          numero={26}
          titulo="Ciclo de seguimiento, evaluación y mejora de la política"
          fuente={<span className="pg-ru-fig-fuente">Fuente: Figura 26 y secciones 15.1, 15.3, 15.6 y 15.7.</span>}
        >
          <div className="pg-ru-ciclo-marco">
            <svg className="pg-ru-ciclo-arco" viewBox="0 0 1000 58" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path d="M900 54 C 860 0, 140 0, 100 54" />
              <path d="M112 49 100 54 101 41" />
            </svg>
            <ol className="pg-ru-ciclo">
              {CICLO.map((c, i) => (
                <li key={c.titulo}>
                  <span className={`pg-ru-ciclo-nodo${i === CICLO.length - 1 ? ' es-naranja' : ''}`} aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="pg-ru-ciclo-titulo">{c.titulo}</span>
                  <span className="pg-etiqueta pg-etiqueta-cielo">{c.cada}</span>
                  <span className="pg-ru-ciclo-que">{c.que}</span>
                  <span className="pg-ru-ciclo-quien">{c.quien}</span>
                </li>
              ))}
            </ol>
            <p className="pg-ru-ciclo-vuelta">
              El plan de mejoramiento alimenta el plan de acción del año siguiente, y el ciclo vuelve a empezar. Al final de
              la vigencia, en 2030, se evalúa la política completa.
            </p>
          </div>
        </Figura>

        <h3 className="pg-ru-h3">Los diez indicadores de la política</h3>
        <div className="pg-dupla pg-ru-dupla-indicadores">
          <div className="pg-dupla-texto">
            <p>
              Son pocos a propósito, y se calculan con lo que la política ya produce (inventarios, diagnósticos, revisiones
              de calidad y registros de difusión), sin mediciones adicionales.
            </p>
            <p>
              Los de planeación y calidad deben estar altos desde 2027; los de registros y difusión avanzan poco a poco hasta
              2030. En junio de 2027, con la línea de base del diagnóstico, el Comité fija los valores de la parte
              estratégica.
            </p>
          </div>
          <div className="pg-dupla-figura">
            {MECANISMOS.map((m) => (
              <details key={m.nombre} className="pg-desplegable pg-ru-mecanismo">
                <summary>
                  {m.nombre}
                  <span className="pg-ru-mecanismo-resumen">
                    {m.indicadores.map((ind) => `${ind.numero}. ${ind.nombre}`).join(' · ')}
                  </span>
                  <span className="pg-ru-mecanismo-corto">
                    {m.indicadores.length === 1 ? 'Indicador' : 'Indicadores'}{' '}
                    {m.indicadores.map((ind) => ind.numero).join(', ').replace(/, (\d+)$/, ' y $1')}
                  </span>
                </summary>
                <div className="pg-desplegable-cuerpo">
                  <ol className="pg-ru-ind-lista">
                    {m.indicadores.map((ind) => (
                      <li key={ind.numero} value={ind.numero} className="pg-ru-ind">
                        <div className="pg-ru-ind-cabeza">
                          <span className="pg-ru-ind-num" aria-hidden="true">
                            {ind.numero}
                          </span>
                          <span className="pg-ru-ind-nombre">{ind.nombre}</span>
                        </div>
                        <p className="pg-ru-ind-mide">
                          {ind.mide}{' '}
                          <span className="pg-ru-ind-periodo">
                            Se mide cada {ind.periodicidad === 'Anual' ? 'año' : 'semestre'}.
                          </span>
                        </p>
                        {ind.metas.length > 0 && (
                          <dl className="pg-ru-metas">
                            {ind.metas.map((meta) => (
                              <div key={meta.semestre}>
                                <dt>
                                  <span className="pg-sr">Meta para el semestre </span>
                                  {meta.semestre}
                                </dt>
                                <dd>{meta.meta}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        {ind.metasEnBreve && (
                          <p className="pg-ru-ind-breve">
                            Sus metas están en{' '}
                            <Link className="pg-enlace" to={rutaTema(temaPorId('politica'))}>
                              La política en breve
                            </Link>
                            .
                          </p>
                        )}
                        {ind.nota && <p className="pg-ru-ind-nota">{ind.nota}</p>}
                      </li>
                    ))}
                  </ol>
                </div>
              </details>
            ))}
            <p className="pg-ru-fuente">
              Fuente: Tabla 69 (sección 15.2) y Tabla 72 (sección 15.8). El semestre 2027-1 es el cierre del piloto; los
              indicadores anuales se miden en el segundo semestre de cada año.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Evaluación */}
      <section aria-labelledby="ru-evaluacion">
        <Pildora numero="7" id="ru-evaluacion">
          2030: la evaluación de la política
        </Pildora>
        <div className="pg-ru-evaluacion">
          <div className="pg-lectura">
            <p>
              Al final de su vigencia, la política se evalúa completa: su diseño, cómo se aplicó y qué resultados dio,
              comparando 2030 con la línea de base del diagnóstico de 2027. La hace la dependencia líder con la Oficina de
              Planeación, o un evaluador externo si el Comité lo considera conveniente para garantizar su independencia.
            </p>
            <h3 className="pg-ru-h3">Las preguntas que responde</h3>
            <ul>
              {PREGUNTAS_EVALUACION.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <aside className="pg-ru-publico" aria-labelledby="ru-publico-titulo">
            <h3 id="ru-publico-titulo" className="pg-ru-publico-titulo">
              Lo que tú podrás consultar
            </h3>
            <ul className="pg-ru-publico-lista">
              <li>
                <strong>El informe anual de la política</strong>, publicado en la sección de información estadística de la
                web, sin la información de uso interno.
              </li>
              <li>
                <strong>El tablero público de seguimiento</strong>, desde 2028: avance de las fases, hitos cumplidos, valores
                anuales de los indicadores y productos publicados, también en tabla.
              </li>
              <li>
                <strong>El informe de evaluación</strong> de la política, en diciembre de 2030.
              </li>
            </ul>
            <p className="pg-ru-publico-fuente">Secciones 15.3, 15.5 y 15.7.</p>
          </aside>
        </div>
      </section>
    </PaginaTema>
  )
}
