/**
 * Compara los títulos del archivo con los de la plantilla y explica cada
 * diferencia una sola vez: si falta una columna, no se queja además de todas
 * las que quedaron corridas (se alinean por la subsecuencia común más larga).
 */
import { letraDeColumna } from '../excel/fechas'
import { limpiar, plegar, type Columna } from './plantilla'

export type EstadoTitulo = 'igual' | 'falta' | 'cambiado' | 'movido'

export interface DiferenciaColumnas {
  /** Columna de Excel donde se arregla: donde está la que sobra o donde va la que falta. */
  letra: string
  mensaje: string
}

export interface ComparacionColumnas {
  /** Por columna de la plantilla. */
  estados: EstadoTitulo[]
  diferencias: DiferenciaColumnas[]
  /** Cuántos títulos coinciden, en su sitio o no. */
  coinciden: number
}

/**
 * Pares [esperada, encontrada] de la subsecuencia común más larga; entre las
 * igual de largas, la que deja más columnas en su sitio (si dos columnas están
 * cambiadas entre sí, no culpa a la que quedó en medio).
 */
function alinear(esperados: readonly string[], encontrados: readonly string[]): [number, number][] {
  const n = esperados.length
  const m = encontrados.length
  const peso = (i: number, j: number) => (i === j ? 1001 : 1000)
  const mejor = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const conPar = esperados[i] === encontrados[j] ? mejor[i + 1][j + 1] + peso(i, j) : 0
      mejor[i][j] = Math.max(conPar, mejor[i + 1][j], mejor[i][j + 1])
    }
  }
  const pares: [number, number][] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (esperados[i] === encontrados[j] && mejor[i][j] === mejor[i + 1][j + 1] + peso(i, j)) pares.push([i++, j++])
    else if (mejor[i + 1][j] === mejor[i][j]) i++
    else j++
  }
  return pares
}

export function compararColumnas(columnas: readonly Columna[], titulos: readonly string[]): ComparacionColumnas {
  const esperados = columnas.map((c) => limpiar(c.nombre))
  const encontrados = titulos.map(limpiar)
  const pares = alinear(esperados, encontrados)
  const estados: EstadoTitulo[] = columnas.map(() => 'falta')
  const libres = new Set(encontrados.keys())
  for (const [i, j] of pares) {
    estados[i] = 'igual'
    libres.delete(j)
  }
  const diferencias: (DiferenciaColumnas & { orden: number })[] = []
  const agregar = (indice: number, mensaje: string) =>
    diferencias.push({ orden: indice, letra: letraDeColumna(indice), mensaje })
  let coinciden = pares.length

  // El mismo título en otro sitio: está fuera de orden.
  esperados.forEach((nombre, i) => {
    if (estados[i] === 'igual') return
    const j = [...libres].find((k) => encontrados[k] === nombre)
    if (j === undefined) return
    libres.delete(j)
    estados[i] = 'movido'
    coinciden++
    agregar(j, `«${nombre}» está en la columna ${letraDeColumna(j)} y va en la ${letraDeColumna(i)}. Muévela.`)
  })

  // El título está, pero escrito de otra forma: mismo texto sin mirar tildes ni mayúsculas, o el único cambio en ese hueco.
  esperados.forEach((nombre, i) => {
    if (estados[i] !== 'falta') return
    const parecido = [...libres].find((k) => encontrados[k] && plegar(encontrados[k]) === plegar(nombre))
    const mismoSitio = encontrados.length === esperados.length && libres.has(i) && encontrados[i] ? i : undefined
    const j = parecido ?? mismoSitio
    if (j === undefined) return
    libres.delete(j)
    estados[i] = 'cambiado'
    if (parecido !== undefined) coinciden++
    agregar(j, `La columna ${letraDeColumna(j)} dice «${encontrados[j]}» y debe decir «${nombre}».`)
  })

  esperados.forEach((nombre, i) => {
    if (estados[i] !== 'falta') return
    const donde = i === 0 ? 'es la primera' : `va después de «${esperados[i - 1]}»`
    agregar(i, `Falta la columna «${nombre}»: ${donde}, en la ${letraDeColumna(i)}.`)
  })
  for (const j of libres) {
    const letra = letraDeColumna(j)
    if (!encontrados[j]) agregar(j, `La columna ${letra} no tiene título. Bórrala o escribe el que va.`)
    else if (esperados.includes(encontrados[j])) agregar(j, `«${encontrados[j]}» está repetida en la columna ${letra}. Deja una sola.`)
    else agregar(j, `La columna ${letra}, «${encontrados[j]}», no está en la plantilla. Bórrala.`)
  }
  diferencias.sort((a, b) => a.orden - b.orden)
  return { estados, coinciden, diferencias: diferencias.map(({ letra, mensaje }) => ({ letra, mensaje })) }
}
