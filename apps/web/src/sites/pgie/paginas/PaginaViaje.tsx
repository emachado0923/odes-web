/**
 * /pgie/el-viaje-de-un-dato — tema 4. Sigue un dato desde que nace en un
 * trámite (una inscripción, una renovación, un giro) hasta que se convierte en
 * una cifra publicada y, al final, se conserva o se elimina.
 *
 * Fuentes en el documento: registros administrativos como fuente principal
 * (6.1, 3.2 y 4.2); ciclo de vida del dato y roles (3.6, 3.8, Figura 2 y
 * Tabla 5); corrección en la fuente (3.6, 3.8, 6.4, 6.5 y Tabla 21); variables
 * mínimas (9.6, Tabla 35); proceso estadístico (3.1, 10.3, Figura 14);
 * niveles de exigencia (10.2, Tabla 40); revisión previa a la difusión (10.14,
 * Tabla 44, Figura 17 y Anexo 18).
 */
import { CitaDocumento, EnlaceFlecha, Figura, Pildora } from '../componentes/Sistema'
import PaginaTema from '../componentes/PaginaTema'
import { rutaTema, temaPorId, urlDocumentoEnPagina } from '../rutas'
import CicloDato from './viaje/CicloDato'
import FasesProceso from './viaje/FasesProceso'
import RevisionPrevia from './viaje/RevisionPrevia'
import './pagina-viaje.css'

/** El recorrido de un beneficiario de los fondos, en el orden de la sección 4.2. */
const TRAMITES_FONDOS = [
  'Inscripción a la convocatoria',
  'Verificación de requisitos',
  'Selección y adjudicación',
  'Legalización',
  'Giros',
  'Renovación cada semestre',
  'Condonación o paso a cobro',
] as const

const REGISTROS_FORMACION = [
  'Matrícula y certificación en @Medellín',
  'Matrícula y certificación en Estud-IA',
  'Asistencia a la Feria Siguiente Nivel',
  'Pruebas de nivel de Medellínglish',
] as const

/** Tabla 35, con la definición y la clasificación de referencia de cada variable. */
const VARIABLES = [
  {
    nombre: 'Tipo de documento',
    que: 'Tu tipo de documento de identidad',
    ref: 'Tipos de documento de la Registraduría',
  },
  {
    nombre: 'Número de documento',
    que: 'Sin puntos ni espacios',
    ref: 'Formato estandarizado',
  },
  {
    nombre: 'Fecha de nacimiento',
    que: 'Día, mes y año',
    ref: 'Formato de fecha único',
  },
  { nombre: 'Sexo', que: 'Sexo registrado', ref: 'Categorías del DANE' },
  {
    nombre: 'Comuna o corregimiento',
    que: 'Dónde vives en Medellín',
    ref: 'Códigos del Departamento Administrativo de Planeación',
  },
  {
    nombre: 'Municipio de residencia',
    que: 'El municipio donde vives',
    ref: 'DIVIPOLA',
  },
  {
    nombre: 'Pertenencia étnica',
    que: 'Cómo te reconoces',
    ref: 'Categorías del DANE',
  },
  {
    nombre: 'Discapacidad',
    que: 'Condición de discapacidad',
    ref: 'Categorías del DANE',
  },
  {
    nombre: 'Condición de víctima',
    que: 'Si estás en el Registro Único de Víctimas',
    ref: 'Registro Único de Víctimas',
  },
  { nombre: 'Grupo SISBÉN', que: 'Tu grupo y subgrupo', ref: 'SISBÉN IV' },
  {
    nombre: 'Institución de educación',
    que: 'Dónde estudias',
    ref: 'Código SNIES de institución',
  },
  {
    nombre: 'Programa académico',
    que: 'El programa en que te matriculas',
    ref: 'Código SNIES de programa',
  },
  {
    nombre: 'Nivel de formación',
    que: 'El nivel del programa',
    ref: 'Niveles del SNIES y CINE-F 2013 A.C.',
  },
  { nombre: 'Periodo académico', que: 'Año y semestre', ref: 'Formato AAAA-S' },
] as const

