import { Suspense, useState, type ReactNode } from 'react'
import { Link, Navigate, Outlet, useLocation, useOutletContext } from 'react-router'
import type { Cuenta, Rol } from '../datos/contrato'
import { servicio } from '../datos/servicio'
import { useFocoAlCambiar } from '../marco/contenido'
import Marco from '../marco/Marco'
import { RUTAS } from '../proyecto'
import { useConsulta } from '../ui/datos'
import Encabezado from '../ui/Encabezado'
import Espera from '../ui/Espera'
import Ingreso from './Ingreso'

/** Sin sesión, cualquier página muestra el ingreso; al entrar se ve la página pedida. */
export default function ConSesion() {
  const sesion = useConsulta(servicio.sesion)
  const { pathname } = useLocation()
  const cuenta = sesion.estado === 'listo' ? sesion.datos : null
  const saliendo = pathname.replace(/\/+$/, '') === RUTAS.salir
  // Para decir que la sesión se perdió, y no cuando la persona la cerró.
  const [entro, setEntro] = useState(false)
  if (cuenta && !entro) setEntro(true)
  useFocoAlCambiar(sesion.estado === 'listo' ? `${cuenta?.id ?? ''} ${cuenta ? pathname : ''}` : null)
  if (sesion.estado !== 'listo') {
    return (
      <main className="psn-contenido">
        <Espera consulta={sesion} />
      </main>
    )
  }
  if (!cuenta && saliendo) {
    if (entro) setEntro(false)
    return <Navigate to={RUTAS.inicio} replace />
  }
  if (!cuenta) return <Ingreso perdioSesion={entro} />
  return (
    <Marco cuenta={cuenta}>
      <Suspense fallback={<Espera consulta={{ estado: 'cargando' }} />}>
        <Outlet context={cuenta} />
      </Suspense>
    </Marco>
  )
}

/** La página que le toca a cada rol en una misma ruta. */
export function SegunRol(paginas: Partial<Record<Rol, ReactNode>>) {
  const { rol } = useOutletContext<Cuenta>()
  const pagina = paginas[rol]
  if (pagina) return pagina
  return (
    <>
      <Encabezado
        titulo="Tu cuenta no tiene esta página"
        bajada={rol === 'universidad' ? 'Es de la administración del proyecto.' : 'Es de las universidades que entregan.'}
      />
      <div>
        <Link className="psn-boton" to={RUTAS.inicio}>
          Ir a {rol === 'universidad' ? 'mi entrega' : 'las entregas'}
        </Link>
      </div>
    </>
  )
}
