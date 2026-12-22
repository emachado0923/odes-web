const enteros = new Intl.NumberFormat('es-CO')

/** «1 fila», «1.240 filas». */
export function contar(cuantas: number, singular: string, plural = `${singular}s`): string {
  return `${enteros.format(cuantas)} ${cuantas === 1 ? singular : plural}`
}

/** Cierra la frase sin repetir el punto de «a. m.». */
export function conPunto(frase: string): string {
  return frase.endsWith('.') ? frase : `${frase}.`
}
