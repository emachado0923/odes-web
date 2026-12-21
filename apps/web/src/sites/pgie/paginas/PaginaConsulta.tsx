/**
 * Tema 6, «Pide, usa y cita» (/pgie/pide-usa-y-cita): cómo publica Sapiencia
 * sus cifras y qué puede hacer con ellas quien las usa. Sale del capítulo 13
 * (difusión, acceso y uso) y de la sección 12.7 (acceso de investigadores a
 * microdatos), con los Anexos 5, 6, 10, 11 y 12.
 *
 * Tablas y figuras del documento: Tabla 56 (productos y canales, con el filtro
 * «¿Quién eres?»), Tabla 52 (niveles de acceso), Tabla 57 (revisiones y
 * correcciones), Figura 21 (flujograma de correcciones) y Tabla 58 (términos de
 * uso, con el armador de la cita).
 */
import PaginaTema from '../componentes/PaginaTema'
import { CitaDocumento, Figura, Nota, Pildora } from '../componentes/Sistema'
import { urlDocumentoEnPagina } from '../rutas'
import ArmarCita from './consulta/ArmarCita'
import FiltroPublicos from './consulta/FiltroPublicos'
import FlujoCorrecciones from './consulta/FlujoCorrecciones'
import './pagina-consulta.css'

const PRINCIPIOS = [
  {
    titulo: 'Igualdad de acceso',
    texto: 'Los resultados se publican al mismo tiempo para todos. Nadie de afuera conoce las cifras antes, salvo cuando la ley lo exige.',
  },
  {
    titulo: 'Anuncio previo',
    texto: 'Las fechas de publicación se anuncian con anticipación en el calendario de difusión.',
  },
  {
    titulo: 'Acompañamiento metodológico',
    texto: 'Todo resultado sale con la documentación que permite interpretarlo: de dónde viene, cómo se calculó y qué límites tiene.',
  },
  {
    titulo: 'Claridad',
    texto: 'Las cifras se cuentan en un lenguaje que entienda el público al que van dirigidas, sin perder la precisión técnica.',
  },
] as const

const NIVELES = [
  {
    nivel: '1',
    nombre: 'Público agregado',
    tipo: 'Resultados agregados con control de revelación',
    usuarios: 'Cualquier persona',
    condiciones: 'Acceso libre',
    investigacion: false,
  },
  {
    nivel: '2',
    nombre: 'Microdatos de uso público',
    tipo: 'Microdatos anonimizados para difusión general',
    usuarios: 'Cualquier persona',
    condiciones: 'Acceso libre con términos de uso',
    investigacion: true,
  },
  {
    nivel: '3',
    nombre: 'Microdatos de uso restringido',
    tipo: 'Microdatos anonimizados con mayor detalle',
    usuarios: 'Investigadores y entidades',
    condiciones: 'Solicitud y acuerdo de confidencialidad',
    investigacion: true,
  },
  {
    nivel: '4',
    nombre: 'Datos identificados',
    tipo: 'Registros con identificadores',
    usuarios: 'Personal autorizado y entidades públicas con finalidad legal',
    condiciones: 'Perfil de acceso interno o acuerdo de intercambio',
    investigacion: false,
  },
] as const

const CAMPOS_A11 = [
  ['Solicitante', 'Entidad o investigador, institución y contacto'],
  ['Tipo de solicitud', 'Intercambio entre entidades o acceso a microdatos de uso restringido'],
  ['Finalidad', 'Propósito del uso de los datos'],
  ['Base legal o proyecto', 'Norma que sustenta el intercambio o descripción del proyecto de investigación'],
  ['Datos solicitados', 'Registros, variables, periodo y nivel de detalle'],
  ['Justificación del detalle', 'Por qué no bastan datos agregados o de uso público'],
  ['Periodicidad', 'Única o recurrente'],
  ['Medidas de seguridad', 'Condiciones de almacenamiento y acceso del receptor'],
  ['Personas con acceso', 'Nombres y roles'],
  ['Plazo de uso', 'Fecha de devolución o destrucción'],
  ['Compromiso de publicación', 'Envío previo de resultados a Sapiencia (investigadores)'],
] as const

