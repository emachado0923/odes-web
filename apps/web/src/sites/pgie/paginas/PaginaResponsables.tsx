/**
 * /pgie/quien-responde — tema 3. Quién decide, quién coordina y quién produce
 * cada cifra (capítulo 7), los cuatro roles frente a los datos (sección 3.8),
 * los compromisos de cada persona según lo que hace con la información
 * (sección 6.8), cómo se resuelve una diferencia entre dependencias (7.14),
 * qué deben entregar contratistas y operadores (7.10, Tabla 24) y qué hacen
 * los enlaces de información (7.15).
 *
 * La matriz de responsabilidades (Tabla 23) no se muestra: su texto extraído
 * del PDF está desalineado y no se puede reconstruir con certeza.
 */
import PaginaTema from '../componentes/PaginaTema'
import { CitaDocumento, Pildora } from '../componentes/Sistema'
import EsquemaGobernanza from './responsables/EsquemaGobernanza'
import SelectorCompromisos from './responsables/SelectorCompromisos'
import './pagina-responsables.css'

const ROLES = [
  {
    nombre: 'Productor del registro',
    hace: 'Origina los datos, define cómo se capturan y responde por que sean veraces y completos.',
    sapiencia: 'Fondos y la Subdirección para la Gestión de la Educación Postsecundaria.',
  },
  {
    nombre: 'Custodio',
    hace: 'Guarda los datos: su disponibilidad, su seguridad, las copias de respaldo y el control de acceso.',
    sapiencia: 'El área de tecnologías de la información.',
  },
  {
    nombre: 'Productor estadístico',
    hace: 'Depura los datos, calcula los resultados y responde por la documentación del método.',
    sapiencia: 'El OdeS: indicadores, estudios y tableros.',
  },
  {
    nombre: 'Usuario',
    hace: 'Usa los resultados para decidir, informar o investigar, conforme a sus metadatos.',
    sapiencia: 'La Dirección General, el Consejo Directivo, Planeación y Control Interno, entre otros.',
  },
]

const VALORES = [
  { valor: 'Honestidad', texto: 'Registrar los datos como son, y no como conviene que sean.' },
  { valor: 'Diligencia', texto: 'Hacerlo con el cuidado debido.' },
  { valor: 'Respeto', texto: 'Proteger los datos de las personas que le confían su información a la entidad.' },
]

const OBLIGACIONES = [
  {
    obligacion: 'Entrega de bases de datos',
    contenido:
      'Bases completas en formatos abiertos, con los identificadores aparte de las variables de análisis.',
  },
  {
    obligacion: 'Documentación',
    contenido: 'Diccionario de datos, metadatos y documentación metodológica según las guías del DANE.',
  },
  {
    obligacion: 'Reproducibilidad',
    contenido: 'Los códigos que permiten reproducir los resultados.',
  },
  {
    obligacion: 'Confidencialidad',
    contenido:
      'Los datos se usan solo para lo pactado; prohibido reidentificar personas o cederlos.',
  },
  {
    obligacion: 'Seguridad',
    contenido: 'Medidas técnicas para guardar y transmitir los datos.',
  },
  {
    obligacion: 'Disposición final',
    contenido: 'Devolución o destrucción certificada de los datos personales al terminar.',
  },
  {
    obligacion: 'Propiedad de la información',
    contenido: 'Sapiencia es la titular de las bases, los productos y la documentación.',
  },
]

const FUNCIONES_ENLACE = [
  {
    funcion: 'Representa a su dependencia en la Mesa Técnica',
    cuando: 'cada dos meses y en las sesiones extraordinarias',
  },
  {
    funcion: 'Mantiene al día el inventario de registros e indicadores de su dependencia',
    cuando: 'cada semestre y cada vez que haya cambios',
  },
  { funcion: 'Coordina el diccionario de datos de sus registros', cuando: 'al menos una vez al año' },
  {
    funcion: 'Avisa a la dependencia líder de los cambios en formularios, sistemas o reglas',
    cuando: 'antes de que se apliquen',
  },
  {
    funcion: 'Aplica y difunde en su dependencia las definiciones del glosario',
    cuando: 'al adoptarse cada una y en la inducción del personal nuevo',
  },
  { funcion: 'Entrega la función a quien lo reemplaza, con acta de empalme', cuando: 'al producirse el relevo' },
]

