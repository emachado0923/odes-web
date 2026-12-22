import { useRef, type MouseEvent, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import type { Cuenta, Rol } from '../datos/contrato'
import { vigentes } from '../datos/periodos'
import { servicio } from '../datos/servicio'
import { NOMBRE, RUTAS } from '../proyecto'
import logo from '../recursos/img/logo-observatorio-blanco.png'
import { useConsulta } from '../ui/datos'
import Icono, { type NombreIcono } from '../ui/Icono'
import { ID_CONTENIDO } from './contenido'
import { useFocoPerdido } from './foco'
import FranjaPrueba from './FranjaPrueba'

interface Seccion {
  ruta: string
  texto: string
  icono: NombreIcono
}

const SECCIONES: Readonly<Record<Rol, readonly Seccion[]>> = {
  universidad: [
    { ruta: RUTAS.inicio, texto: 'Entrega', icono: 'subir' },
    { ruta: RUTAS.historial, texto: 'Historial', icono: 'reloj' },
    { ruta: RUTAS.plantilla, texto: 'Plantilla', icono: 'tabla' },
  ],
  administrador: [
    { ruta: RUTAS.inicio, texto: 'Entregas', icono: 'bandeja' },
    { ruta: RUTAS.cuentas, texto: 'Cuentas', icono: 'universidad' },
    { ruta: RUTAS.plantilla, texto: 'Plantilla', icono: 'tabla' },
  ],
}

async function contarPorRevisar(): Promise<number> {
  const [entregas, [periodo]] = await Promise.all([servicio.entregas(), servicio.periodos()])
  return [...vigentes(entregas, periodo.id).values()].filter((e) => e.estado === 'en-revision').length
}

function PorRevisar() {
  const cuantas = useConsulta(contarPorRevisar)
  if (cuantas.estado !== 'listo' || cuantas.datos === 0) return null
  return (
    <span className="psn-menu__cuantas">
      <span className="psn-oculto">, </span>
      {cuantas.datos}
      <span className="psn-oculto"> por revisar</span>
    </span>
  )
}

function irAlContenido(evento: MouseEvent<HTMLAnchorElement>) {
  const destino = document.getElementById(ID_CONTENIDO)
  if (!destino) return
  evento.preventDefault()
  destino.focus()
}

/** Menú y contenido de quien ya ingresó. */
export default function Marco({ cuenta, children }: { cuenta: Cuenta; children: ReactNode }) {
  const { pathname } = useLocation()
  const raiz = useRef<HTMLDivElement>(null)
  useFocoPerdido(raiz)
  const actual = pathname.replace(/\/+$/, '')
  // El detalle de una entrega (/entregas/…) hace parte de la sección inicial.
  const seccion = actual.startsWith(RUTAS.entrega('')) ? RUTAS.inicio : actual

  return (
    <div ref={raiz} className="psn-marco">
      <a className="psn-saltar" href={`#${ID_CONTENIDO}`} onClick={irAlContenido}>
        Saltar al contenido
      </a>
      <div className="psn-lado">
        <Link className="psn-marca" to={RUTAS.inicio}>
          <img src={logo} alt="Observatorio de Sapiencia: ir al inicio" width={1319} height={390} />
        </Link>
        <p className="psn-proyecto">{NOMBRE}</p>
        <nav className="psn-menu" aria-label="Secciones">
          <ul>
            {SECCIONES[cuenta.rol].map(({ ruta, texto, icono }) => (
              <li key={ruta}>
                <Link to={ruta} aria-current={ruta === actual ? 'page' : ruta === seccion ? 'true' : undefined}>
                  <Icono nombre={icono} />
                  {texto}
                  {cuenta.rol === 'administrador' && ruta === RUTAS.inicio ? <PorRevisar /> : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="psn-cuenta">
          <p>{cuenta.nombre}</p>
          <Link to={RUTAS.salir}>
            <Icono nombre="salir" tamano={16} />
            Cerrar sesión
          </Link>
        </div>
      </div>
      <div className="psn-principal">
        <FranjaPrueba />
        <main id={ID_CONTENIDO} className="psn-contenido" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  )
}