const CONJUNTO_ABIERTO = [
  'Diccionario de datos: qué significa cada columna',
  'Metadatos que lo describen',
  'Cómo se anonimizó',
  'Términos de uso',
  'La dependencia responsable',
  'Un canal para informar errores o hacer consultas',
] as const

const TERMINOS = [
  ['Licencia', 'Abierta con atribución, compatible con el portal de datos abiertos del Estado: puedes usar, reproducir y transformar los datos si dices de dónde salen.'],
  ['Forma de citar', 'Sapiencia, nombre del producto, versión o fecha de corte, fecha de consulta y dirección estable del producto.'],
  ['Prohibición de reidentificación', 'No intentes identificar personas en los microdatos anonimizados ni combinarlos con otras fuentes con ese fin.'],
  ['Cifras preliminares', 'Pueden cambiar, y se citan diciendo que son preliminares.'],
  ['Versiones', 'Cada producto conserva sus versiones anteriores; tú indicas la versión que usaste.'],
  ['Atribución', 'Toda reproducción o transformación indica la fuente y dice si los datos fueron modificados.'],
  ['Responsabilidad del usuario', 'Las conclusiones y los análisis que hagas son tuyos, no de Sapiencia.'],
  ['Contacto', 'Un canal para informar errores, hacer consultas y pedir información no publicada.'],
] as const

const REGLAS_57 = [
  [
    'Revisión programada',
    'Paso de cifra preliminar a definitiva; llegada de información rezagada',
    'Se anuncia en el calendario o la documentación; una nota identifica la cifra como revisada',
  ],
  [
    'Revisión por cambio de método',
    'Cambio de fórmula, fuente o clasificación',
    'Anuncio previo; serie recalculada o nota de corte de serie; se actualiza la hoja de vida del indicador',
  ],
  [
    'Corrección de error',
    'Error en datos, procesamiento o presentación',
    'Publicación corregida con nota de fecha y causa; se conserva la versión anterior; se avisa a quienes recibieron la cifra en reportes',
  ],
] as const

function Fuente({ children }: { children: string }) {
  return <p className="pg-co-fuente">{children}</p>
}

