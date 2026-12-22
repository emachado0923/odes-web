import { useState } from 'react'
import { useNavigate } from 'react-router'
import { demostracion } from '../datos/servicio'
import { RUTAS } from '../proyecto'
import { useAccion } from '../ui/datos'

/** Avisa que esto es una prueba y deja volver al ejemplo inicial. No existe cuando hay servidor. */
export default function FranjaPrueba() {
  const [confirmando, setConfirmando] = useState(false)
  const { enCurso, error, ejecutar } = useAccion()
  const ir = useNavigate()
  if (!demostracion) return null
  const { reiniciar } = demostracion
  return (
    <div className="psn-prueba" role="region" aria-label="Versión de prueba">
      {confirmando ? (
        <>
          <p>{error ?? 'Se borran las entregas, cuentas y cambios de plantilla que hiciste en este navegador, y vuelves al ingreso.'}</p>
          <p className="psn-acciones">
            <button
              type="button"
              className="psn-enlace"
              aria-disabled={enCurso || undefined}
              onClick={async () => {
                if (!(await ejecutar(reiniciar))) return
                setConfirmando(false)
                await ir(RUTAS.salir)
              }}
            >
              Sí, empezar de cero
            </button>
            <button type="button" className="psn-enlace" onClick={() => setConfirmando(false)}>
              Cancelar
            </button>
          </p>
        </>
      ) : (
        <>
          <p>
            <strong>Versión de prueba.</strong> Las universidades y los datos son inventados, y lo que hagas queda solo en este
            navegador.
          </p>
          <button type="button" className="psn-enlace" onClick={() => setConfirmando(true)}>
            Empezar de cero
          </button>
        </>
      )}
    </div>
  )
}