export default function PaginaResponsables() {
  return (
    <PaginaTema
      tema="responsables"
      bajada={
        <p>
          Detrás de cada cifra hay una dependencia que registra el dato, un área que lo guarda, un equipo que lo
          convierte en resultado y una instancia que decide cuando hay dudas. La política le pone nombre a cada uno sin
          crear oficinas nuevas: la única instancia que crea es la Mesa Técnica de Información Estadística.
        </p>
      }
    >
      <section aria-labelledby="pg-re-niveles">
        <Pildora numero="1" id="pg-re-niveles">
          Tres niveles, cada uno con su papel
        </Pildora>
        <div className="pg-lectura">
          <p>
            El <strong>nivel directivo</strong> aprueba la política, asigna los recursos y hace seguimiento. El{' '}
            <strong>técnico</strong> coordina, estandariza y verifica. El <strong>operativo</strong> produce, custodia y
            usa los datos en el trabajo diario de cada dependencia.
          </p>
        </div>
        <EsquemaGobernanza>
          <CitaDocumento seccion="sección 7.3">
            La designación de una dependencia líder no traslada a ella la responsabilidad por la calidad de los
            registros que producen otras dependencias.
          </CitaDocumento>
        </EsquemaGobernanza>
      </section>

      <section aria-labelledby="pg-re-roles">
        <Pildora numero="2" id="pg-re-roles">
          Cuatro roles frente a cada dato
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Además de las instancias, la política distingue cuatro roles frente a los datos, que pueden recaer en una
              misma dependencia o en varias.
            </p>
            <p>
              Distinguirlos ordena las decisiones. Si una cifra publicada falla por los datos de origen, el productor
              estadístico le avisa al productor del registro para que la corrija en la fuente. Y si alguien pide acceso a
              una base, el custodio aplica el procedimiento, pero decide el productor del registro.
            </p>
            <p className="pg-re-origen">Secciones 3.8 y 4.1.</p>
          </div>
          <div className="pg-dupla-figura">
            <ol className="pg-re-roles">
              {ROLES.map((rol, i) => (
                <li key={rol.nombre} className="pg-ficha">
                  <span className="pg-ficha-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className="pg-ficha-titulo">{rol.nombre}</h3>
                  <p>{rol.hace}</p>
                  <p className="pg-re-rol-sapiencia">
                    <strong>En Sapiencia:</strong> {rol.sapiencia}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="pg-re-personas">
        <Pildora numero="3" id="pg-re-personas">
          Lo que te toca según lo que haces
        </Pildora>
        <div className="pg-lectura">
          <p>
            La política no solo obliga a las dependencias: cada persona servidora pública y cada contratista tiene
            compromisos según lo que hace con la información. Elige lo tuyo.
          </p>
        </div>
        <SelectorCompromisos />

        <div className="pg-re-integridad">
          <h3>Tres valores del código de integridad del servicio público</h3>
          <dl className="pg-re-valores">
            {VALORES.map((v) => (
              <div key={v.valor} className="pg-re-valor">
                <dt>{v.valor}</dt>
                <dd>{v.texto}</dd>
              </div>
            ))}
          </dl>
          <details className="pg-desplegable pg-re-desplegable">
            <summary>¿Hay sanciones? Una política preventiva</summary>
            <div className="pg-desplegable-cuerpo">
              <p>
                La política no crea sanciones nuevas: la dependencia líder prioriza la capacitación y el
                acompañamiento, sin dejar de informar los hechos que lo ameriten. Los compromisos se vinculan con el
                manual de funciones de las personas servidoras y con el contrato de los contratistas.
              </p>
            </div>
          </details>
          <p className="pg-re-origen">Sección 6.8.</p>
        </div>
      </section>

      <section aria-labelledby="pg-re-diferencias">
        <Pildora numero="4" id="pg-re-diferencias">
          Cuando dos dependencias no coinciden
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Dos dependencias pueden reportar cifras distintas sobre la misma población, disputarse un registro o no
              aceptar una definición de la Mesa Técnica. La política resuelve cada diferencia en el nivel más bajo
              posible, en tres pasos, y deja la decisión por escrito.
            </p>
            <ol className="pg-pasos">
              <li>
                <span className="pg-paso-titulo">Análisis técnico</span>
                <span className="pg-re-plazo">En los 10 días hábiles siguientes</span>
                <p>
                  Los enlaces y la dependencia líder reconstruyen el origen de cada cifra: base, fecha de corte,
                  definición y método. Si es un error, quien lo cometió lo corrige en la fuente y el caso se cierra.
                </p>
              </li>
              <li>
                <span className="pg-paso-titulo">Mesa Técnica de Información Estadística</span>
                <span className="pg-re-plazo">
                  En la sesión siguiente, o en una extraordinaria en 15 días hábiles si la cifra debe reportarse antes
                </span>
                <p>
                  Si es una diferencia de definición o de competencia, la Mesa adopta por consenso la definición, la
                  regla o la asignación que la resuelve.
                </p>
              </li>
              <li>
                <span className="pg-paso-titulo">Comité Institucional de Gestión y Desempeño</span>
                <span className="pg-re-plazo">En su sesión siguiente</span>
                <p>
                  Si no hay consenso, el comité decide con las alternativas y la recomendación de la dependencia líder.
                  Su decisión es de obligatorio cumplimiento.
                </p>
              </li>
            </ol>
          </div>

          <div className="pg-dupla-figura">
            <aside className="pg-ficha pg-ficha-lila pg-re-ejemplo" aria-labelledby="pg-re-ejemplo-titulo">
              <h3 className="pg-ficha-titulo" id="pg-re-ejemplo-titulo">
                Un ejemplo del documento
              </h3>
              <dl className="pg-re-ejemplo-cifras">
                <div>
                  <dt>Dependencia que administra los fondos</dt>
                  <dd>Cuenta como beneficiarias a las personas a las que se giró recursos en el semestre.</dd>
                </div>
                <div>
                  <dt>OdeS</dt>
                  <dd>Reporta una cifra menor: las personas con renovación aprobada a una fecha de corte anterior.</dd>
                </div>
              </dl>
              <p>
                Las dos cifras llegan a un organismo de control, que pide explicación. No hay error: hay dos definiciones
                y dos fechas de corte.
              </p>
              <p>
                <strong>La Mesa decide:</strong> beneficiario activo es la persona con renovación aprobada o giro
                efectuado en el periodo; los reportes externos usan un corte semestral, y toda cifra con otra definición
                lleva su etiqueta.
              </p>
            </aside>
            <p className="pg-re-mientras">
              Mientras una diferencia no se resuelva, la cifra no se publica, o sale con la advertencia de que está en
              revisión.
            </p>
            <p className="pg-re-origen">Sección 7.14.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="pg-re-contratos">
        <Pildora numero="5" id="pg-re-contratos">
          Lo que deben entregar contratistas y operadores
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Parte de las cifras de Sapiencia se producen por contrato: encuestas, evaluaciones de programas,
              desarrollos de sistemas. Por eso el contrato fija los productos de información que se deben entregar.
            </p>
            <p>
              Quien supervisa verifica estas entregas antes de recibir los productos, y la política recomienda que la
              dependencia líder las revise para comprobar que los resultados se pueden reproducir. Los convenios que
              intercambian información suman las cláusulas del capítulo 12.
            </p>
            <p className="pg-re-origen">Sección 7.10.</p>
          </div>
          <div className="pg-dupla-figura">
            <div
              className="pg-tabla-marco pg-re-tabla"
              role="region"
              aria-label="Tabla 24, obligaciones de información en contratos y convenios"
              tabIndex={0}
            >
              <table className="pg-tabla">
                <caption>
                  <span className="pg-figura-rotulo">Tabla 24</span>
                  <span className="pg-re-tabla-titulo">Obligaciones de información en contratos y convenios</span>
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Obligación</th>
                    <th scope="col">Qué se entrega o se garantiza</th>
                  </tr>
                </thead>
                <tbody>
                  {OBLIGACIONES.map((o) => (
                    <tr key={o.obligacion}>
                      <th scope="row">{o.obligacion}</th>
                      <td>{o.contenido}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="pg-re-figura-fuente">Tabla 24 del documento, en lenguaje sencillo (sección 7.10).</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="pg-re-enlaces">
        <Pildora numero="6" id="pg-re-enlaces">
          Los enlaces de información
        </Pildora>
        <div className="pg-lectura">
          <p>
            Cada dependencia productora tiene un <strong>enlace de información</strong> y un suplente, designados por
            escrito por su jefatura: la representan en la Mesa Técnica y son su contacto con la dependencia líder. El
            enlace coordina, pero no responde en su lugar: la jefatura sigue respondiendo por sus datos.
          </p>
          <p>
            Cuando el enlace cambia, se va con él lo que sabe. Por eso la política exige un empalme documentado y una
            inducción al nuevo enlace dentro del mes siguiente.
          </p>
          <details className="pg-desplegable pg-re-desplegable">
            <summary>Las seis funciones de un enlace y cuándo las cumple</summary>
            <div className="pg-desplegable-cuerpo">
              <ul className="pg-re-lista">
                {FUNCIONES_ENLACE.map((f) => (
                  <li key={f.funcion}>
                    {f.funcion}
                    <span className="pg-re-cuando">{f.cuando}</span>
                  </li>
                ))}
              </ul>
            </div>
          </details>
          <p className="pg-re-origen">Secciones 7.5 y 7.15 (Tabla 27).</p>
        </div>
      </section>
    </PaginaTema>
  )
}
