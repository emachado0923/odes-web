/**
 * Tema 8, «Documento y formatos» (/pgie/documento-y-formatos): el documento
 * completo para descargar, con quién lo hizo y en qué se apoya (secciones
 * 1.1, 1.2 y 1.8); la ruta de lectura según el rol (Tabla 1, sección 1.7)
 * como selector «¿Quién eres?»; los 17 capítulos con su página en el PDF
 * (índice y sección 1.3); los 20 formatos del capítulo 17, agrupados por uso,
 * cada uno con su PDF suelto (apps/web/public/pgie/anexos) y, en un
 * desplegable por grupo, quién los diligencia y sus campos, y las siglas.
 *
 * Los datos están en documento/datos.ts.
 */
import { Link } from 'react-router'
import PaginaTema from '../componentes/PaginaTema'
import { BotonDescarga, CitaDocumento, Pildora } from '../componentes/Sistema'
import { PAGINAS_DOCUMENTO, PESO_DOCUMENTO, rutaTema, temaPorId, urlDocumentoEnPagina } from '../rutas'
import {
  ANEXOS,
  ANEXOS_JUNTOS,
  anexosVecinos,
  CAPITULOS,
  GRUPOS,
  numeral,
  peso,
  RUTA_ANEXOS,
  SIGLAS,
  type Anexo,
} from './documento/datos'
import RutaLectura from './documento/RutaLectura'
import portada from './documento/portada-documento.webp'
import './pagina-documento.css'

function IconoPdf() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" className="pg-do-icono">
      <path
        d="M6 3h8.5L19 7.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M14 3v5h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path
        d="M12 11v6m-2.6-2.6L12 17l2.6-2.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18.6" cy="4.4" r="1.9" className="pg-icono-punto" />
    </svg>
  )
}

function paginasTexto(a: Anexo): string {
  const [ini, fin] = a.paginas
  return ini === fin ? `Página ${ini}` : `Páginas ${ini} a ${fin}`
}

function cuentaPaginas(a: Anexo): string {
  const n = a.paginas[1] - a.paginas[0] + 1
  return n === 1 ? '1 página' : `${n} páginas`
}

function enumerarAnexos(numeros: number[]): string {
  if (numeros.length === 1) return `del Anexo ${numeros[0]}`
  return `de los anexos ${numeros.slice(0, -1).join(', ')} y ${numeros[numeros.length - 1]}`
}

function FilaAnexo({ anexo }: { anexo: Anexo }) {
  const idTitulo = `pg-do-anexo-${anexo.numero}`
  return (
    <li className="pg-do-anexo" aria-labelledby={idTitulo}>
      <span className="pg-do-anexo-num" aria-hidden="true">
        A{anexo.numero}
      </span>
      <div className="pg-do-anexo-texto">
        <h4 className="pg-do-anexo-titulo" id={idTitulo}>
          <span className="pg-sr">Anexo {anexo.numero}. </span>
          {anexo.nombre}
        </h4>
        <p className="pg-do-anexo-para">{anexo.para}</p>
      </div>
      <div className="pg-do-anexo-descarga">
        <a className="pg-do-boton-pdf" href={`${RUTA_ANEXOS}/${anexo.archivo}`} download>
          <IconoPdf />
          <span>
            Descargar <span className="pg-sr">el Anexo {anexo.numero} en </span>PDF
          </span>
        </a>
        <p className="pg-do-anexo-peso">
          {cuentaPaginas(anexo)} · {peso(anexo.kb)}
        </p>
      </div>
    </li>
  )
}

/** Lo de consulta de cada formato del grupo: quién, cuándo, campos y páginas. */
function DetalleGrupo({ anexos }: { anexos: readonly Anexo[] }) {
  return (
    <details className="pg-desplegable pg-do-detalle">
      <summary>Quién los diligencia, cuándo y qué campos llevan</summary>
      <div className="pg-desplegable-cuerpo">
        <ul className="pg-do-detalle-lista">
          {anexos.map((a) => {
            const vecinos = anexosVecinos(a)
            return (
              <li key={a.numero}>
                <p className="pg-do-detalle-nombre">
                  Anexo {a.numero}. {a.nombre}
                </p>
                <dl className="pg-do-detalle-datos">
                  <div>
                    <dt>Quién y cuándo</dt>
                    <dd>{a.quien}</dd>
                  </div>
                  <div>
                    <dt>Campos</dt>
                    <dd>{a.campos}</dd>
                  </div>
                  <div>
                    <dt>En el documento</dt>
                    <dd>
                      {paginasTexto(a)}.{a.nota && ` ${a.nota}`}
                      {vecinos.length > 0 && ` El archivo trae también parte ${enumerarAnexos(vecinos)}.`}
                    </dd>
                  </div>
                </dl>
              </li>
            )
          })}
        </ul>
      </div>
    </details>
  )
}

