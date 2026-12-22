import { useEffect, useRef, type RefObject } from 'react'

const ENFOCABLES = 'a[href], button, input, select, textarea, [tabindex]'

/** Lo que tarda React en poner el foco donde una página lo pide. */
const ESPERA = 60

/**
 * Cuando desaparece lo que tenía el foco (un botón que se reemplazó, un panel
 * que se cerró), el navegador lo deja en la nada y quien usa teclado vuelve al
 * principio. Aquí pasa a lo más cercano que sigue en la página, salvo que la
 * página ya lo haya llevado a otra parte.
 */
export function useFocoPerdido(raiz: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const elemento = raiz.current
    if (!elemento) return
    let camino: HTMLElement[] = []
    let espera = 0

    const recordar = (evento: FocusEvent) => {
      camino = evento.composedPath().filter((e): e is HTMLElement => e instanceof HTMLElement && elemento.contains(e))
    }
    const recuperar = () => {
      const [perdido] = camino
      if (!perdido || perdido.isConnected || (document.activeElement && document.activeElement !== document.body)) return
      const cercano = camino.find((e) => e.isConnected)
      const destino = cercano?.matches('[tabindex]') ? cercano : cercano?.querySelector<HTMLElement>(ENFOCABLES)
      destino?.focus({ preventScroll: true })
    }
    const observador = new MutationObserver(() => {
      if (!camino[0] || camino[0].isConnected) return
      window.clearTimeout(espera)
      espera = window.setTimeout(recuperar, ESPERA)
    })

    elemento.addEventListener('focusin', recordar)
    observador.observe(elemento, { childList: true, subtree: true })
    return () => {
      window.clearTimeout(espera)
      observador.disconnect()
      elemento.removeEventListener('focusin', recordar)
    }
  }, [raiz])
}

/**
 * Lleva el foco al título de lo que acaba de aparecer. Si quedó muy abajo (en
 * celular casi siempre), la página se desplaza para que se vea lo que sigue y
 * no solo el título.
 */
export function mostrar(titulo: HTMLElement | null) {
  if (!titulo) return
  titulo.focus({ preventScroll: true })
  const { top } = titulo.getBoundingClientRect()
  if (top < 0 || top > window.innerHeight * 0.6) titulo.scrollIntoView({ block: 'start' })
}

/** El foco va al título de lo que se acaba de abrir y, al cerrarlo, vuelve a lo que lo abrió. */
export function useFocoDePanel<T extends HTMLElement>(): RefObject<T | null> {
  const titulo = useRef<T>(null)
  useEffect(() => {
    const abrio = document.activeElement
    mostrar(titulo.current)
    return () => {
      if (abrio instanceof HTMLElement && abrio !== document.body && abrio.isConnected) abrio.focus()
    }
  }, [])
  return titulo
}
