/**
 * Revisión de un Excel contra la plantilla, toda en el navegador. Va por
 * pasos y se detiene en el primero que falla, porque arreglar celdas no sirve
 * si las columnas están mal:
 *
 *   1. que se pueda abrir      → 'no-abre'
 *   2. que tenga las columnas  → 'columnas' (mismos títulos, mismo orden, ninguna de más)
 *   3. que tenga datos         → 'sin-datos'
 *   4. que cada celda cumpla   → 'celdas'
 *   5. todo en orden           → 'cumple'
 */
import { leerReferencia, letraDeColumna } from '../excel/fechas'
import { abrirLibro, ErrorLibro, type FilaHoja, type Hoja, type Libro } from '../excel/leerLibro'
import { compararColumnas, type DiferenciaColumnas, type EstadoTitulo } from './comparar-columnas'
import { HOJA_AYUDA, NOMBRE_VERSION } from './crearPlantilla'
import { motivoPorCodigo, motivoPorNombreYPeso, NO_SE_PUDO_LEER, type Motivo } from './no-abre'
import { HOJA_DATOS, limpiar, plegar, type Plantilla } from './plantilla'
import { errorVacia, revisarCelda, textoDeCelda, type CodigoHallazgo, type ErrorCelda } from './revisar-celda'

export interface Hallazgo extends ErrorCelda {
  /** Coordenada de Excel: «E14». */
  celda: string
  /** Índice de la columna en la plantilla. */
  columna: number
  /** Lo que hay en la celda; vacío si no hay nada. */
  dice: string
}

/** Arreglo de una vez para un error que se repite en una columna. */
export interface Consejo {
  columna: number
  cuantas: number
  texto: string
}

export type Revision =
  | { resultado: 'cumple'; filas: number }
  | ({ resultado: 'no-abre' } & Motivo)
  | ({ resultado: 'columnas'; estados: EstadoTitulo[]; diferencias: DiferenciaColumnas[] } & Motivo)
  | ({ resultado: 'sin-datos' } & Motivo)
  | {
      resultado: 'celdas'
      filas: number
      /** Celdas por corregir en total: `hallazgos` trae solo las primeras MAX_HALLAZGOS. */
      total: number
      porColumna: number[]
      hallazgos: Hallazgo[]
      consejos: Consejo[]
    }

export const MAX_HALLAZGOS = 500

/** Desde cuántas veces un mismo error en una columna vale la pena arreglarlo de una vez. */
const MINIMO_CONSEJO = 4

const CONSEJOS: Partial<Record<CodigoHallazgo, (letra: string) => string>> = {
  'numero-como-texto': (letra) =>
    `Para arreglarlas juntas, selecciona las celdas de la columna ${letra}, abre el aviso amarillo que aparece al lado y elige «Convertir en número».`,
  'fecha-sin-formato': (letra) =>
    `Para arreglarlas juntas, selecciona la columna ${letra} y, en Inicio > Número, elige «Fecha corta».`,
  'formula-sin-calcular': () => 'Para arreglarlas juntas, abre el archivo en Excel, guárdalo y súbelo otra vez.',
}

const VERSION_VIEJA = (vieja: number, vigente: number) =>
  `Tu archivo salió de la versión ${vieja} de la plantilla y la vigente es la ${vigente}. Descárgala y pasa tus datos.`

/** Títulos de una fila, sin las celdas vacías del final. */
function titulosDe(fila: FilaHoja | undefined): string[] {
  return Array.from(fila?.celdas ?? [], (celda) => textoDeCelda(celda))
}

/** Hoja de los datos: la que se llama como en la plantilla o la que tiene sus títulos. */
async function buscarHoja(libro: Libro, plantilla: Plantilla): Promise<Hoja | null> {
  const nombre = libro.hojas.find((h) => plegar(h) === plegar(HOJA_DATOS))
  if (nombre !== undefined) return libro.leerHoja(nombre)
  let mejor: { hoja: Hoja; coinciden: number } | null = null
  for (const otra of libro.hojas.filter((h) => h !== HOJA_AYUDA).slice(0, 5)) {
    const hoja = await libro.leerHoja(otra)
    const { coinciden } = compararColumnas(plantilla.columnas, titulosDe(hoja.filas[0]))
    if (!mejor || coinciden > mejor.coinciden) mejor = { hoja, coinciden }
  }
  return mejor?.hoja ?? null
}

