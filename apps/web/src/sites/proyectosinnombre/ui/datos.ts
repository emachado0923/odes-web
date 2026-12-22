/** Cargar datos del servicio y ejecutar acciones, con su espera y su error. */
import { useEffect, useRef, useState } from 'react'
import { ErrorServicio } from '../datos/contrato'
import { servicio } from '../datos/servicio'

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string; reintentar: () => void }
  | { estado: 'listo'; datos: T }

export function mensajeDe(error: unknown): string {
  return error instanceof ErrorServicio ? error.message : 'Algo falló de nuestro lado. Intenta otra vez.'
}

/**
 * Pide los datos y los vuelve a pedir cuando algo cambia. `consultar` debe ser
 * estable (una función del módulo o de useCallback): si cambia, se empieza de
 * nuevo.
 */
export function useConsulta<T>(consultar: () => Promise<T>): Consulta<T> {
  const [resultado, setResultado] = useState<{ de: () => Promise<T>; datos: T } | { de: () => Promise<T>; error: unknown } | null>(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let ultimo = 0
    let montado = true
    const cargar = () => {
      const turno = ++ultimo
      const vigente = () => montado && turno === ultimo
      consultar().then(
        (datos) => {
          if (vigente()) setResultado({ de: consultar, datos })
        },
        (error: unknown) => {
          if (vigente()) setResultado({ de: consultar, error })
        },
      )
    }
    cargar()
    const dejar = servicio.alCambiar(cargar)
    return () => {
      montado = false
      dejar()
    }
  }, [consultar, intento])

  if (!resultado || resultado.de !== consultar) return { estado: 'cargando' }
  if ('datos' in resultado) return { estado: 'listo', datos: resultado.datos }
  return {
    estado: 'error',
    mensaje: mensajeDe(resultado.error),
    reintentar: () => {
      setResultado(null)
      setIntento((n) => n + 1)
    },
  }
}

export interface Accion {
  /** Para `aria-disabled`: con `disabled` el botón pierde el foco apenas se pulsa. */
  enCurso: boolean
  error: string | null
  /** Ejecuta la acción, si no hay otra en curso; devuelve si salió bien. */
  ejecutar: (accion: () => Promise<unknown>) => Promise<boolean>
  olvidarError: () => void
}

export function useAccion(): Accion {
  const [enCurso, setEnCurso] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ocupado = useRef(false)
  return {
    enCurso,
    error,
    olvidarError: () => setError(null),
    async ejecutar(accion) {
      if (ocupado.current) return false
      ocupado.current = true
      setEnCurso(true)
      setError(null)
      try {
        await accion()
        return true
      } catch (fallo) {
        setError(mensajeDe(fallo))
        return false
      } finally {
        ocupado.current = false
        setEnCurso(false)
      }
    },
  }
}
