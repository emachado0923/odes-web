/**
 * Plantilla de las páginas temáticas: migas, apertura con el numeral del tema
 * en gris tenue, la pregunta como título (h1) con su filete, la bajada, la
 * órbita de ubicación y, al final, los temas anterior y siguiente.
 *
 * El contenido de cada página va como hijos, en bloques <section> que abren
 * con una <Pildora> (h2). La columna de lectura (.pg-lectura) limita el ancho
 * del texto; las figuras y tablas pueden salir a lo ancho con .pg-ancho.
 */
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ID_CONTENIDO, NOMBRE_POLITICA, rutaTema, temaPorId, vecinos, type IdTema } from '../rutas'
import IconoTema from './IconosTema'
import IlustracionTema from './IlustracionTema'
import { Migas } from './Navegacion'
import { OrbitaUbicacion } from './Orbita'

export default function PaginaTema({
  tema: idTema,
  bajada,
  children,
}: {
  tema: IdTema
  /** Uno o dos párrafos que responden la pregunta en corto. */
  bajada: ReactNode
  children: ReactNode
}) {
  const tema = temaPorId(idTema)
  const { anterior, siguiente } = vecinos(idTema)
  return (
    <main id={ID_CONTENIDO} className="pg-principal sap-contenido" tabIndex={-1}>
      <title>{`${tema.titulo} · ${NOMBRE_POLITICA}`}</title>
      <div className="pg-contenedor">
        <Migas tema={tema} />
        <header className="pg-apertura">
          <span className="pg-apertura-numeral" aria-hidden="true">
            {String(tema.numero).padStart(2, '0')}
            <IconoTema id={tema.id} className="pg-apertura-icono" />
          </span>
          <div className="pg-apertura-texto">
            <h1 className="pg-apertura-titulo">{tema.pregunta}</h1>
            <div className="pg-apertura-bajada">{bajada}</div>
          </div>
          <div className="pg-apertura-ilustracion">
            <IlustracionTema id={idTema} />
          </div>
          <OrbitaUbicacion actual={idTema} />
        </header>
        <div className="pg-cuerpo">{children}</div>
        <nav className="pg-vecinos" aria-label="Otros temas">
          {anterior ? (
            <Link className="pg-vecino pg-vecino-anterior" to={rutaTema(anterior)}>
              <span className="pg-vecino-rotulo">Tema anterior</span>
              <span className="pg-vecino-titulo">{anterior.titulo}</span>
            </Link>
          ) : (
            <span />
          )}
          {siguiente && (
            <Link className="pg-vecino pg-vecino-siguiente" to={rutaTema(siguiente)}>
              <span className="pg-vecino-rotulo">Tema siguiente</span>
              <span className="pg-vecino-titulo">{siguiente.titulo}</span>
            </Link>
          )}
        </nav>
      </div>
    </main>
  )
}
