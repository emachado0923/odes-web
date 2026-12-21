/**
 * /pgie — portada. Presentación de la política a la izquierda y, a la
 * derecha, la estudiante de la portada del documento con las órbitas del
 * logo y la pregunta que abre el micrositio; debajo, los ocho temas colgados
 * de la órbita y la banda de cifras de la política.
 *
 * Las tres cifras de inglés son las del ejemplo del documento (sección 13.16):
 * la formación en inglés de 2025 aparece como 7.621 beneficiarios (plan
 * indicativo y balance de gestión), 6.174 personas formadas con EAFIT y ESUMER
 * (nota oficial de enero de 2026) y 5.529 certificados (balance). Los 3 mecanismos, 7 objetivos, 10 principios y 20 anexos salen
 * de los capítulos 6 y 17.
 */
import { Link } from 'react-router'
import { BandaCifras, BotonDescarga, Cifra, EnlaceFlecha, TituloConFilete } from '../componentes/Sistema'
import { Migas } from '../componentes/Navegacion'
import { OrbitaTemas } from '../componentes/Orbita'
import { ID_CONTENIDO, NOMBRE_POLITICA, rutaTema, temaPorId } from '../rutas'
import estudiante from '../recursos/img/estudiante-portada.webp'
import estudiante560 from '../recursos/img/estudiante-portada-560.webp'

const CIFRAS_INGLES = [
  { valor: '7.621', que: 'beneficiarios acumulados a octubre de 2025', fuente: 'Seguimiento del plan indicativo', tono: 'cielo' },
  { valor: '6.174', que: 'personas formadas con EAFIT y ESUMER', fuente: 'Nota oficial de enero de 2026', tono: 'magenta' },
  { valor: '5.529', que: 'certificados entregados', fuente: 'Balance de gestión de 2025', tono: 'naranja' },
] as const

export default function Portada() {
  const cifras = temaPorId('cifras')
  const politica = temaPorId('politica')
  return (
    <main id={ID_CONTENIDO} className="pg-principal pg-portada sap-contenido" tabIndex={-1}>
      <title>{`${NOMBRE_POLITICA} · Observatorio de Sapiencia`}</title>
      <div className="pg-contenedor">
        <Migas />
      </div>

      <section className="pg-portada-heroe" aria-labelledby="pg-portada-titulo">
        <div className="pg-contenedor pg-portada-rejilla">
          <div className="pg-portada-texto">
            <TituloConFilete nivel={1} id="pg-portada-titulo">
              {NOMBRE_POLITICA}
            </TituloConFilete>
            <p className="pg-portada-bajada">
              Las reglas con las que Sapiencia planea, produce, protege y difunde sus cifras, para que cualquier
              persona pueda saber de dónde sale cada número, cómo se calculó y quién responde por él.
            </p>
            <div className="pg-portada-acciones">
              <BotonDescarga />
              <EnlaceFlecha a={rutaTema(politica)}>Léela en breve</EnlaceFlecha>
            </div>
          </div>

          <div className="pg-portada-escena">
            {/* Órbita que sale del cielo y cruza el blanco por encima de la tarjeta, como en la portada del documento. */}
            <div className="pg-portada-salida" aria-hidden="true">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
                <path d="M62 16 C 46 -4, 16 -2, 3 13" />
              </svg>
              <span className="pg-portada-nodo es-hueco" style={{ left: '62%', top: '16%' }} />
              <span className="pg-portada-nodo es-naranja" style={{ left: '26%', top: '2.6%' }} />
              <span className="pg-portada-nodo es-hueco" style={{ left: '3%', top: '13%' }} />
            </div>
            <div className="pg-portada-cielo" aria-hidden="true">
              <svg className="pg-portada-orbitas" viewBox="0 0 640 520" focusable="false">
                <path className="pg-portada-orbita" d="M60 80 C 260 -20, 560 40, 620 260" pathLength={1} />
                <path className="pg-portada-orbita pg-portada-orbita-2" d="M640 300 C 600 470, 420 520, 250 500" pathLength={1} />
                <circle cx="60" cy="80" r="7" className="pg-portada-astro" />
                <circle cx="620" cy="260" r="9" className="pg-portada-astro es-naranja" />
                <circle cx="610" cy="120" r="5" className="pg-portada-astro es-hueco" />
                <circle cx="250" cy="500" r="7" className="pg-portada-astro es-naranja" />
              </svg>
              <img
                className="pg-portada-foto"
                src={estudiante}
                srcSet={`${estudiante560} 409w, ${estudiante} 731w`}
                sizes="(min-width: 1100px) 420px, 60vw"
                width={731}
                height={1000}
                alt=""
                fetchPriority="high"
              />
            </div>

            <section className="pg-pregunta" aria-labelledby="pg-pregunta-titulo">
              <h2 id="pg-pregunta-titulo" className="pg-pregunta-titulo">
                {cifras.pregunta}
              </h2>
              <ul className="pg-pregunta-lista">
                {CIFRAS_INGLES.map((c) => (
                  <li key={c.valor}>
                    <Cifra valor={c.valor} que={c.que} fuente={c.fuente} tono={c.tono} />
                  </li>
                ))}
              </ul>
              <p className="pg-pregunta-cierre">
                Las tres pueden ser correctas: miden poblaciones, cortes y etapas distintas.{' '}
                <Link to={rutaTema(cifras)} className="pg-enlace">
                  Entiende por qué
                </Link>
              </p>
            </section>
          </div>
        </div>
      </section>

      <section className="pg-temas" aria-labelledby="pg-temas-titulo">
        <div className="pg-contenedor">
          <div className="pg-temas-cabeza">
            <TituloConFilete id="pg-temas-titulo" numeral="08">
              Explora la política por temas
            </TituloConFilete>
            <p className="pg-temas-ayuda">Empieza por la pregunta que te trajo aquí.</p>
          </div>
          <OrbitaTemas />
        </div>
      </section>

      <BandaCifras titulo="La política, en cuatro números">
        <Cifra
          valor="3"
          que="mecanismos: planeación estadística, registros administrativos y calidad estadística."
          tono="naranja"
        />
        <Cifra valor="7" que="objetivos que dicen qué debe lograr la política." tono="naranja" />
        <Cifra valor="10" que="principios que guían cada cifra, desde que se recoge hasta que se publica." tono="naranja" />
        <Cifra valor="20" que="formatos para ponerla en práctica, en los anexos del documento." tono="naranja" />
      </BandaCifras>
    </main>
  )
}
