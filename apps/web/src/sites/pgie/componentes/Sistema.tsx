/**
 * Piezas del sistema visual del micrositio, tomadas del propio documento de la
 * política: píldoras numeradas para los títulos, numerales de capítulo,
 * filete magenta bajo los títulos, cajas de figura con su rótulo y cifras
 * grandes con su explicación al lado. Las páginas se arman con estas piezas;
 * los estilos están en pgie.css (clases pg-).
 */
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { PESO_DOCUMENTO, PAGINAS_DOCUMENTO, URL_DOCUMENTO } from '../rutas'

/**
 * Título de sección en píldora, como los del documento («6.1 Declaración de la
 * política»): círculo con el número y la píldora marina con el texto. El
 * número es opcional; sin él, el círculo lleva un punto.
 */
export function Pildora({
  numero,
  nivel = 2,
  id,
  children,
}: {
  numero?: string
  nivel?: 2 | 3
  id?: string
  children: ReactNode
}) {
  const Etiqueta = nivel === 2 ? 'h2' : 'h3'
  return (
    <Etiqueta className={`pg-pildora pg-pildora-${nivel}`} id={id}>
      <span className="pg-pildora-num" aria-hidden={numero ? undefined : true}>
        {numero ?? <span className="pg-pildora-punto" />}
      </span>
      <span className="pg-pildora-texto">{children}</span>
    </Etiqueta>
  )
}

/** Título grande con el filete corto magenta debajo (h1 de página o h2 de bloque). */
export function TituloConFilete({
  nivel = 2,
  id,
  numeral,
  children,
}: {
  nivel?: 1 | 2
  id?: string
  /** Numeral de capítulo en gris tenue a la izquierda («08»). Decorativo. */
  numeral?: string
  children: ReactNode
}) {
  const Etiqueta = nivel === 1 ? 'h1' : 'h2'
  return (
    <div className={`pg-titulo pg-titulo-${nivel}${numeral ? ' pg-titulo-con-numeral' : ''}`}>
      {numeral && (
        <span className="pg-numeral" aria-hidden="true">
          {numeral}
        </span>
      )}
      <Etiqueta id={id} className="pg-titulo-texto">
        {children}
      </Etiqueta>
    </div>
  )
}

/** Botón principal de descarga del documento (naranja). */
export function BotonDescarga({ texto = 'Descargar la política (PDF)' }: { texto?: string }) {
  return (
    <a className="pg-boton pg-boton-primario" href={URL_DOCUMENTO} download>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
        <path
          d="M10 3v10m-4.5-4.5L10 13l4.5-4.5M4 16.5h12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{texto}</span>
      <span className="pg-sr"> ({PAGINAS_DOCUMENTO} páginas, {PESO_DOCUMENTO})</span>
    </a>
  )
}

/** Enlace de texto con flecha, para ir a otra página del micrositio. */
export function EnlaceFlecha({ a, children }: { a: string; children: ReactNode }) {
  return (
    <Link className="pg-enlace-flecha" to={a}>
      <span>{children}</span>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
        <path d="M3 8h9m-3.5-3.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  )
}

/**
 * Cifra grande con su explicación al lado. Toda cifra dice en palabras qué
 * cuenta (`que`), y si se conoce, de dónde sale (`fuente`).
 */
export function Cifra({
  valor,
  que,
  fuente,
  tono = 'marino',
}: {
  valor: string
  que: ReactNode
  fuente?: ReactNode
  tono?: 'marino' | 'magenta' | 'cielo' | 'naranja'
}) {
  return (
    <div className={`pg-cifra pg-cifra-${tono}`}>
      <span className="pg-cifra-valor">{valor}</span>
      <span className="pg-cifra-que">
        {que}
        {fuente && <span className="pg-cifra-fuente">{fuente}</span>}
      </span>
    </div>
  )
}

/** Banda marina con cifras grandes (la de la portada y las de cierre). */
export function BandaCifras({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="pg-banda" aria-label={titulo}>
      <div className="pg-contenedor pg-banda-rejilla">
        <p className="pg-banda-titulo">{titulo}</p>
        {children}
      </div>
    </section>
  )
}

/**
 * Figura del documento, redibujada: marco con el rótulo en píldora
 * («Figura 2») y el título en la misma línea, el contenido y la fuente.
 * `numero` es el de la figura o tabla en el documento, para que se pueda
 * buscar allá.
 */
export function Figura({
  tipo = 'Figura',
  numero,
  titulo,
  fuente,
  children,
}: {
  tipo?: 'Figura' | 'Tabla'
  numero?: number
  titulo: string
  fuente?: ReactNode
  children: ReactNode
}) {
  return (
    <figure className="pg-figura">
      <figcaption className="pg-figura-cabeza">
        <span className="pg-figura-rotulo">{numero ? `${tipo} ${numero}` : tipo}</span>
        <span className="pg-figura-titulo">{titulo}</span>
      </figcaption>
      <div className="pg-figura-cuerpo">{children}</div>
      {fuente && <p className="pg-figura-fuente">{fuente}</p>}
    </figure>
  )
}

/** Recuadro de nota al margen del texto (lila tenue). */
export function Nota({ titulo, children }: { titulo?: string; children: ReactNode }) {
  return (
    <aside className="pg-nota">
      {titulo && <p className="pg-nota-titulo">{titulo}</p>}
      <div className="pg-nota-cuerpo">{children}</div>
    </aside>
  )
}

/** Cita textual del documento, con su sección. */
export function CitaDocumento({ seccion, children }: { seccion: string; children: ReactNode }) {
  return (
    <blockquote className="pg-cita">
      <p>{children}</p>
      <footer>Política de Gestión de la Información Estadística, {seccion}</footer>
    </blockquote>
  )
}