/** Tabla 44, en preguntas. */
const LISTA_VERIFICACION = [
  {
    aspecto: 'Fuente y corte',
    pregunta: '¿Se sabe de qué base sale la cifra, con qué fecha de corte y qué versión, y son las mismas del cálculo?',
  },
  {
    aspecto: 'Definiciones',
    pregunta: '¿El indicador corresponde a su hoja de vida, la ficha que lo define, y el periodo es el correcto?',
  },
  {
    aspecto: 'Coherencia aritmética',
    pregunta: '¿Los totales suman sus partes y coinciden entre los cuadros, los gráficos y el texto?',
  },
  {
    aspecto: 'Redondeo',
    pregunta:
      '¿Los porcentajes van con un decimal y las distribuciones cierran en cien, o hay una nota que explica la diferencia?',
  },
  {
    aspecto: 'Comparación',
    pregunta: '¿Están explicadas las diferencias con el periodo anterior y con otras publicaciones de Sapiencia?',
  },
  {
    aspecto: 'Confidencialidad',
    pregunta:
      '¿Ninguna celda muestra tan pocos casos que se pueda reconocer a alguien, y ningún valor se deduce restando otros?',
  },
  {
    aspecto: 'Presentación',
    pregunta: '¿Los títulos, las etiquetas, las unidades, las notas y las fuentes están completos?',
  },
  {
    aspecto: 'Aprobación',
    pregunta: '¿La revisó una persona distinta de quien la elaboró, y quedaron la fecha y el responsable?',
  },
] as const

/** Tabla 40: los tres niveles de exigencia (sección 10.2). */
const NIVELES = [
  {
    nombre: 'Básico',
    clase: 'es-n1',
    aplica: 'Todas las operaciones del inventario',
    exige:
      'Ficha metodológica, un resumen breve de cómo se produce la cifra; conservar los datos de origen y los programas para poder reproducir los resultados; y pasar los controles previos a la difusión.',
  },
  {
    nombre: 'Intermedio',
    clase: 'es-n2',
    aplica: 'Las que se difunden al público o se reportan a otras entidades',
    exige:
      'Lo del nivel básico, más plan general, documento metodológico, documentación publicada, un lugar en el calendario de difusión, programas reproducibles y una evaluación al final de cada ciclo.',
  },
  {
    nombre: 'Completo',
    clase: 'es-n3',
    aplica: 'Las que prioriza la Mesa Técnica de Información Estadística',
    exige:
      'Lo del nivel intermedio, más todos los requisitos de la NTC PE 1000:2020, la norma técnica de calidad del proceso estadístico, una auditoría interna y la preparación para que el DANE evalúe su calidad.',
  },
] as const

