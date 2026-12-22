import { useEffect } from 'react'
import { servicio } from '../datos/servicio'

/**
 * Cierra la sesión; ConSesion lleva al ingreso apenas no hay cuenta. Es una
 * página y no un botón para que salir pase por el mismo aviso de cambios sin
 * publicar que cualquier enlace.
 */
export default function Salir() {
  useEffect(() => {
    void servicio.salir()
  }, [])
  return null
}
