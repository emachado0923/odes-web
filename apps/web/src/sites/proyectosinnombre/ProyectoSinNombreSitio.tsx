/**
 * «Proyecto sin nombre» (rama /proyectosinnombrejaja; nombre y ruta
 * provisionales, en proyecto.ts): las universidades entregan un Excel por
 * periodo y la administración del Observatorio sigue, revisa y aprueba.
 *
 * - Montaje: export por defecto, cargado por src/router.tsx con route.lazy en
 *   "/proyectosinnombrejaja/*". Nada de esta carpeta se importa desde fuera.
 * - Subrutas. Sin sesión, todas muestran el ingreso (sesion/ConSesion):
 *     index          universidad: soltar el archivo · administrador: las entregas
 *     historial      universidad: lo que ha enviado
 *     plantilla      universidad: qué va en cada columna · administrador: editarla
 *     entregas/:id   administrador: revisar una entrega
 *     cuentas        administrador: cuentas de las universidades
 *     salir          cierra la sesión
 *     *              404 propio
 * - Datos: `Servicio` (datos/contrato.ts). HOY ES UNA DEMOSTRACIÓN que guarda
 *   todo en el navegador (datos/demostracion.ts): las cuentas no protegen nada
 *   y nada sale del equipo. datos/servicio.ts elige la implementación.
 * - Excel: se lee, se crea y se revisa en el navegador, sin dependencias
 *   (excel/ y plantilla/). La plantilla que se descarga, la revisión y los
 *   textos salen de una sola definición (plantilla/plantilla.ts).
 * - Estilos: proyectosinnombre.css, todo bajo .psn con prefijo psn-.
 */
import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import NoEncontrado from './marco/NoEncontrado'
import ConSesion, { SegunRol } from './sesion/ConSesion'
import Salir from './sesion/Salir'
import PaginaEntrega from './universidad/PaginaEntrega'
import PaginaHistorial from './universidad/PaginaHistorial'
import PaginaPlantilla from './universidad/PaginaPlantilla'
import './proyectosinnombre.css'

const PaginaEntregas = lazy(() => import('./administracion/PaginaEntregas'))
const PaginaRevision = lazy(() => import('./administracion/PaginaRevision'))
const PaginaCuentas = lazy(() => import('./administracion/PaginaCuentas'))
const PaginaEditor = lazy(() => import('./administracion/PaginaEditor'))

export default function ProyectoSinNombreSitio() {
  return (
    <div className="psn" lang="es-CO">
      <meta name="robots" content="noindex, nofollow" />
      <Routes>
        <Route element={<ConSesion />}>
          <Route index element={<SegunRol universidad={<PaginaEntrega />} administrador={<PaginaEntregas />} />} />
          <Route path="historial" element={<SegunRol universidad={<PaginaHistorial />} />} />
          <Route path="plantilla" element={<SegunRol universidad={<PaginaPlantilla />} administrador={<PaginaEditor />} />} />
          <Route path="entregas/:id" element={<SegunRol administrador={<PaginaRevision />} />} />
          <Route path="cuentas" element={<SegunRol administrador={<PaginaCuentas />} />} />
          <Route path="salir" element={<Salir />} />
        </Route>
        <Route path="*" element={<NoEncontrado />} />
      </Routes>
    </div>
  )
}
