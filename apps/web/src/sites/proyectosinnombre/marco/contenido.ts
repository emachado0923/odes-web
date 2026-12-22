import { useEffect, useRef } from 'react'
import { useNavigationType } from 'react-router'

/** El <main> de la página, con sesión o sin ella. */
export const ID_CONTENIDO = 'psn-contenido'

/**
 * Al ingresar, salir o cambiar de página, el foco pasa al contenido nuevo (lo
 * anuncian los lectores de pantalla) y la página empieza arriba. La primera
 * carga y el botón Atrás se dejan al navegador.
 * @param lugar Quién está y en qué página; null mientras no se sabe.
 */
export function useFocoAlCambiar(lugar: string | null) {
  const anterior = useRef<string | null>(null)
  const tipo = useNavigationType()
  useEffect(() => {
    if (lugar === null) return
    if (anterior.current !== null && anterior.current !== lugar) {
      if (tipo !== 'POP') window.scrollTo(0, 0)
      document.getElementById(ID_CONTENIDO)?.focus({ preventScroll: true })
    }
    anterior.current = lugar
  }, [lugar, tipo])
}