function Chulo() {
  return (
    <svg className="pg-co-chulo" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6.5 10.2 9 12.6l4.6-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Equis() {
  return (
    <svg className="pg-co-equis" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m7.2 7.2 5.6 5.6m0-5.6-5.6 5.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

/** Enlace a una página del PDF, que se abre en otra pestaña. */
function EnlacePdf({ pagina, children }: { pagina: number; children: string }) {
  return (
    <a className="pg-co-pdf" href={urlDocumentoEnPagina(pagina)} target="_blank" rel="noopener">
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M5 2.5h7l4 4V17.5H5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M12 2.5v4h4M8 11h5M8 14h3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span>{children}</span>
      <span className="pg-sr"> (PDF, página {pagina}, se abre en otra pestaña)</span>
    </a>
  )
}

export default function PaginaConsulta() {
  return (
    <PaginaTema
      tema="consulta"
      bajada={
        <p>
          Sapiencia publica sus cifras para todos a la vez, en fechas que anuncia antes y con la documentación para
          entenderlas. Si lo que buscas no está publicado, puedes pedirlo. Y si lo vas a usar, cítalo de modo que
          cualquiera pueda llegar a la misma cifra.
        </p>
      }
    >
      {/* 1. Principios de la difusión (13.1) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-principios">
        <Pildora numero="1" id="pg-co-principios">
          Cuatro reglas para publicar
        </Pildora>
        <div className="pg-lectura">
          <p>
            Una cifra bien hecha sirve de poco si no se encuentra, llega tarde o no trae cómo leerla. Por eso la política
            fija cuatro principios para publicar, que valen también para los resultados que no favorecen a Sapiencia (
            <a className="pg-enlace" href="#pg-co-sensibles">mira cómo se manejan</a>).
          </p>
        </div>
        <ol className="pg-rejilla pg-rejilla-4 pg-co-principios">
          {PRINCIPIOS.map((p, i) => (
            <li key={p.titulo} className="pg-ficha">
              <span className="pg-ficha-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="pg-ficha-titulo">{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
        <Fuente>Sección 13.1</Fuente>
      </section>

      {/* 2. Productos y canales (13.3, Tabla 56) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-productos">
        <Pildora numero="2" id="pg-co-productos">
          ¿Qué producto te sirve?
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Un mismo resultado puede salir como informe, nota, infografía o tablero, siempre con{' '}
              <strong>las mismas cifras</strong>. Elige quién eres y mira los productos pensados para ti.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <aside className="pg-co-aparte" aria-labelledby="pg-co-donde">
              <h3 className="pg-co-aparte-titulo" id="pg-co-donde">
                Dónde buscar
              </h3>
              <p>
                En la sección de información estadística de la web de Sapiencia, adonde remiten siempre las redes y los
                medios. Cada producto tiene una <strong>dirección estable</strong> para que puedas citarlo.
              </p>
            </aside>
          </div>
        </div>
        <Figura tipo="Tabla" numero={56} titulo="Productos de difusión, públicos y canales" fuente="Tabla 56, sección 13.3.">
          <FiltroPublicos />
        </Figura>
      </section>

      {/* 3. Calendario de difusión (13.2) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-calendario">
        <Pildora numero="3" id="pg-co-calendario">
          Fechas que se anuncian y se cumplen
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              El <strong>calendario de difusión</strong> dice cuándo se publica cada resultado. Sapiencia lo publica
              cada año, antes de que empiece la vigencia, con la fecha prevista de cada producto. Lo revisa la Mesa
              Técnica de Información Estadística.
            </p>
            <p>
              Así puedes planear el uso de la información y se protege la <strong>independencia técnica</strong>: como
              las fechas se fijan antes, no se acomodan a lo que digan los resultados.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <aside className="pg-co-aparte" aria-label="Si una fecha cambia">
              <h3 className="pg-co-aparte-titulo">¿Y si una fecha se mueve?</h3>
              <p>
                El cambio se publica con su justificación apenas se conoce, y el cumplimiento del calendario se mide
                como un indicador de puntualidad.
              </p>
              <h3 className="pg-co-aparte-titulo">El primero</h3>
              <p>El calendario de 2028, que se publica en diciembre de 2027.</p>
              <EnlacePdf pagina={267}>Modelo del calendario (Anexo 10)</EnlacePdf>
            </aside>
          </div>
        </div>
        <Fuente>Sección 13.2 y Tabla 59</Fuente>
      </section>

      {/* 4. Atención de consultas (13.8) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-pedir">
        <Pildora numero="4" id="pg-co-pedir">
          Pide una cifra que no encuentras
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              La ciudadanía, los organismos de control, el Concejo de Medellín, otras entidades y los medios pueden
              pedir información estadística por derecho de petición, correo, oficio u otro medio. Así se atiende.
            </p>
            <Nota titulo="Dos límites">
              <p>
                Se respetan los plazos legales del <strong>derecho de petición</strong>. Y ninguna respuesta permite
                identificar a una persona, aunque el propósito sea legítimo, salvo que la ley lo autorice de manera
                expresa.
              </p>
            </Nota>
          </div>
          <div className="pg-dupla-figura">
            <ol className="pg-pasos pg-co-pasos">
              <li>
                <span className="pg-paso-titulo">¿Ya está publicada?</span>
                Si lo publicado responde a lo que pides, te remiten a esa publicación.
              </li>
              <li>
                <span className="pg-paso-titulo">Si no, se calcula</span>
                Con las definiciones del catálogo de indicadores y los datos de las fuentes oficiales.
              </li>
              <li>
                <span className="pg-paso-titulo">Se revisa antes de entregarla</span>
                Con la misma revisión previa de toda cifra publicada, y se guarda su soporte.
              </li>
              <li>
                <span className="pg-paso-titulo">Recibes la respuesta con su contexto</span>
                La fuente, el corte de los datos y las definiciones aplicadas, para que puedas compararla.
              </li>
              <li>
                <span className="pg-paso-titulo">Queda registrada</span>
                Si muchas personas piden lo mismo, se evalúa volverlo un producto regular o un dato abierto.
              </li>
            </ol>
          </div>
        </div>
        <Fuente>Sección 13.8 y Anexo 6</Fuente>
      </section>

      {/* 5. Microdatos para investigación (12.7, Tabla 52, Anexos 11 y 12) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-microdatos">
        <Pildora numero="5" id="pg-co-microdatos">
          Si investigas: acceso a microdatos
        </Pildora>
        <div className="pg-lectura">
          <p>
            Los <strong>microdatos</strong> son los datos registro por registro, no sumados en cuadros. Quien investiga
            entra por los niveles 2 y 3, siempre con microdatos <strong>anonimizados</strong>: sin nada que permita
            saber a quién corresponde cada registro.
          </p>
        </div>
        <Figura tipo="Tabla" numero={52} titulo="Niveles de acceso a la información estadística" fuente="Tabla 52, sección 12.3.">
          <ol className="pg-co-niveles">
            {NIVELES.map((n) => (
              <li key={n.nivel} className={`pg-co-nivel${n.investigacion ? ' es-investigacion' : ''}`}>
                <span className="pg-co-nivel-num" aria-hidden="true">
                  {n.nivel}
                </span>
                <h3 className="pg-co-nivel-nombre">
                  <span className="pg-sr">Nivel {n.nivel}: </span>
                  {n.nombre}
                </h3>
                {n.investigacion && <span className="pg-etiqueta pg-etiqueta-cielo">Acceso para investigar</span>}
                <dl className="pg-co-nivel-datos">
                  <div>
                    <dt>Qué es</dt>
                    <dd>{n.tipo}</dd>
                  </div>
                  <div>
                    <dt>Quién</dt>
                    <dd>{n.usuarios}</dd>
                  </div>
                  <div>
                    <dt>Cómo</dt>
                    <dd>{n.condiciones}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </Figura>

        <div className="pg-dupla pg-co-restringido">
          <div className="pg-dupla-texto">
            <h3>Los de uso público no piden trámite. Los de uso restringido, tres cosas</h3>
            <p>
              Nunca se entregan identificadores directos: si necesitas unir los datos con otras fuentes, la unión la
              hace la entidad y te entrega la base ya anonimizada.
            </p>
            <div className="pg-co-enlaces-pdf">
              <EnlacePdf pagina={267}>Formato de solicitud (Anexo 11)</EnlacePdf>
              <EnlacePdf pagina={268}>Acuerdo de confidencialidad (Anexo 12)</EnlacePdf>
            </div>
          </div>
          <div className="pg-dupla-figura">
            <ol className="pg-co-condiciones">
              <li>
                <h4 className="pg-co-condicion-titulo">Una solicitud</h4>
                <p>Que describa el proyecto de investigación, los datos que necesitas y por qué.</p>
              </li>
              <li>
                <h4 className="pg-co-condicion-titulo">Un acuerdo de confidencialidad</h4>
                <p>Firmado por ti y por tu institución.</p>
              </li>
              <li>
                <h4 className="pg-co-condicion-titulo">Tus resultados, antes de publicarlos</h4>
                <p>
                  Los compartes con Sapiencia para verificar que no revelen datos individuales.
                </p>
              </li>
            </ol>
          </div>
        </div>
        <details className="pg-desplegable">
          <summary>Qué pide el formato de solicitud (Anexo 11)</summary>
          <div className="pg-desplegable-cuerpo">
            <p className="pg-co-desplegable-intro">
              Lo acompañas con el documento de tu proyecto y el aval de tu institución. La dependencia líder verifica
              la finalidad y la base legal con apoyo de la Oficina Jurídica, y decide el nivel de acceso.
            </p>
            <dl className="pg-co-campos-a11">
              {CAMPOS_A11.map(([campo, que]) => (
                <div key={campo}>
                  <dt>{campo}</dt>
                  <dd>{que}</dd>
                </div>
              ))}
            </dl>
          </div>
        </details>
        <Fuente>Secciones 12.3 y 12.7, Anexos 11 y 12</Fuente>
      </section>

      {/* 6. Datos abiertos (13.6) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-abiertos">
        <Pildora numero="6" id="pg-co-abiertos">
          Datos abiertos
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              La Ley 1712 de 2014 obliga a publicar <strong>datos abiertos</strong>: datos sin procesar, en formatos
              estándar, para que cualquiera los use de nuevo. En Sapiencia son los microdatos anonimizados de uso
              público y las series de resultados agregados, en el portal de datos abiertos del Estado colombiano.
            </p>
            <p>
              Primero se abren los datos que más se piden. Para 2029, la política prevé como primeros conjuntos las
              series agregadas del catálogo de indicadores y los microdatos anonimizados de la caracterización de la
              población beneficiaria.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <div className="pg-co-aparte">
              <h3 className="pg-co-aparte-titulo">Cada conjunto trae</h3>
              <ul className="pg-co-lista-chulos">
                {CONJUNTO_ABIERTO.map((c) => (
                  <li key={c}>
                    <Chulo />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <Fuente>Sección 13.6</Fuente>
      </section>

      {/* 7. Revisiones y correcciones (13.7, Tabla 57, Figura 21) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-errores">
        <Pildora numero="7" id="pg-co-errores">
          Si una cifra publicada tiene un error
        </Pildora>
        <div className="pg-co-flujo-marco">
          <Figura numero={21} titulo="Flujograma de gestión de correcciones de cifras publicadas" fuente="Figura 21, sección 13.7.">
            <FlujoCorrecciones />
          </Figura>
          <div className="pg-co-flujo-lado">
            <p>
              Una <strong>revisión programada</strong> (la cifra preliminar pasa a definitiva) se avisa antes. La{' '}
              <strong>corrección de un error</strong> sale con una nota que dice qué se corrigió, cuándo y por qué.
            </p>
            <CitaDocumento seccion="sección 13.7">
              La gestión transparente de los errores es una de las prácticas que más contribuye a la credibilidad de
              una entidad productora de información.
            </CitaDocumento>
            <p>
              Por eso <strong>ninguna cifra publicada cambia sin su nota de corrección</strong>, y la versión anterior se
              guarda. ¿Encontraste un error? Los términos de uso traen un canal para informarlo.
            </p>
            <details className="pg-desplegable">
              <summary>Tabla 57. Reglas para revisiones y correcciones</summary>
              <div className="pg-desplegable-cuerpo">
                <dl className="pg-co-tabla-57">
                  {REGLAS_57.map(([tipo, causa, accion]) => (
                    <div key={tipo}>
                      <dt>{tipo}</dt>
                      <dd>
                        <span className="pg-co-t57-rotulo">Causa</span> {causa}
                      </dd>
                      <dd>
                        <span className="pg-co-t57-rotulo">Qué se hace</span> {accion}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="pg-co-fuente">Tabla 57, sección 13.7.</p>
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* 8. Términos de uso y citación (13.13, Tabla 58) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-citar">
        <Pildora numero="8" id="pg-co-citar">
          Usa y cita una cifra de Sapiencia
        </Pildora>
        <div className="pg-lectura">
          <p>
            Con la <strong>licencia abierta</strong> puedes usar, reproducir y transformar los datos si dices de dónde
            salen. Llena los espacios y copia tu cita.
          </p>
        </div>
        <ArmarCita />
        <p className="pg-co-fuente">Elementos y orden de la cita: Tabla 58, «Forma de citar».</p>

        <details className="pg-desplegable">
          <summary>Tabla 58. Los términos de uso, uno por uno</summary>
          <div className="pg-desplegable-cuerpo">
            <dl className="pg-co-terminos">
              {TERMINOS.map(([aspecto, regla]) => (
                <div key={aspecto}>
                  <dt>{aspecto}</dt>
                  <dd>{regla}</dd>
                </div>
              ))}
            </dl>
            <p className="pg-co-desplegable-intro">
              Se publican en la sección de información estadística, van en los metadatos de cada conjunto y se te
              muestran antes de descargar microdatos de uso público. También te protegen: si usas la información
              conforme a las reglas, quedas cubierto frente a reclamaciones.
            </p>
            <p className="pg-co-fuente">Tabla 58, sección 13.13.</p>
          </div>
        </details>
      </section>

      {/* 9. Resultados sensibles (13.14) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-sensibles-titulo" id="pg-co-sensibles">
        <Pildora numero="9" id="pg-co-sensibles-titulo">
          Las cifras incómodas también se publican
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Una baja en la permanencia de los beneficiarios o en la ejecución de un fondo, o una institución de
              educación superior con resultados inferiores: todo se publica{' '}
              <strong>en la fecha del calendario, con las mismas cifras y la misma documentación</strong>. Las
              instituciones afectadas no reciben las cifras antes que el público, salvo cuando la ley lo exija.
            </p>
            <p>
              Lo único que cambia es un aviso interno, al menos <strong>cinco días hábiles</strong> antes, al Comité
              Institucional de Gestión y Desempeño y a Comunicaciones. Si la cifra parece errada, se verifica; si
              el error no se confirma, se publica tal como se calculó.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <div className="pg-co-sirve">
              <div className="pg-co-sirve-col">
                <h3 className="pg-co-sirve-titulo">El aviso sirve para</h3>
                <ul>
                  <li>
                    <Chulo />
                    <span>Preparar los mensajes institucionales.</span>
                  </li>
                  <li>
                    <Chulo />
                    <span>Preparar las acciones de gestión que el resultado amerite.</span>
                  </li>
                </ul>
              </div>
              <div className="pg-co-sirve-col es-no">
                <h3 className="pg-co-sirve-titulo">No sirve para</h3>
                <ul>
                  <li>
                    <Equis />
                    <span>Modificar las cifras.</span>
                  </li>
                  <li>
                    <Equis />
                    <span>Aplazar la publicación.</span>
                  </li>
                  <li>
                    <Equis />
                    <span>Cambiar la presentación para suavizar el resultado.</span>
                  </li>
                  <li>
                    <Equis />
                    <span>Quitar desagregaciones que ya estaban previstas.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <Fuente>Sección 13.14</Fuente>
      </section>

      {/* 10. Accesibilidad, lenguaje claro y satisfacción (13.10 y 13.9) */}
      <section className="pg-co-seccion" aria-labelledby="pg-co-todos">
        <Pildora numero="10" id="pg-co-todos">
          Para que cualquiera entienda y opine
        </Pildora>
        <div className="pg-co-cierre">
          <div>
            <h3>Accesible y en lenguaje claro</h3>
            <p>
              Los productos de la web deben servir a personas con discapacidad y sin formación técnica: textos
              alternativos, buen contraste, lector de pantalla, tableros con vista en tabla y lo principal primero.
            </p>
            <Fuente>Sección 13.10</Fuente>
          </div>
          <div>
            <h3>Tu opinión, una vez al año</h3>
            <p>
              Al menos una vez al año, Sapiencia consulta la satisfacción de quienes usan su información, con un
              formulario adaptado del que usa el DANE (Departamento Administrativo Nacional de Estadística).
            </p>
            <details className="pg-desplegable">
              <summary>Qué pregunta y qué se hace con las respuestas</summary>
              <div className="pg-desplegable-cuerpo">
                <p>
                  Con qué frecuencia usas la información, qué productos consultas, qué tan fácil fue encontrarla, si te
                  fue útil y llegó a tiempo, qué tan clara es la documentación, qué formatos prefieres y qué necesitas
                  que no encuentras, con valoraciones de 1 a 5. Los resultados van a la Mesa Técnica y al Comité con sus
                  acciones de mejora, y lo que te falta entra al inventario de necesidades.
                </p>
                <div className="pg-co-enlaces-pdf">
                  <EnlacePdf pagina={262}>Formulario de satisfacción (Anexo 5)</EnlacePdf>
                </div>
              </div>
            </details>
            <Fuente>Sección 13.9 y Anexo 5</Fuente>
          </div>
        </div>
      </section>
    </PaginaTema>
  )
}