export default function PaginaDocumento() {
  const politica = temaPorId('politica')
  return (
    <PaginaTema
      tema="documento"
      bajada={
        <p>
          Aquí está la política completa, en un solo PDF, y los 20 formatos con los que se pone en práctica, cada
          uno en su propio archivo. Si no sabes por dónde empezar, dinos quién eres y te mostramos qué capítulos
          leer.
        </p>
      }
    >
      <section aria-labelledby="pg-do-documento" className="pg-do-presenta">
        <div className="pg-do-presenta-texto">
          <Pildora numero="1" id="pg-do-documento">
            El documento completo
          </Pildora>
          <div className="pg-lectura">
            <p>
              Es el documento en el que Sapiencia fija el marco, los principios, las responsabilidades y los
              instrumentos con los que planea, produce, protege, difunde y usa su información estadística: no solo
              las cifras de la página web, también las bases de informes internos, tableros, respuestas a
              requerimientos y reportes a otras entidades. Lo elaboró el{' '}
              <strong>Observatorio de Sapiencia (OdeS)</strong>, que coordina la política como dependencia líder.
            </p>
            <p>
              Se apoya en la Ley 2335 de 2023, que regula las estadísticas oficiales del país; en el MIPG, el Modelo
              Integrado de Planeación y Gestión del que hace parte; en la NTC PE 1000:2020, la norma técnica de
              calidad del proceso estadístico, y en las guías del DANE, el Departamento Administrativo Nacional de
              Estadística.
            </p>
            <p className="pg-do-seccion">Secciones 1.1, 1.2 y 1.8</p>
          </div>
          <div className="pg-do-presenta-accion">
            <BotonDescarga texto="Descargar la política completa" />
            <p className="pg-do-presenta-peso">
              PDF · {PAGINAS_DOCUMENTO} páginas · {PESO_DOCUMENTO}
            </p>
          </div>
        </div>

        <aside className="pg-do-ficha" aria-label="Ficha del documento">
          <img
            className="pg-do-ficha-portada"
            src={portada}
            width={480}
            height={679}
            alt="Portada del documento: una estudiante con su celular, el logo del Observatorio de Sapiencia y el título Política de Gestión de la Información estadística."
            loading="lazy"
          />
          <dl className="pg-do-ficha-datos">
            <div>
              <dt>Elaboró</dt>
              <dd>Observatorio de Sapiencia (OdeS)</dd>
            </div>
            <div>
              <dt>Extensión</dt>
              <dd>{PAGINAS_DOCUMENTO} páginas</dd>
            </div>
            <div>
              <dt>Contenido</dt>
              <dd>17 capítulos y 20 anexos</dd>
            </div>
            <div>
              <dt>Archivo</dt>
              <dd>PDF, {PESO_DOCUMENTO}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section aria-labelledby="pg-do-ruta">
        <Pildora numero="2" id="pg-do-ruta">
          Lo que te toca leer
        </Pildora>
        <div className="pg-dupla pg-do-ruta-intro">
          <div className="pg-dupla-texto">
            <p>
              El documento es extenso porque cubre todos los mecanismos de la política, pero cada capítulo se puede
              leer por separado. Por eso trae una ruta de lectura: para cada tipo de lector, los capítulos que debe
              leer primero y el uso que les puede dar.
            </p>
          </div>
          <div className="pg-dupla-figura">
            <CitaDocumento seccion="sección 1.7">Ninguna persona de la entidad necesita aplicarlo completo.</CitaDocumento>
          </div>
        </div>
        <RutaLectura />
      </section>

      <section aria-labelledby="pg-do-capitulos">
        <Pildora numero="3" id="pg-do-capitulos">
          Los 17 capítulos
        </Pildora>
        <div className="pg-lectura">
          <p>
            Cada capítulo te lleva a su página del PDF. Los capítulos 8, 9 y 10 son los tres mecanismos de la
            política: la planeación estadística, los registros administrativos y la calidad estadística.
          </p>
        </div>
        <ol className="pg-do-caps">
          {CAPITULOS.map((c) => {
            const tema = c.tema ? temaPorId(c.tema) : null
            return (
              <li key={c.numero} className={`pg-do-cap${c.mecanismo ? ' es-mecanismo' : ''}`}>
                <a
                  className="pg-do-cap-enlace"
                  href={urlDocumentoEnPagina(c.pagina)}
                  target="_blank"
                  rel="noopener"
                >
                  <span className="pg-do-cap-num" aria-hidden="true">
                    {numeral(c.numero)}
                  </span>
                  <span className="pg-do-cap-titulo">
                    <span className="pg-sr">Capítulo {c.numero}. </span>
                    {c.titulo}
                  </span>
                  <span className="pg-do-cap-pagina">
                    pág. {c.pagina}
                    <span className="pg-sr"> del PDF (se abre en otra pestaña)</span>
                  </span>
                </a>
                <p className="pg-do-cap-resumen">
                  {c.resumen}
                  {c.mecanismo && (
                    <>
                      {' '}
                      <span className="pg-etiqueta pg-etiqueta-magenta">Mecanismo {c.mecanismo}</span>
                    </>
                  )}
                  {tema && tema.id !== 'documento' && (
                    <>
                      {' '}
                      <Link className="pg-do-cap-tema" to={rutaTema(tema)}>
                        En este sitio: {tema.titulo}
                      </Link>
                    </>
                  )}
                </p>
              </li>
            )
          })}
        </ol>
        <p className="pg-do-fuente">Fuente: índice de contenido y sección 1.3 del documento.</p>
      </section>

      <section aria-labelledby="pg-do-anexos" className="pg-do-formatos">
        <Pildora numero="4" id="pg-do-anexos">
          Los 20 formatos
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              Los anexos son los formatos que convierten la política en tareas concretas. Se adaptan de los
              instrumentos que el DANE pone a disposición de las entidades del Sistema Estadístico Nacional (SEN), y
              se pueden diligenciar en hojas de cálculo o en formularios en línea.
            </p>
            <p>
              Cada archivo trae las páginas del documento donde está su formato; si una página la comparte con el
              formato vecino, el archivo la trae entera.
            </p>
            <p className="pg-do-seccion">Capítulo 17</p>
          </div>
          <div className="pg-dupla-figura">
            <div className="pg-do-juntos">
              <p className="pg-do-juntos-texto">¿Los necesitas todos?</p>
              <a
                className="pg-do-boton-pdf pg-do-boton-pdf-lleno"
                href={`${RUTA_ANEXOS}/${ANEXOS_JUNTOS.archivo}`}
                download
              >
                <IconoPdf />
                <span>Los 20 formatos en un PDF</span>
              </a>
              <p className="pg-do-anexo-peso">
                {ANEXOS_JUNTOS.paginas} páginas · {peso(ANEXOS_JUNTOS.kb)} · páginas 257 a 276 del documento
              </p>
            </div>
            <details className="pg-desplegable">
              <summary>Cuatro palabras para leer los formatos</summary>
              <div className="pg-desplegable-cuerpo">
                <dl className="pg-do-terminos">
                  <div>
                    <dt>Operación estadística</dt>
                    <dd>La aplicación del proceso estadístico a un tema, que termina produciendo información estadística.</dd>
                  </div>
                  <div>
                    <dt>Registro administrativo</dt>
                    <dd>Los datos que una entidad recoge y conserva al cumplir sus funciones o sus competencias misionales.</dd>
                  </div>
                  <div>
                    <dt>Diccionario de datos</dt>
                    <dd>La descripción de cada variable de una base: nombre, tipo, formato, valores válidos y definición.</dd>
                  </div>
                  <div>
                    <dt>Anonimización</dt>
                    <dd>
                      Transformar los datos para que no sea posible identificar, directa o indirectamente, a las
                      personas.
                    </dd>
                  </div>
                </dl>
                <p className="pg-do-seccion">Tabla 4, sección 3.5</p>
              </div>
            </details>
          </div>
        </div>

        {GRUPOS.map((g) => {
          const anexos = ANEXOS.filter((a) => a.grupo === g.id)
          return (
            <div key={g.id} className="pg-do-grupo">
              <div className="pg-do-grupo-cabeza">
                <Pildora nivel={3} id={`pg-do-grupo-${g.id}`}>
                  {g.titulo}
                </Pildora>
                <p className="pg-do-grupo-bajada">
                  <strong>{anexos.length} formatos.</strong> {g.bajada}
                </p>
              </div>
              <div className="pg-do-grupo-cuerpo">
                <ul className="pg-do-anexos" aria-labelledby={`pg-do-grupo-${g.id}`}>
                  {anexos.map((a) => (
                    <FilaAnexo key={a.numero} anexo={a} />
                  ))}
                </ul>
                <DetalleGrupo anexos={anexos} />
              </div>
            </div>
          )
        })}
      </section>

      <section aria-labelledby="pg-do-siglas">
        <Pildora numero="5" id="pg-do-siglas">
          Siglas del documento
        </Pildora>
        <div className="pg-lectura">
          <p>El documento usa muchas siglas de entidades, sistemas y clasificaciones. Aquí están todas.</p>
        </div>
        <div className="pg-acordeon">
          <details>
            <summary>Ver las {SIGLAS.length} siglas y su significado</summary>
            <div className="pg-do-siglas-cuerpo">
              <dl className="pg-do-siglas">
                {SIGLAS.map(([sigla, significado]) => (
                  <div key={sigla}>
                    <dt>{sigla}</dt>
                    <dd>{significado}</dd>
                  </div>
                ))}
              </dl>
              <p className="pg-do-seccion">
                Siglas y abreviaturas,{' '}
                <a className="pg-enlace" href={urlDocumentoEnPagina(11)} target="_blank" rel="noopener">
                  página 11 del documento
                </a>
              </p>
            </div>
          </details>
        </div>
        <p className="pg-do-cierre">
          ¿Prefieres empezar por lo esencial? <Link className="pg-enlace" to={rutaTema(politica)}>Lee la política en breve</Link>.
        </p>
      </section>
    </PaginaTema>
  )
}
