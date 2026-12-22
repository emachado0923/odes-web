/**
 * El archivo de Excel que se descarga, armado desde la definición de la
 * plantilla: la hoja «Datos» solo con los títulos, con el formato de cada
 * columna y las reglas de validación de Excel (avisan al escribir, no al
 * pegar), y la hoja «Cómo llenarla» con qué va en cada columna.
 */
import { crearLibro, type CeldaNueva, type EstiloCelda, type HojaNueva, type ReglaExcel } from '../excel/crearLibro'
import { letraDeColumna } from '../excel/fechas'
import { ejemploDe, HOJA_DATOS, limpiar, reglaDe, type Columna, type FormatoFecha, type Plantilla } from './plantilla'

/** Nombre oculto del libro con la versión de la plantilla: así se reconoce una descargada hace tiempo. */
export const NOMBRE_VERSION = 'PLANTILLA_VERSION'

export const HOJA_AYUDA = 'Cómo llenarla'
const HOJA_LISTAS = 'Listas'

const ESTILO_FECHA: Readonly<Record<FormatoFecha, EstiloCelda>> = {
  'DD/MM/AAAA': 'fecha-dma',
  'DD-MM-AAAA': 'fecha-dma-guion',
  'AAAA-MM-DD': 'fecha-amd',
}

export function estiloDe(columna: Columna): EstiloCelda {
  if (columna.tipo === 'numero') return columna.soloEnteros ? 'entero' : 'decimal'
  return columna.tipo === 'fecha' ? ESTILO_FECHA[columna.formato] : 'texto'
}

const SIN_LIMITE = 1_000_000_000_000

function reglaExcel(columna: Columna, indice: number, letraLista: string): ReglaExcel | null {
  const comun = { columna: indice, titulo: columna.nombre, mensaje: `${reglaDe(columna)}.` }
  switch (columna.tipo) {
    case 'texto':
      return null
    case 'numero':
      return {
        ...comun,
        tipo: columna.soloEnteros ? 'whole' : 'decimal',
        operador: 'between',
        formula1: String(columna.minimo ?? -SIN_LIMITE),
        formula2: String(columna.maximo ?? SIN_LIMITE),
      }
    case 'fecha':
      // 1 = 1 de enero de 1900: deja escribir cualquier fecha y nada que no lo sea.
      return { ...comun, tipo: 'date', operador: 'greaterThanOrEqual', formula1: '1' }
    case 'lista':
      return {
        ...comun,
        tipo: 'list',
        formula1: `${HOJA_LISTAS}!$${letraLista}$1:$${letraLista}$${columna.opciones.length}`,
        mensaje: 'Elige una de las opciones de la lista.',
      }
  }
}

function hojaDeDatos(columnas: readonly Columna[], filas: HojaNueva['filas']): HojaNueva {
  let listas = 0
  const reglas = columnas
    .map((c, i) => reglaExcel(c, i, c.tipo === 'lista' ? letraDeColumna(listas++) : ''))
    .filter((r) => r !== null)
  return {
    nombre: HOJA_DATOS,
    columnas: columnas.map((c) => ({ ancho: Math.min(44, Math.max(16, c.nombre.length + 6)), estilo: estiloDe(c) })),
    altoPrimera: 30,
    fijarPrimera: true,
    filas: [
      columnas.map((c): CeldaNueva => ({ valor: c.nombre, estilo: c.obligatoria ? 'encabezado' : 'encabezado-opcional' })),
      ...filas,
    ],
    reglas,
  }
}

function hojaDeAyuda(plantilla: Plantilla): HojaNueva {
  const encabezados = ['Columna', 'Título', 'Qué va', 'Obligatoria', 'Ejemplo']
  return {
    nombre: HOJA_AYUDA,
    columnas: [{ ancho: 10 }, { ancho: 30 }, { ancho: 56 }, { ancho: 13 }, { ancho: 20 }].map((c) => ({ ...c, estilo: 'parrafo' })),
    altoPrimera: 28,
    filas: [
      [{ valor: 'Cómo llenar la plantilla', estilo: 'titulo' }],
      [{ valor: `Escribe tus datos en la hoja «${HOJA_DATOS}», una fila por registro, desde la fila 2.`, estilo: 'normal' }],
      [{ valor: 'No cambies los títulos, su orden ni el número de columnas: el archivo se compara con esta plantilla.', estilo: 'normal' }],
      [],
      encabezados.map((valor): CeldaNueva => ({ valor, estilo: 'encabezado' })),
      ...plantilla.columnas.map((c, i) => [
        letraDeColumna(i),
        c.nombre,
        reglaDe(c),
        c.obligatoria ? 'Sí' : 'No',
        ejemploDe(c) ?? '',
      ]),
    ],
  }
}

/** Arma el libro de la plantilla; con `filas`, uno ya lleno (las entregas de ejemplo). */
export function crearPlantilla(plantilla: Plantilla, filas: HojaNueva['filas'] = []): Uint8Array<ArrayBuffer> {
  const { columnas } = plantilla
  const listas = columnas.filter((c) => c.tipo === 'lista')
  const hojas = [hojaDeDatos(columnas, filas), hojaDeAyuda(plantilla)]
  if (listas.length > 0) {
    const largo = Math.max(...listas.map((c) => c.opciones.length))
    hojas.push({
      nombre: HOJA_LISTAS,
      oculta: true,
      columnas: listas.map(() => ({ ancho: 30, estilo: 'texto' })),
      filas: Array.from({ length: largo }, (_, i) => listas.map((c) => c.opciones[i] ?? null)),
    })
  }
  return crearLibro(hojas, { [NOMBRE_VERSION]: plantilla.version })
}

/** «plantilla-v2.xlsx»; con periodo, «plantilla-2026-2-v2.xlsx». */
export function nombreDePlantilla(plantilla: Plantilla, periodo?: string): string {
  const parte = periodo ? limpiar(periodo).replace(/[^\p{L}\p{N}-]+/gu, '-') : ''
  return `plantilla${parte ? `-${parte}` : ''}-v${plantilla.version}.xlsx`
}
