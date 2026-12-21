/**
 * La órbita de temas, firma del micrositio: los ocho temas cuelgan de un arco
 * azul cielo con nodos huecos, como las órbitas del logo del Observatorio.
 *
 * - OrbitaTemas: la de la portada, con una tarjeta por tema.
 * - OrbitaUbicacion: la de cada página temática, compacta, que dice en qué
 *   tema estás y lleva a los demás.
 *
 * El arco se dibuja una vez al entrar (pgie.css, .pg-orbita-arco); con
 * prefers-reduced-motion aparece quieto.
 */
import { Link } from 'react-router'
import { TEMAS, rutaTema, type IdTema } from '../rutas'
import IconoTema from './IconosTema'

/** Altura del arco en cada posición (0 en los extremos, 1 en el centro). */
function curva(indice: number, total: number): number {
  const t = (indice + 0.5) / total
  return 1 - (2 * t - 1) ** 2
}

/** Como curva(), pero con el primer y el último nodo en los extremos del arco (t = 0 y t = 1). */
function curvaExtremos(indice: number, total: number): number {
  const t = indice / (total - 1)
  return 1 - (2 * t - 1) ** 2
}

export function OrbitaTemas() {
  return (
    <div className="pg-orbita">
      <svg className="pg-orbita-arco" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 52 Q500 -18 1000 52" pathLength={1} />
      </svg>
      {/* En pantallas angostas la órbita se vuelve vertical: los temas en una columna, colgados del arco. */}
      <svg className="pg-orbita-arco-vertical" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M30 0 Q-18 500 30 1000" pathLength={1} />
      </svg>
      <ol className="pg-orbita-lista">
        {TEMAS.map((tema, i) => (
          <li
            key={tema.id}
            className="pg-orbita-item"
            style={{ '--pg-altura': curva(i, TEMAS.length).toFixed(3), '--pg-i': i } as React.CSSProperties}
          >
            <span className={`pg-orbita-nodo${i % 3 === 1 ? ' es-naranja' : ''}`} aria-hidden="true" />
            <Link to={rutaTema(tema)} className="pg-tarjeta">
              <span className="pg-tarjeta-num" aria-hidden="true">
                {String(tema.numero).padStart(2, '0')}
              </span>
              <IconoTema id={tema.id} className="pg-tarjeta-icono" />
              <span className="pg-tarjeta-titulo">{tema.titulo}</span>
              <span className="pg-tarjeta-frase">{tema.frase}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function OrbitaUbicacion({ actual }: { actual: IdTema }) {
  return (
    <nav className="pg-ubicacion" aria-label="Los ocho temas de la política">
      <svg className="pg-ubicacion-arco" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 30 Q500 -18 1000 30" pathLength={1} />
      </svg>
      <ol>
        {TEMAS.map((tema, i) => {
          const esActual = tema.id === actual
          return (
            <li
              key={tema.id}
              className={esActual ? 'es-actual' : undefined}
              style={{ '--pg-altura': curvaExtremos(i, TEMAS.length).toFixed(3) } as React.CSSProperties}
            >
              <Link to={rutaTema(tema)} aria-current={esActual ? 'page' : undefined} title={tema.titulo}>
                <span className="pg-ubicacion-nodo" aria-hidden="true" />
                <span className="pg-ubicacion-num">{String(tema.numero).padStart(2, '0')}</span>
                <span className="pg-sr">{tema.titulo}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
