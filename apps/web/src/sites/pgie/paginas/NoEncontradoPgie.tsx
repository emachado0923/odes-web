import { Link } from 'react-router'
import { Migas } from '../componentes/Navegacion'
import { TituloConFilete } from '../componentes/Sistema'
import { ID_CONTENIDO, NOMBRE_POLITICA, RUTA_PGIE, TEMAS, rutaTema } from '../rutas'

/** 404 propio de la rama: la página no existe, pero los temas sí. */
export default function NoEncontradoPgie() {
  return (
    <main id={ID_CONTENIDO} className="pg-principal pg-no-encontrado sap-contenido" tabIndex={-1}>
      <title>{`Página no encontrada · ${NOMBRE_POLITICA}`}</title>
      <div className="pg-contenedor">
        <Migas />
        <div className="pg-lectura">
          <TituloConFilete nivel={1}>Esta página no existe dentro de la política</TituloConFilete>
          <p>
            Puede que el enlace esté mal escrito o que la página haya cambiado de lugar. Vuelve a la{' '}
            <Link to={RUTA_PGIE} className="pg-enlace">
              portada de la política
            </Link>{' '}
            o entra por uno de sus temas:
          </p>
          <ul className="pg-lista-temas">
            {TEMAS.map((t) => (
              <li key={t.id}>
                <Link to={rutaTema(t)} className="pg-enlace">
                  {t.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
