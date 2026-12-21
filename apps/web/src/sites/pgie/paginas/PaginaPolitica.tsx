/**
 * Tema 2 — La política en breve. Todo sale del capítulo 6 del documento
 * (declaración, objetivos, alcance, principios, lineamientos, adopción y
 * metas) y de la sección 2.2 (Figura 1, el marco). Las Tablas 20, 21 y 22 y
 * las Figuras 1 y 8 se redibujan con su número. Estilos en pagina-politica.css
 * (prefijo pg-po-).
 */
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import PaginaTema from '../componentes/PaginaTema'
import { BotonDescarga, CitaDocumento, EnlaceFlecha, Figura, Pildora } from '../componentes/Sistema'
import { rutaTema, temaPorId, urlDocumentoEnPagina } from '../rutas'
import Lineamientos from './politica/Lineamientos'
import { FASES, MECANISMOS, METAS, OBJETIVOS, PRINCIPIOS } from './politica/datos'
import './pagina-politica.css'

/** Línea pequeña con la sección del documento y el enlace a su página en el PDF. */
function Fuente({ seccion, pagina }: { seccion: string; pagina: number }) {
  return (
    <p className="pg-po-fuente">
      {seccion} ·{' '}
      <a className="pg-po-fuente-enlace" href={urlDocumentoEnPagina(pagina)} target="_blank" rel="noopener noreferrer">
        página {pagina} del documento<span className="pg-sr"> (abre el PDF en otra pestaña)</span>
      </a>
    </p>
  )
}

/** «1 y 2», «4, 5 y 6». */
function listaNumeros(numeros: number[]): string {
  return numeros.length < 2 ? numeros.join('') : `${numeros.slice(0, -1).join(', ')} y ${numeros[numeros.length - 1]}`
}