export default function PaginaViaje() {
  const proteccion = temaPorId('proteccion')
  const responsables = temaPorId('responsables')
  return (
    <PaginaTema
      tema="viaje"
      bajada={
        <>
          <p>
            Un dato nace cuando te inscribes en una convocatoria o cuando un funcionario registra una novedad. Desde ahí
            se guarda, se revisa, se usa para producir cifras, se comparte y, al final, se conserva o se elimina. En
            cada paso hay alguien que responde por él. Aquí puedes seguir ese recorrido.
          </p>
        </>
      }
    >
      <section aria-labelledby="pg-vi-nace">
        <Pildora numero="1" id="pg-vi-nace">
          El dato nace en un trámite
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Las cifras de Sapiencia salen, sobre todo, de sus propios trámites. Cuando te inscribes, legalizas un
              crédito, renuevas tu beneficio o te certificas en un curso, queda un{' '}
              <strong>registro administrativo</strong>: el conjunto de datos que la entidad recoge y conserva para
              cumplir sus funciones.
            </p>
            <p>
              Esos registros se hicieron para atender un trámite, no para hacer estadística. Cubren a toda la población
              atendida sin costo adicional de recolección, pero antes de producir cifras con ellos hay que depurarlos y
              documentarlos.
            </p>
            <CitaDocumento seccion="sección 6.1">
              La Agencia reconoce sus registros administrativos como la fuente principal de su información estadística.
            </CitaDocumento>
          </div>
          <div className="pg-dupla-figura">
            <h3 className="pg-vi-subtitulo pg-vi-subtitulo-alto">El recorrido de un beneficiario de los fondos</h3>
            <ol className="pg-vi-tramites">
              {TRAMITES_FONDOS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            <p className="pg-vi-otros">
              <span className="pg-vi-otros-rotulo">En la formación y la orientación también nacen datos:</span>
              {REGISTROS_FORMACION.map((r) => (
                <span key={r} className="pg-etiqueta">
                  {r}
                </span>
              ))}
            </p>
            <p className="pg-vi-fuente">Secciones 3.2, 4.2 y 6.1</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="pg-vi-ciclo">
        <Pildora numero="2" id="pg-vi-ciclo">
          Siete etapas, y en cada una alguien responde
        </Pildora>
        <div className="pg-lectura">
          <p>
            La política sigue al dato por su <strong>ciclo de vida</strong>: las etapas por las que pasa desde que se
            crea hasta su disposición final. Así se sabe en qué punto se origina un problema de calidad y quién puede
            corregirlo.
          </p>
        </div>
        <Figura
          numero={2}
          titulo="Ciclo de vida del dato y roles responsables en Sapiencia"
          fuente={
            <span className="pg-vi-fuente-fig">
              Fuente: secciones 3.6 y 3.8 de la política; la correspondencia con las fases del proceso estadístico sale
              de la Tabla 5.{' '}
              <a className="pg-enlace" href={urlDocumentoEnPagina(38)}>
                Ver la figura en el documento (página 38)
              </a>
            </span>
          }
        >
          <CicloDato />
        </Figura>
        <p className="pg-vi-despues">
          <EnlaceFlecha a={rutaTema(responsables)}>Conoce los roles y las instancias que responden</EnlaceFlecha>
        </p>
      </section>

      <section aria-labelledby="pg-vi-fuente">
        <Pildora numero="3" id="pg-vi-fuente">
          Los errores se corrigen donde nacen
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Es uno de los diez principios de la política, obligatorio desde su primera fase de implementación (Tabla
              21): los errores se corrigen donde se originan y por quien los produce. El documento lo explica con
              Medellínglish, la estrategia de bilingüismo: en la prueba de clasificación, un participante queda con un
              nivel de inglés que no es el suyo. El error se ve al analizar los datos, pero nació en la captura.
            </p>
            <p>
              Lo mismo vale para una cifra ya publicada. Si el problema está en el método de cálculo, lo corrige el
              productor estadístico; si está en los datos de origen, le informa al productor del registro para que
              corrija en la fuente.
            </p>
            <p className="pg-vi-fuente">Secciones 3.6, 3.8 y 6.4, y Tabla 21</p>
          </div>
          <div className="pg-dupla-figura">
            <div className="pg-vi-caminos">
              <div className="pg-vi-camino">
                <h3 className="pg-vi-camino-titulo">Si se corrige solo en la base de quien analiza</h3>
                <ol className="pg-vi-camino-pasos">
                  <li>Se arregla la copia con la que se hace el informe.</li>
                  <li>El error sigue en el registro de origen.</li>
                  <li className="es-alerta">Reaparece en el siguiente uso del dato.</li>
                </ol>
              </div>
              <div className="pg-vi-camino es-bueno">
                <h3 className="pg-vi-camino-titulo">Si se corrige en la fuente</h3>
                <ol className="pg-vi-camino-pasos">
                  <li>Quien produjo el registro corrige el nivel en el sistema de origen.</li>
                  <li>La regla de depuración que detectó el error se documenta y se le comunica.</li>
                  <li className="es-logro">
                    La dependencia ajusta sus controles de captura para que el error no se repita.
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="pg-vi-registra">
        <Pildora numero="4" id="pg-vi-registra">
          Lo que Sapiencia registra de ti
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Los fondos, los cursos y las ferias de orientación guardan datos distintos, pero todo registro de personas
              debe tener catorce variables mínimas, con el mismo nombre, el mismo formato y los mismos valores en todos
              los programas. Así los registros se pueden integrar, y las cifras de un programa se pueden comparar con
              las de otro.
            </p>
            <p>
              Que sean mínimas no quiere decir que se agreguen sin más. Cuando un registro no tiene una de estas
              variables, se incorpora solo si su recolección se justifica en la finalidad del programa: es el principio
              de minimización de datos.
            </p>
            <p className="pg-vi-despues">
              <EnlaceFlecha a={rutaTema(proteccion)}>Cómo se protegen tus datos</EnlaceFlecha>
            </p>
          </div>
          <div className="pg-dupla-figura">
            <Figura
              tipo="Tabla"
              numero={35}
              titulo="Variables mínimas de los registros de personas atendidas por Sapiencia"
              fuente={<span className="pg-vi-fuente-fig">Fuente: sección 9.6 de la política.</span>}
            >
              <ol className="pg-vi-variables-nombres">
                {VARIABLES.map((v) => (
                  <li key={v.nombre}>{v.nombre}</li>
                ))}
              </ol>
            </Figura>
            <details className="pg-desplegable">
              <summary>Qué es cada variable y con qué clasificación se registra</summary>
              <div className="pg-desplegable-cuerpo">
                <ul className="pg-vi-variables">
                  {VARIABLES.map((v) => (
                    <li key={v.nombre}>
                      <span className="pg-vi-variable-nombre">{v.nombre}</span>
                      <span className="pg-vi-variable-que">{v.que}</span>
                      <span className="pg-vi-variable-ref">{v.ref}</span>
                    </li>
                  ))}
                </ul>
                <p className="pg-vi-fuente">
                  Tabla 35, sección 9.6. Clasificaciones de referencia del DANE, el Ministerio de Educación Nacional y
                  el Departamento Nacional de Planeación.
                </p>
              </div>
            </details>
          </div>
        </div>
      </section>

      <section aria-labelledby="pg-vi-fases">
        <Pildora numero="5" id="pg-vi-fases">
          Del dato a la cifra: ocho fases
        </Pildora>
        <div className="pg-lectura">
          <p>
            Un dato suelto todavía no es una cifra. Para llegar, por ejemplo, al número de beneficiarios activos de un
            fondo en un semestre, hay que definir qué se mide y cómo se cuenta, extraer y depurar los datos, calcular,
            revisar y publicar. El DANE, la entidad que rige el Sistema Estadístico Nacional, ordena ese trabajo en ocho
            fases, y cada una deja un producto que después se puede revisar.
          </p>
        </div>
        <Figura
          numero={14}
          titulo="Fases del proceso estadístico y principales productos"
          fuente={
            <span className="pg-vi-fuente-fig">
              Fuente: sección 10.3 de la política, a partir de los Lineamientos para el Proceso Estadístico en el
              Sistema Estadístico Nacional, versión 2, del DANE. Las fases no siempre van en fila: en las operaciones
              que se repiten, lo que deja la evaluación de un ciclo alimenta el diseño del siguiente.{' '}
              <a className="pg-enlace" href={urlDocumentoEnPagina(153)}>
                Ver la figura en el documento (página 153)
              </a>
            </span>
          }
        >
          <FasesProceso />
        </Figura>

        <div className="pg-dupla pg-vi-niveles-dupla">
          <div className="pg-dupla-texto">
            <h3 className="pg-vi-subtitulo pg-vi-subtitulo-alto">No todas las cifras piden lo mismo</h3>
            <p>
              La política exige en proporción al uso. Cada <strong>operación estadística</strong>, es decir, cada
              aplicación sistemática del proceso a un tema, como la caracterización de la población beneficiaria o el
              seguimiento a los graduados, tiene uno de tres niveles. Entre más visible es la cifra, más se le pide, y
              una operación puede subir de nivel a medida que cumple las condiciones.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <ul className="pg-vi-niveles-corto" aria-label="Tabla 40, en corto: a qué operaciones aplica cada nivel">
              {NIVELES.map((n) => (
                <li key={n.nombre}>
                  <span className={`pg-vi-nivel ${n.clase}`}>{n.nombre}</span>
                  <span className="pg-vi-niveles-aplica">{n.aplica}</span>
                </li>
              ))}
            </ul>
            <p className="pg-vi-fuente">
              Tabla 40, sección 10.2. La Mesa Técnica aprueba el nivel de cada operación en el inventario.
            </p>
            <details className="pg-desplegable">
              <summary>Qué se le exige a cada nivel (Tabla 40)</summary>
              <div className="pg-desplegable-cuerpo">
                <div
                  className="pg-tabla-marco"
                  role="region"
                  aria-label="Tabla 40. Niveles de exigencia de las operaciones estadísticas"
                  tabIndex={0}
                >
                  <table className="pg-tabla pg-vi-niveles">
                    <caption>
                      <strong>Tabla 40.</strong> Niveles de exigencia de las operaciones estadísticas (sección 10.2)
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Nivel</th>
                        <th scope="col">Qué se le exige</th>
                      </tr>
                    </thead>
                    <tbody>
                      {NIVELES.map((n) => (
                        <tr key={n.nombre}>
                          <th scope="row">
                            <span className={`pg-vi-nivel ${n.clase}`}>{n.nombre}</span>
                          </th>
                          <td data-etiqueta="Qué se le exige">{n.exige}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </details>
          </div>
        </div>
      </section>

      <section aria-labelledby="pg-vi-revision">
        <Pildora numero="6" id="pg-vi-revision">
          Antes de publicar, otra persona revisa
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Toda cifra que Sapiencia difunda, en un informe, un tablero, una infografía o la respuesta a una petición
              del Concejo o de un organismo de control, pasa antes por un control de consistencia. Lo hace{' '}
              <strong>una persona distinta de quien elaboró el producto</strong>, con una lista de ocho puntos.
            </p>
            <p>
              Cada revisión queda en el registro de revisión previa a la difusión: qué se revisó, el resultado
              (aprobado, aprobado con ajustes o devuelto), quién revisó y cuándo. Con el soporte del cálculo, que guarda
              la dependencia, sirve si la cifra se cuestiona después.{' '}
              <a className="pg-enlace" href={urlDocumentoEnPagina(274)}>
                Ver el formato en el Anexo 18
              </a>
            </p>
            <details className="pg-desplegable">
              <summary>Los ocho puntos de la lista de verificación (Tabla 44)</summary>
              <div className="pg-desplegable-cuerpo">
                <ol className="pg-vi-lista">
                  {LISTA_VERIFICACION.map((l, i) => (
                    <li key={l.aspecto} className={i === LISTA_VERIFICACION.length - 1 ? 'es-final' : undefined}>
                      <svg
                        className="pg-vi-check"
                        viewBox="0 0 24 24"
                        width="24"
                        height="24"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="m7.5 12.3 3 3 6-6.3" />
                      </svg>
                      <span className="pg-vi-lista-aspecto">{l.aspecto}</span>
                      <span className="pg-vi-lista-pregunta">{l.pregunta}</span>
                    </li>
                  ))}
                </ol>
                <p className="pg-vi-fuente">
                  Tabla 44, sección 10.14. Las preguntas resumen cada verificación en lenguaje claro.
                </p>
              </div>
            </details>
          </div>
          <div className="pg-dupla-figura">
            <Figura
              numero={17}
              titulo="Flujograma de la revisión previa a la difusión"
              fuente={<span className="pg-vi-fuente-fig">Fuente: sección 10.14 de la política.</span>}
            >
              <RevisionPrevia />
            </Figura>
          </div>
        </div>
      </section>
    </PaginaTema>
  )
}
