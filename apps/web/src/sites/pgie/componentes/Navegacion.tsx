/**
 * Barra del micrositio (debajo de la cabecera oficial de Sapiencia): el logo
 * del Observatorio, que lleva a la portada, y los ocho temas. En pantallas
 * angostas los temas se abren con el botón «Temas». También las migas.
 */
import { useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { NOMBRE_POLITICA, RUTA_PGIE, TEMAS, rutaTema, type Tema } from '../rutas'
import LogoObservatorio from './LogoObservatorio'

export function NavegacionPgie() {
  const id = useId()
  const { pathname } = useLocation()
  // El menú angosto se abre «en» una página: al cambiar de página queda cerrado.
  const [abiertaEn, setAbiertaEn] = useState<string | null>(null)
  const abierta = abiertaEn === pathname

  return (
    <nav className="pg-nav" aria-label="Temas de la política">
      <div className="pg-contenedor pg-nav-fila">
        <Link to={RUTA_PGIE} className="pg-nav-logo" aria-label={`${NOMBRE_POLITICA}: inicio`}>
          <LogoObservatorio />
        </Link>
        <button
          type="button"
          className="pg-nav-boton"
          aria-expanded={abierta}
          aria-controls={`${id}-temas`}
          onClick={() => setAbiertaEn(abierta ? null : pathname)}
        >
          <span className="pg-nav-boton-barras" aria-hidden="true" />
          Temas
        </button>
        <ul className={`pg-nav-lista${abierta ? ' es-abierta' : ''}`} id={`${id}-temas`}>
          {TEMAS.map((tema) => (
            <li key={tema.id}>
              <NavLink to={rutaTema(tema)} className={({ isActive }) => `pg-nav-enlace${isActive ? ' es-actual' : ''}`}>
                {tema.titulo}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

/** Migas: Inicio (sapiencia.gov.co) › Política › tema. */
export function Migas({ tema }: { tema?: Tema }) {
  return (
    <nav className="pg-migas" aria-label="Estás en">
      <ol>
        <li>
          <a href="https://sapiencia.gov.co/">Inicio</a>
        </li>
        <li>{tema ? <Link to={RUTA_PGIE}>{NOMBRE_POLITICA}</Link> : <span aria-current="page">{NOMBRE_POLITICA}</span>}</li>
        {tema && (
          <li>
            <span aria-current="page">{tema.titulo}</span>
          </li>
        )}
      </ol>
    </nav>
  )
}
