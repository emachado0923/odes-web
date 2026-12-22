/**
 * El servicio que usa la interfaz. Para conectar el servidor: exportar aquí su
 * implementación de `Servicio` y dejar `demostracion` en null; con eso
 * desaparecen también la franja de «Versión de prueba» y las cuentas de ejemplo.
 */
import type { Servicio } from './contrato'
import { crearDemostracion, type Demostracion } from './demostracion'

export const demostracion: Demostracion | null = crearDemostracion()

export const servicio: Servicio = demostracion
