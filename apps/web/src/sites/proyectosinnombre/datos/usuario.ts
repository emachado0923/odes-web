import { plegar } from '../plantilla/plantilla'

/** Letras sin tilde, números, puntos y guiones: se puede dictar por teléfono y escribir en cualquier teclado. */
export const USUARIO_VALIDO = /^[a-z0-9][a-z0-9.-]{2,39}$/
const LARGO = 40

/** Usuario propuesto desde el nombre: «Universidad de Ñandú» → «universidad-de-nandu». */
export function proponerUsuario(nombre: string): string {
  const usuario = plegar(nombre)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (usuario.length <= LARGO) return usuario
  // Un nombre largo se corta entre palabras.
  return usuario
    .slice(0, LARGO + 1)
    .replace(/-[^-]*$/, '')
    .slice(0, LARGO)
}
