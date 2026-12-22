import { Link } from 'react-router'
import { NOMBRE, RUTAS } from '../proyecto'
import logo from '../recursos/img/logo-observatorio-blanco.png'

export default function NoEncontrado() {
  return (
    <div className="psn-ingreso">
      <title>{`Página no encontrada · ${NOMBRE}`}</title>
      <Link className="psn-marca" to={RUTAS.inicio}>
        <img src={logo} alt="Observatorio de Sapiencia: ir al inicio" width={1319} height={390} />
      </Link>
      <main className="psn-contenido psn-suelto">
        <div className="psn-encabezado">
          <div>
            <h1>Esta página no existe</h1>
            <p>La dirección está mal escrita o la página cambió de lugar.</p>
          </div>
        </div>
        <div>
          <Link className="psn-boton" to={RUTAS.inicio}>
            Ir al inicio
          </Link>
        </div>
      </main>
    </div>
  )
}