/** Celdas tapadas por una combinación → la celda que sí tiene el dato. */
function celdasCombinadas(combinadas: readonly string[], columnas: number): Map<string, string> {
  const tapadas = new Map<string, string>()
  for (const rango of combinadas) {
    const [desde, hasta] = rango.split(':').map(leerReferencia)
    if (!desde || !hasta) continue
    const origen = `${letraDeColumna(desde.columna)}${desde.fila}`
    for (let fila = desde.fila; fila <= hasta.fila; fila++) {
      for (let c = desde.columna; c <= Math.min(hasta.columna, columnas - 1); c++) {
        // Tope para una hoja con combinaciones desmedidas: el resto se reporta como vacía.
        if (tapadas.size > 50_000) return tapadas
        tapadas.set(`${letraDeColumna(c)}${fila}`, origen)
      }
    }
  }
  return tapadas
}

function revisarTitulos(hoja: Hoja, plantilla: Plantilla, versionDelArchivo: number | null): Revision | null {
  const { columnas } = plantilla
  const fila = hoja.filas.find((f) => f.numero === 1)
  const comparacion = compararColumnas(columnas, titulosDe(fila))
  if (comparacion.diferencias.length === 0) return null
  const { estados, coinciden } = comparacion
  const vieja = versionDelArchivo !== null && versionDelArchivo < plantilla.version

  // Los títulos están bien, pero no en la primera fila.
  const corrida = hoja.filas
    .filter((f) => f.numero > 1 && f.numero <= 30)
    .find((f) => compararColumnas(columnas, titulosDe(f)).diferencias.length === 0)
  if (corrida) {
    return {
      resultado: 'columnas',
      titulo: `Los títulos están en la fila ${corrida.numero} y van en la fila 1`,
      arreglo: `Elimina ${corrida.numero === 2 ? 'la fila 1' : `las filas 1 a ${corrida.numero - 1}`}, guarda y sube el archivo otra vez.`,
      estados: columnas.map(() => 'movido'),
      diferencias: [],
    }
  }
  if (coinciden === 0 && !vieja) {
    return {
      resultado: 'columnas',
      titulo: 'Este archivo no es la plantilla',
      arreglo: 'Ninguno de los títulos de la fila 1 coincide. Descarga la plantilla, pega ahí tus datos y sube ese archivo.',
      estados: columnas.map(() => 'falta'),
      diferencias: [],
    }
  }
  const cuantas = comparacion.diferencias.length
  return {
    resultado: 'columnas',
    titulo: cuantas === 1 ? 'Hay una columna distinta a la plantilla' : `Hay ${cuantas} diferencias con las columnas de la plantilla`,
    arreglo:
      vieja && versionDelArchivo !== null
        ? VERSION_VIEJA(versionDelArchivo, plantilla.version)
        : `${cuantas === 1 ? 'Arréglala' : 'Arréglalas'} primero; después revisamos los datos de cada celda.`,
    estados,
    diferencias: comparacion.diferencias,
  }
}

