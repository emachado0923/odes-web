/**
 * Nombre y ruta del sitio, los dos provisionales. Al cambiar RUTA hay que
 * cambiarla también en src/router.tsx, en src/inicio/Inicio.tsx y en
 * apps/server/src/frontend/rutas-spa.ts.
 */
export const NOMBRE = 'Proyecto sin nombre'
export const RUTA = '/proyectosinnombrejaja'

export const RUTAS = {
  inicio: RUTA,
  salir: `${RUTA}/salir`,
  // Universidad
  historial: `${RUTA}/historial`,
  // Los dos roles, cada uno con su versión
  plantilla: `${RUTA}/plantilla`,
  // Administrador
  entrega: (id: string) => `${RUTA}/entregas/${id}`,
  cuentas: `${RUTA}/cuentas`,
} as const
