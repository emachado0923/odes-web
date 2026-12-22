import { useSyncExternalStore } from 'react'

/** Celulares y tabletas sin ratón: ahí un archivo se elige, no se suelta. */
const consulta = typeof window.matchMedia === 'function' ? window.matchMedia('(hover: none) and (pointer: coarse)') : null

function suscribir(aviso: () => void) {
  consulta?.addEventListener('change', aviso)
  return () => consulta?.removeEventListener('change', aviso)
}

export function useTactil(): boolean {
  return useSyncExternalStore(suscribir, () => consulta?.matches ?? false)
}