function revisarFilas(hoja: Hoja, plantilla: Plantilla): Revision {
  const { columnas } = plantilla
  const datos = hoja.filas.filter((f) => f.numero > 1)
  if (datos.length === 0) {
    return {
      resultado: 'sin-datos',
      titulo: 'El archivo solo tiene los títulos',
      arreglo: `Escribe tus datos en la hoja «${hoja.nombre}», desde la fila 2, y súbelo otra vez.`,
    }
  }
  // Datos a la derecha de la última columna, sin título: no se sabe qué son.
  const sobrante = datos.find((f) => f.celdas.length > columnas.length)
  if (sobrante) {
    const c = sobrante.celdas.findIndex((celda, i) => celda && i >= columnas.length)
    const letra = letraDeColumna(c)
    return {
      resultado: 'columnas',
      titulo: 'Hay datos por fuera de la plantilla',
      arreglo: 'La plantilla no tiene esa columna. Bórrala completa para que no queden datos sueltos.',
      estados: columnas.map(() => 'igual'),
      diferencias: [{ letra, mensaje: `La celda ${letra}${sobrante.numero} tiene un dato y la columna ${letra} no hace parte de la plantilla.` }],
    }
  }

  const tapadas = celdasCombinadas(hoja.combinadas, columnas.length)
  const vistos = columnas.map((c) => (c.tipo === 'texto' && c.sinRepetir ? new Map<string, string>() : null))
  const porColumna = columnas.map(() => 0)
  const veces = new Map<string, number>()
  const hallazgos: Hallazgo[] = []
  let total = 0
  for (const { numero, celdas } of datos) {
    columnas.forEach((columna, i) => {
      const celda = celdas[i]
      const coordenada = `${letraDeColumna(i)}${numero}`
      const dice = textoDeCelda(celda)
      let error: ErrorCelda | null = null
      if (!celda || dice === '') {
        if (columna.obligatoria) {
          const origen = tapadas.get(coordenada)
          error = origen
            ? { codigo: 'combinada', arreglo: `Está combinada con ${origen}. Separa las celdas y repite el dato en cada fila.` }
            : errorVacia(columna)
        }
      } else {
        error = revisarCelda(celda, columna)
        const clave = plegar(dice)
        const primera = vistos[i]?.get(clave)
        if (!error && primera) error = { codigo: 'repetido', arreglo: `Ya está en ${primera}. Cada valor de esta columna va una sola vez.` }
        else vistos[i]?.set(clave, coordenada)
      }
      if (!error) return
      total++
      porColumna[i]++
      const grupo = `${i} ${error.codigo}`
      veces.set(grupo, (veces.get(grupo) ?? 0) + 1)
      if (hallazgos.length < MAX_HALLAZGOS) hallazgos.push({ ...error, celda: coordenada, columna: i, dice })
    })
  }
  if (total === 0) return { resultado: 'cumple', filas: datos.length }

  const consejos: Consejo[] = []
  for (const [grupo, cuantas] of veces) {
    const [indice, codigo] = grupo.split(' ') as [string, CodigoHallazgo]
    const texto = CONSEJOS[codigo]?.(letraDeColumna(Number(indice)))
    if (texto && cuantas >= MINIMO_CONSEJO) consejos.push({ columna: Number(indice), cuantas, texto })
  }
  return { resultado: 'celdas', filas: datos.length, total, porColumna, hallazgos, consejos }
}

/** Compara un libro ya abierto con la plantilla. */
export async function revisarLibro(libro: Libro, plantilla: Plantilla): Promise<Revision> {
  const hoja = await buscarHoja(libro, plantilla)
  if (!hoja || hoja.filas.length === 0) {
    return {
      resultado: 'sin-datos',
      titulo: 'El archivo no tiene datos',
      arreglo: 'La hoja está en blanco. Descarga la plantilla, llénala desde la fila 2 y sube ese archivo.',
    }
  }
  const version = Number(libro.nombreDefinido(NOMBRE_VERSION) ?? NaN)
  return revisarTitulos(hoja, plantilla, Number.isInteger(version) ? version : null) ?? revisarFilas(hoja, plantilla)
}

/** Convierte cualquier fallo al abrir o leer en un motivo que se puede mostrar. */
function noAbre(error: unknown): Revision {
  if (error instanceof ErrorLibro) return { resultado: 'no-abre', ...motivoPorCodigo(error.codigo) }
  if (error instanceof DOMException) return { resultado: 'no-abre', ...NO_SE_PUDO_LEER }
  throw error
}

export async function revisarArchivo(archivo: File, plantilla: Plantilla): Promise<Revision> {
  const motivo = motivoPorNombreYPeso(archivo)
  if (motivo) return { resultado: 'no-abre', ...motivo }
  try {
    return await revisarLibro(await abrirLibro(await archivo.arrayBuffer()), plantilla)
  } catch (error) {
    return noAbre(error)
  }
}

export interface Muestra {
  /** Filas con datos en total. */
  total: number
  filas: { numero: number; valores: string[] }[]
}

/** Las primeras filas de una entrega, como texto, para mirarla sin descargarla. */
export async function leerMuestra(contenido: Blob, columnas: number, cuantas: number): Promise<Muestra> {
  const libro = await abrirLibro(await contenido.arrayBuffer())
  const nombre = libro.hojas.find((h) => limpiar(h) === HOJA_DATOS) ?? libro.hojas[0]
  if (nombre === undefined) return { total: 0, filas: [] }
  const datos = (await libro.leerHoja(nombre)).filas.filter((f) => f.numero > 1)
  return {
    total: datos.length,
    filas: datos.slice(0, cuantas).map(({ numero, celdas }) => ({
      numero,
      valores: Array.from({ length: columnas }, (_, i) => textoDeCelda(celdas[i])),
    })),
  }
}
