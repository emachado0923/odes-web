/**
 * Micrositio de la Política de Gestión de la Información Estadística (rama
 * /pgie): la política de Sapiencia explicada a la ciudadanía, con una portada
 * y ocho páginas por tema, y el documento completo y sus formatos para
 * descargar.
 *
 * Contrato con el resto de la aplicación (igual que /repositorio):
 *
 * - Montaje: este archivo exporta POR DEFECTO el componente raíz. src/router.tsx
 *   lo carga con route.lazy en "/pgie/*"; nada de esta carpeta se importa desde
 *   fuera de ella.
 * - Marco: cabecera y pie oficiales de sapiencia.gov.co (src/compartido/sapiencia)
 *   con su panel de accesibilidad, y entre ellos la barra del micrositio
 *   (logo del Observatorio y temas). La raíz lleva .pgie y .sap-oficial.
 * - Subrutas (relativas a /pgie): index = portada; un segmento por tema
 *   (rutas.ts, TEMAS); "*" = 404 propio.
 * - Estilos: pgie.css (sistema y portada) y un CSS por página en paginas/,
 *   todo anidado bajo .pgie con clases pg-. Fuentes (Montserrat, Lato, Rubik)
 *   servidas desde recursos/fuentes; nada se pide a otros sitios.
 * - Contenido: sale del documento de la política (rutas de figuras, tablas y
 *   secciones citadas en cada página). El documento se sirve desde
 *   apps/web/public/pgie.
 */
import { useEffect, useRef, type MouseEvent } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router'
import CabeceraSapiencia from '../../compartido/sapiencia/CabeceraSapiencia'
import PieSapiencia from '../../compartido/sapiencia/PieSapiencia'
import { useAccesibilidad } from '../../compartido/sapiencia/useAccesibilidad'
import { NavegacionPgie } from './componentes/Navegacion'
import NoEncontradoPgie from './paginas/NoEncontradoPgie'
import Portada from './paginas/Portada'
import PaginaCifras from './paginas/PaginaCifras'
import PaginaPolitica from './paginas/PaginaPolitica'
import PaginaResponsables from './paginas/PaginaResponsables'
import PaginaViaje from './paginas/PaginaViaje'
import PaginaProteccion from './paginas/PaginaProteccion'
import PaginaConsulta from './paginas/PaginaConsulta'
import PaginaRuta from './paginas/PaginaRuta'
import PaginaDocumento from './paginas/PaginaDocumento'
import { ID_CONTENIDO, temaPorId } from './rutas'
import './pgie.css'

export const CLAVE_ACCESIBILIDAD = 'pgie.accesibilidad'

function irAlContenido(evento: MouseEvent<HTMLAnchorElement>) {
  const destino = document.getElementById(ID_CONTENIDO)
  if (!destino) return
  evento.preventDefault()
  destino.focus()
}

/**
 * Al pasar de una página a otra dentro de la rama, la nueva empieza arriba y el
 * foco va a su <main> (lo anuncian los lectores de pantalla). La primera carga
 * y los enlaces con ancla (#) se dejan al navegador.
 */
function useIrArribaAlNavegar() {
  const { pathname, hash } = useLocation()
  const primera = useRef(true)
  useEffect(() => {
    if (primera.current) {
      primera.current = false
      return
    }
    if (hash) return
    window.scrollTo(0, 0)
    document.getElementById(ID_CONTENIDO)?.focus({ preventScroll: true })
  }, [pathname, hash])
}

function Marco() {
  const accesibilidad = useAccesibilidad(CLAVE_ACCESIBILIDAD)
  useIrArribaAlNavegar()
  return (
    <div
      className={`pgie sap-oficial${accesibilidad.clases ? ` ${accesibilidad.clases}` : ''}`}
      style={accesibilidad.estilo}
      lang="es-CO"
    >
      <a className="pg-saltar" href={`#${ID_CONTENIDO}`} onClick={irAlContenido}>
        Saltar al contenido
      </a>
      <CabeceraSapiencia accesibilidad={accesibilidad} />
      <NavegacionPgie />
      <Outlet />
      <PieSapiencia />
    </div>
  )
}

const PAGINAS = [
  ['cifras', PaginaCifras],
  ['politica', PaginaPolitica],
  ['responsables', PaginaResponsables],
  ['viaje', PaginaViaje],
  ['proteccion', PaginaProteccion],
  ['consulta', PaginaConsulta],
  ['ruta', PaginaRuta],
  ['documento', PaginaDocumento],
] as const

export default function PgieSitio() {
  return (
    <Routes>
      <Route element={<Marco />}>
        <Route index element={<Portada />} />
        {PAGINAS.map(([id, Pagina]) => (
          <Route key={id} path={temaPorId(id).slug} element={<Pagina />} />
        ))}
        <Route path="*" element={<NoEncontradoPgie />} />
      </Route>
    </Routes>
  )
}