/** Flecha vertical entre dos cajas de un flujograma. */
function Flecha() {
  return (
    <svg className="pg-po-flecha" viewBox="0 0 12 22" width="12" height="22" aria-hidden="true" focusable="false">
      <path d="M6 1v18M1.5 14.5 6 19.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Ícono de cada condición de la declaración, en el trazo de IconosTema. */
function IconoCondicion({ tipo }: { tipo: 'fuente' | 'metodo' | 'control' }) {
  const trazo = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <svg className="pg-po-cond-icono" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">
      {tipo === 'fuente' && (
        <>
          <ellipse cx="13" cy="11" rx="7" ry="3" {...trazo} />
          <path d="M6 11v10c0 1.7 3.1 3 7 3s7-1.3 7-3V11" {...trazo} />
          <path d="M20 17c6 0 8 3 8 8v5" {...trazo} />
          <circle cx="28" cy="33" r="3" className="pg-icono-punto" />
        </>
      )}
      {tipo === 'metodo' && (
        <>
          <path d="M10 6h14l6 6v22H10Z" {...trazo} />
          <path d="M24 6v6h6" {...trazo} />
          <path d="M14 19h12M14 24h12M14 29h7" {...trazo} />
          <circle cx="29" cy="29" r="2.8" className="pg-icono-punto" />
        </>
      )}
      {tipo === 'control' && (
        <>
          <circle cx="18" cy="18" r="10" {...trazo} />
          <path d="m13.5 18.2 3.2 3.2 6-6.4" {...trazo} />
          <path d="m25.5 25.5 7 7" {...trazo} />
          <circle cx="33" cy="33" r="2.6" className="pg-icono-punto" />
        </>
      )}
    </svg>
  )
}

const CONDICIONES: { tipo: 'fuente' | 'metodo' | 'control'; titulo: string; texto: ReactNode }[] = [
  {
    tipo: 'fuente',
    titulo: 'Se puede rastrear',
    texto: 'Se puede seguir hasta el registro o la base de datos de la que salió.',
  },
  {
    tipo: 'metodo',
    titulo: 'Está documentada',
    texto: 'Hay un documento que explica cómo se calculó y qué limitaciones tiene.',
  },
  {
    tipo: 'control',
    titulo: 'Pasó los controles',
    texto: 'Se revisó con los controles de calidad que fija la política antes de salir.',
  },
]

export default function PaginaPolitica() {
  const ruta = temaPorId('ruta')
  const responsables = temaPorId('responsables')
  const proteccion = temaPorId('proteccion')

  return (
    <PaginaTema
      tema="politica"
      bajada={
        <p>
          Sapiencia se compromete a que cada cifra que publica, reporta a otra entidad o usa para decidir tenga una
          fuente conocida, un método escrito y unos controles de calidad. Aquí tienes, en corto, qué promete la
          política, de dónde viene, qué busca, con qué principios y reglas, y cómo sabrás si cumple.
        </p>
      }
    >
      {/* 1. Declaración (6.1) */}
      <section className="pg-po-seccion" aria-labelledby="pg-po-declaracion">
        <Pildora numero="1" id="pg-po-declaracion">
          Lo que Sapiencia promete
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <CitaDocumento seccion="sección 6.1">
              La Agencia de Educación Postsecundaria de Medellín se compromete a planear, producir, documentar,
              proteger, difundir y usar la información estadística con criterios técnicos verificables.
            </CitaDocumento>
            <p className="pg-po-tras-cita">
              ¿Para qué? Para que las decisiones de la entidad, el control de los organismos competentes y la
              participación de la ciudadanía se apoyen en cifras confiables, oportunas y comparables. Producir
              estadísticas deja de depender de una persona o de un área: se vuelve una función de la entidad.
            </p>
            <p>
              Sus <strong>registros administrativos</strong> (los datos que recoge al atender trámites y servicios,
              como una inscripción a un fondo) son la fuente principal de sus cifras. Por eso se compromete a
              mejorarlos y a proteger los datos de las personas que los originan.
            </p>
          </div>

          <div className="pg-dupla-figura pg-po-condiciones">
            <h3 className="pg-po-condiciones-titulo">
              Toda cifra que publique, reporte o use para decidir debe cumplir tres condiciones
            </h3>
            <ol className="pg-po-cond-lista">
              {CONDICIONES.map((c) => (
                <li key={c.tipo} className="pg-po-cond">
                  <span className="pg-po-cond-nodo">
                    <IconoCondicion tipo={c.tipo} />
                  </span>
                  <span className="pg-po-cond-titulo">{c.titulo}</span>
                  <span className="pg-po-cond-texto">{c.texto}</span>
                </li>
              ))}
            </ol>
            <p className="pg-po-advierte">
              <strong>¿Y si no las cumple?</strong> Su uso se advierte de forma expresa. El compromiso se aplica de
              forma gradual, según la{' '}
              <Link className="pg-enlace" to={rutaTema(ruta)}>
                ruta de implementación
              </Link>
              .
            </p>
          </div>
        </div>
        <Fuente seccion="Sección 6.1" pagina={89} />
      </section>

      {/* 2. Marco (2.2, Figura 1) */}
      <section className="pg-po-seccion" aria-labelledby="pg-po-marco">
        <Pildora numero="2" id="pg-po-marco">
          De dónde viene
        </Pildora>
        <div className="pg-dupla">
          <div className="pg-dupla-texto">
            <p>
              La política no es una iniciativa aislada: es la forma en que Sapiencia participa en el sistema nacional
              de estadísticas oficiales. Funciona como una cadena: la Ley 2335 de 2023 pone los principios, el Sistema
              Estadístico Nacional (SEN), con el DANE como ente rector, organiza a los actores, y la política del MIPG
              los vuelve tareas concretas para cada entidad.
            </p>
            <p>
              Al final de la cadena están los <strong>criterios diferenciales</strong>, que permiten a cada entidad
              avanzar por niveles según sus capacidades, y Sapiencia, con su Observatorio (OdeS) como líder técnico.
            </p>
            <details className="pg-desplegable">
              <summary>Qué es cada norma de la cadena</summary>
              <div className="pg-desplegable-cuerpo">
                <dl className="pg-po-terminos">
                  <div>
                    <dt>Ley 2335 de 2023</dt>
                    <dd>
                      Regula las estadísticas oficiales del país. Fija el marco de calidad de las cifras oficiales, crea
                      la reserva estadística para proteger a quienes entregan sus datos y promueve el uso estadístico de
                      los registros administrativos.
                    </dd>
                  </div>
                  <div>
                    <dt>Sistema Estadístico Nacional (SEN) y DANE</dt>
                    <dd>
                      El SEN reúne a quienes producen y usan estadísticas oficiales. El DANE (Departamento
                      Administrativo Nacional de Estadística) es su ente rector: expide los lineamientos y normas, y
                      evalúa la calidad. Sapiencia es parte del SEN como productora y como usuaria de cifras.
                    </dd>
                  </div>
                  <div>
                    <dt>MIPG</dt>
                    <dd>
                      El Modelo Integrado de Planeación y Gestión, adoptado por el Decreto 1499 de 2017, es el marco con
                      el que las entidades públicas planean, ejecutan y miden su gestión. Esta política está en su
                      dimensión de Direccionamiento Estratégico y Planeación, y se organiza en tres mecanismos.
                    </dd>
                  </div>
                  <div>
                    <dt>NTC PE 1000:2020</dt>
                    <dd>
                      La Norma Técnica de la Calidad del Proceso Estadístico: los requisitos que debe cumplir una
                      operación estadística, es decir, cada producción sistemática de cifras con un método documentado.
                      El DANE la usa para evaluar la calidad de las operaciones.
                    </dd>
                  </div>
                </dl>
              </div>
            </details>
            <Fuente seccion="Secciones 1.1, 2.2 y 2.3" pagina={20} />
          </div>

          <div className="pg-dupla-figura">
          <Figura
            numero={1}
            titulo="Relación entre la Ley 2335 de 2023, el Sistema Estadístico Nacional y la Política de Gestión de la Información Estadística en Sapiencia"
            fuente="Sección 2.2. Elaboración propia a partir del Manual Operativo del MIPG, versión 7 (Gráfico 12), y de la Ley 2335 de 2023."
          >
            <ol className="pg-po-cadena" aria-label="Cadena de la política, de la ley a la información estadística">
              <li>
                <span className="pg-caja pg-po-caja-noche">
                  <span>
                    Ley 2335 de 2023
                    <span className="pg-po-caja-sub">Estadísticas oficiales del país</span>
                  </span>
                </span>
                <Flecha />
              </li>
              <li>
                <span className="pg-caja pg-po-caja-noche">
                  <span>
                    Sistema Estadístico Nacional
                    <span className="pg-po-caja-sub">DANE como ente rector</span>
                  </span>
                </span>
                <Flecha />
              </li>
              <li>
                <span className="pg-caja pg-caja-cielo">
                  <span>
                    Política de Gestión de la Información Estadística
                    <span className="pg-po-caja-sub">MIPG, Decreto 1083 de 2015, Manual Operativo v7</span>
                  </span>
                </span>
                <Flecha />
              </li>
              <li>
                <ul className="pg-po-cadena-tres" aria-label="Los tres mecanismos">
                  {MECANISMOS.map((m) => (
                    <li key={m.id} className="pg-caja pg-caja-magenta">
                      {m.nombre}
                    </li>
                  ))}
                </ul>
                <Flecha />
              </li>
              <li>
                <span className="pg-caja pg-caja-borde">Criterios diferenciales y niveles de implementación</span>
                <Flecha />
              </li>
              <li>
                <span className="pg-caja pg-caja-cielo">
                  <span>
                    Sapiencia
                    <span className="pg-po-caja-sub">OdeS como líder técnico y dependencias productoras</span>
                  </span>
                </span>
                <Flecha />
              </li>
              <li>
                <span className="pg-caja pg-po-caja-noche pg-po-caja-final">
                  Información estadística documentada, verificable y accesible para decisiones, control y ciudadanía
                </span>
              </li>
            </ol>
          </Figura>
          </div>
        </div>
      </section>

      {/* 3. Objetivos (6.2, Tabla 20, Figura 8) */}
      <section className="pg-po-seccion" aria-labelledby="pg-po-objetivos">
        <Pildora numero="3" id="pg-po-objetivos">
          Qué busca, y con qué mecanismos
        </Pildora>
        <p className="pg-lectura">
          La política trabaja con los tres mecanismos del MIPG. Cada uno agrupa objetivos específicos, y cada objetivo
          atiende una causa del problema central que la política busca resolver: que las dependencias producen
          información estadística sin estándares comunes de definición, documentación y verificación.
        </p>

        <Figura
          tipo="Tabla"
          numero={20}
          titulo="Objetivos específicos de la política, agrupados por mecanismo (con la estructura de la Figura 8)"
          fuente="Sección 6.2, Tabla 20 y Figura 8. El capítulo indica dónde desarrolla el documento las acciones de cada objetivo."
        >
          <p className="pg-caja pg-caja-cielo pg-po-obj-general">
            Objetivo general: fortalecer la capacidad para producir, disponer y usar información estadística
          </p>
          <div className="pg-po-obj-columnas">
            {MECANISMOS.map((m) => {
              const objetivos = OBJETIVOS.filter((o) => o.mecanismo === m.id)
              return (
                <div key={m.id} className="pg-po-obj-columna">
                  <h3 className="pg-caja pg-caja-magenta pg-po-obj-mecanismo">
                    <span>
                      {m.nombre}
                      <span className="pg-po-caja-sub">
                        Objetivos {listaNumeros(objetivos.map((o) => o.numero))}
                      </span>
                    </span>
                  </h3>
                  <ol className="pg-po-obj-lista">
                    {objetivos.map((o) => (
                      <li key={o.numero} className="pg-po-obj">
                        <span className="pg-po-obj-num" aria-hidden="true">
                          {o.numero}
                        </span>
                        <div>
                          <p className="pg-po-obj-titulo">
                            <span className="pg-sr">Objetivo {o.numero}. </span>
                            {o.corto}
                          </p>
                          <p className="pg-po-obj-causa">
                            <span>Causa que atiende:</span> {o.causa}.{' '}
                            <span className="pg-po-obj-cap">Capítulo {o.capitulo}</span>
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <p className="pg-po-obj-productos">
                    <span>Lo que produce:</span> {m.productos}
                  </p>
                </div>
              )
            })}
          </div>
        </Figura>
      </section>

      {/* 4. Principios (6.4) */}
      <section className="pg-po-seccion" aria-labelledby="pg-po-principios">
        <Pildora numero="4" id="pg-po-principios">
          Los diez principios
        </Pildora>
        <p className="pg-lectura">
          Cuando una situación no está prevista en el documento, se decide con estos principios.
        </p>
        <ol className="pg-po-principios">
          {PRINCIPIOS.map((p, i) => (
            <li key={p.nombre} className="pg-po-principio">
              <span className="pg-po-principio-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="pg-po-principio-nombre">{p.nombre}</h3>
              <p className="pg-po-principio-sentido">{p.sentido}</p>
            </li>
          ))}
        </ol>
        <Fuente seccion="Sección 6.4" pagina={92} />
      </section>

      {/* 5. Lineamientos (6.5, Tabla 21) */}
      <section className="pg-po-seccion" aria-labelledby="pg-po-lineamientos">
        <Pildora numero="5" id="pg-po-lineamientos">
          Las reglas concretas: catorce lineamientos
        </Pildora>
        <div className="pg-dupla">
          <p className="pg-dupla-texto">
            Convierten los principios en compromisos para cada dependencia. Los <strong>obligatorios</strong> vienen
            de la ley o del MIPG: no cumplirlos se nota en la medición del desempeño de la entidad o puede generar
            hallazgos de los organismos de control. Los <strong>recomendados</strong> son buenas prácticas que se
            adoptan según la capacidad de la entidad.
          </p>
          <div className="pg-dupla-figura">
            <p className="pg-po-fases-titulo">Cada lineamiento tiene su fase</p>
            <ol className="pg-po-fases">
              {([1, 2, 3] as const).map((f) => (
                <li key={f}>
                  <span className="pg-po-fases-num">Fase {f}</span>
                  <span className="pg-po-fases-nombre">{FASES[f].nombre}</span>
                  <span className="pg-po-fases-anios">{FASES[f].anios}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="pg-po-rotulo">
          <p className="pg-figura-cabeza">
            <span className="pg-figura-rotulo">Tabla 21</span>
            <span className="pg-figura-titulo">Lineamientos de la política por mecanismo</span>
          </p>
        </div>
        <Lineamientos />
        <Fuente seccion="Sección 6.5, Tabla 21; fases en el capítulo 14" pagina={93} />
      </section>

      {/* 6. Alcance (6.3) */}
      <section className="pg-po-seccion" aria-labelledby="pg-po-alcance">
        <Pildora numero="6" id="pg-po-alcance">
          A qué y a quién se aplica
        </Pildora>
        <p className="pg-lectura">
          A toda la información estadística que Sapiencia produce, administra o usa, sin importar en qué medio esté ni
          qué dependencia la genere.
        </p>
        <div className="pg-po-alcance">
          <div className="pg-po-alcance-parte">
            <h3 className="pg-po-alcance-titulo">Qué información cubre</h3>
            <ul className="pg-po-alcance-lista">
              <li>Las operaciones estadísticas propias o contratadas con terceros.</li>
              <li>Los indicadores estratégicos de la entidad y de los planes de desarrollo en los que participa.</li>
              <li>Los registros administrativos que Sapiencia recoge y conserva.</li>
              <li>La información de otras entidades que usa de forma regular para sus resultados.</li>
              <li>Los informes, boletines, tableros, infografías, anexos y conjuntos de datos que difunde.</li>
              <li>Las respuestas a requerimientos que incluyan cifras.</li>
            </ul>
          </div>
          <div className="pg-po-alcance-parte">
            <h3 className="pg-po-alcance-titulo">A quién obliga</h3>
            <ul className="pg-po-alcance-lista">
              <li>Las personas servidoras públicas de todas las dependencias.</li>
              <li>Los contratistas que participen en alguna fase del ciclo de vida de la información.</li>
              <li>
                Los operadores externos que recojan, procesen o analicen información por encargo: sus contratos les
                exigen entregar bases de datos, metadatos, códigos y documentación.
              </li>
              <li>Las instituciones y entidades que intercambian información con Sapiencia, por acuerdos de intercambio.</li>
            </ul>
          </div>
        </div>
        <details className="pg-desplegable">
          <summary>Qué no regula esta política</summary>
          <div className="pg-desplegable-cuerpo">
            <ul className="pg-po-alcance-lista pg-po-alcance-lista-no">
              <li>
                La gestión documental, la seguridad tecnológica de la información y el tratamiento administrativo de
                datos personales: tienen sus propias políticas.
              </li>
              <li>La información que producen otras entidades del Distrito o del sector.</li>
              <li>
                Los análisis exploratorios de uso interno, sin difusión ni efecto en decisiones: solo les aplican la
                protección de datos y la conservación de soportes.
              </li>
            </ul>
          </div>
        </details>
        <Fuente seccion="Sección 6.3" pagina={91} />
      </section>

      {/* 7. Metas (6.10, Tabla 22) */}
      <section className="pg-po-seccion" aria-labelledby="pg-po-metas">
        <Pildora numero="7" id="pg-po-metas">
          Cómo sabrás si cumple: las metas
        </Pildora>
        <div className="pg-lectura">
          <p>
            Cada objetivo tiene un indicador y tres metas: al cierre de 2027, cuando termina la fase de fundamentos; de
            2028, cuando termina la de consolidación, y de 2030, el final del horizonte de la política y el momento de
            evaluarla. Las metas se acumulan: la de 2028 incluye lo logrado en 2027.
          </p>
        </div>
        <Figura tipo="Tabla" numero={22} titulo="Metas por objetivo específico de la política">
          <ol className="pg-po-metas">
            {METAS.map((m) => (
              <li key={m.objetivo} className="pg-po-meta">
                <div className="pg-po-meta-cabeza">
                  <span className="pg-po-obj-num" aria-hidden="true">
                    {m.objetivo}
                  </span>
                  <div>
                    <h3 className="pg-po-meta-objetivo">
                      <span className="pg-sr">Objetivo {m.objetivo}. </span>
                      {m.corto}
                    </h3>
                    <p className="pg-po-meta-indicador">
                      <span>Indicador:</span> {m.indicador}.
                    </p>
                  </div>
                </div>
                <ol className="pg-po-meta-anios">
                  <li>
                    <span className="pg-po-meta-anio">2027</span>
                    <span className="pg-po-meta-valor">{m.m2027}</span>
                  </li>
                  <li>
                    <span className="pg-po-meta-anio">2028</span>
                    <span className="pg-po-meta-valor">{m.m2028}</span>
                  </li>
                  <li>
                    <span className="pg-po-meta-anio">2030</span>
                    <span className="pg-po-meta-valor">{m.m2030}</span>
                  </li>
                </ol>
              </li>
            ))}
          </ol>
        </Figura>
        <p className="pg-lectura pg-po-nota-corta">
          Para 2029 no hay una meta aparte: la fase de profundización dura dos años y su resultado se mide en 2030, pero
          el informe anual de 2029 muestra el avance de cada indicador.
        </p>
        <Fuente seccion="Sección 6.10, Tabla 22" pagina={98} />
      </section>

      {/* 8. Adopción y divulgación (6.7) */}
      <section className="pg-po-seccion" aria-labelledby="pg-po-adopcion">
        <Pildora numero="8" id="pg-po-adopcion">
          Cómo se adopta y cómo te enteras
        </Pildora>
        <div className="pg-po-adopcion">
          <ol className="pg-pasos pg-po-adopcion-pasos">
            <li>
              <span className="pg-paso-titulo">La aprueba el Comité Institucional de Gestión y Desempeño</span>
              <p>La instancia directiva del MIPG en la entidad. También aprueba sus actualizaciones y la sigue cada semestre.</p>
            </li>
            <li>
              <span className="pg-paso-titulo">La adopta la Dirección General, en diciembre de 2026</span>
              <p>
                Por acto administrativo, que fija su vigencia, designa la dependencia líder técnica, crea la Mesa Técnica
                de Información Estadística y ordena el primer plan estadístico institucional.
              </p>
            </li>
            <li>
              <span className="pg-paso-titulo">Entra al Sistema Integrado de Gestión</span>
              <p>Con sus procedimientos, formatos e instructivos como documentos controlados.</p>
            </li>
          </ol>

          <div className="pg-po-divulga">
            <h3 className="pg-po-divulga-titulo">Se da a conocer en dos niveles</h3>
            <div className="pg-po-divulga-nivel">
              <p className="pg-po-divulga-rotulo">Dentro de Sapiencia</p>
              <p>
                Sesiones de socialización en todas las dependencias, la inducción del personal nuevo y la intranet, con
                sus procedimientos y formatos.
              </p>
            </div>
            <div className="pg-po-divulga-nivel">
              <p className="pg-po-divulga-rotulo">Para ti</p>
              <p>
                En la sección de transparencia de la página web de Sapiencia, junto con el inventario público de
                operaciones estadísticas e indicadores y el calendario de difusión.
              </p>
            </div>
            <p className="pg-po-divulga-revision">
              Se revisa al terminar su vigencia, o antes si cambian las normas, la estructura de la entidad o lo que
              muestre el seguimiento.
            </p>
          </div>
        </div>
        <Fuente seccion="Sección 6.7" pagina={95} />

        <div className="pg-po-cierre">
          <BotonDescarga />
          <div className="pg-po-cierre-enlaces">
            <EnlaceFlecha a={rutaTema(responsables)}>Quién responde por cada cifra</EnlaceFlecha>
            <EnlaceFlecha a={rutaTema(proteccion)}>Cómo se protegen tus datos</EnlaceFlecha>
          </div>
        </div>
      </section>
    </PaginaTema>
  )
}
