/**
 * Lee un libro de Excel (.xlsx) dentro del navegador, sin subirlo y sin
 * dependencias. Devuelve la hoja pedida como filas con celdas de tipo conocido
 * (texto, número, fecha, lógico, error o fórmula sin resultado), que es lo que
 * necesita la revisión (plantilla/revisar.ts).
 *
 * Todo lo que impide abrirlo lanza ErrorLibro con un `codigo`: quien muestra el
 * mensaje sabe así decir qué hacer (guardarlo como .xlsx, quitarle la
 * contraseña...).
 */
import { claseDeCodigo, claseDeFormatoPropio, fechaDeSerie, leerReferencia, type ClaseFormato, type FechaSimple } from './fechas'
import { atributo, decodificar, elementos, prefijoDe, primerElemento } from './xml'
import { abrirZip, ErrorZip, ErrorZipGrande, type Zip } from './zip'

export type Celda =
  | { tipo: 'texto'; texto: string }
  /** Con formato de porcentaje, Excel muestra 0,15 como 15%. */
  | { tipo: 'numero'; numero: number; porcentaje?: true }
  | { tipo: 'fecha'; fecha: FechaSimple }
  | { tipo: 'hora' }
  | { tipo: 'logico'; valor: boolean }
  /** #N/D, #¡DIV/0!... tal como viene en el archivo (en inglés: #N/A, #DIV/0!). */
  | { tipo: 'error'; codigo: string }
  /** Fórmula que ningún programa ha calculado todavía. */
  | { tipo: 'sin-calcular' }

export interface FilaHoja {
  /** Número de fila que se ve en Excel (desde 1). */
  numero: number
  /** Por índice de columna (desde 0); undefined si la celda está vacía. */
  celdas: (Celda | undefined)[]
}

export interface Hoja {
  nombre: string
  /** Solo las filas que tienen al menos una celda con contenido, en orden. */
  filas: FilaHoja[]
  /** Rangos combinados, como «B5:B9». */
  combinadas: string[]
}

export interface Libro {
  /** Nombres de las hojas visibles, en orden. */
  hojas: string[]
  /** Valor de un nombre definido del libro (la plantilla guarda ahí su versión); null si no está. */
  nombreDefinido: (nombre: string) => string | null
  leerHoja: (nombre: string) => Promise<Hoja>
}

export type CodigoErrorLibro =
  | 'vacio'
  | 'excel-antiguo'
  | 'con-contrasena'
  | 'binario'
  | 'opendocument'
  | 'no-es-excel'
  | 'danado'
  | 'demasiado-grande'

export class ErrorLibro extends Error {
  readonly codigo: CodigoErrorLibro
  constructor(codigo: CodigoErrorLibro, mensaje: string = codigo) {
    super(mensaje)
    this.name = 'ErrorLibro'
    this.codigo = codigo
  }
}

/** Tope de cada parte del libro ya descomprimida: una hoja de 100 000 filas y 20 columnas ronda los 100 MB. */
const MAX_BYTES_PARTE = 160 * 1024 * 1024
export const MAX_FILAS = 100_000
/** Columnas que se leen (hasta la IV): de ahí en adelante no hay plantilla razonable. */
const MAX_COLUMNAS = 256

function empiezaCon(bytes: Uint8Array, firma: readonly number[]): boolean {
  return firma.every((b, i) => bytes[i] === b)
}

/** Los .xls de Excel 97-2003 y los .xlsx con contraseña comparten este contenedor. */
const FIRMA_OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
const FIRMA_ZIP = [0x50, 0x4b]

function contieneUtf16(bytes: Uint8Array, texto: string): boolean {
  const largo = texto.length * 2
  const tope = Math.min(bytes.length, 4 * 1024 * 1024) - largo
  buscar: for (let i = 0; i <= tope; i++) {
    for (let k = 0; k < texto.length; k++) {
      if (bytes[i + 2 * k] !== texto.charCodeAt(k) || bytes[i + 2 * k + 1] !== 0) continue buscar
    }
    return true
  }
  return false
}

function comprobarFirma(contenido: ArrayBuffer) {
  const bytes = new Uint8Array(contenido)
  if (bytes.length === 0) throw new ErrorLibro('vacio')
  if (empiezaCon(bytes, FIRMA_OLE)) {
    throw new ErrorLibro(contieneUtf16(bytes, 'EncryptedPackage') ? 'con-contrasena' : 'excel-antiguo')
  }
  if (!empiezaCon(bytes, FIRMA_ZIP)) throw new ErrorLibro('no-es-excel')
}

/** Resuelve el destino de una relación contra la carpeta de la parte que la declara. */
function resolver(carpeta: string, destino: string): string {
  const partes = destino.startsWith('/') ? [] : carpeta.split('/').filter(Boolean)
  for (const parte of destino.split('/')) {
    if (parte === '..') partes.pop()
    else if (parte && parte !== '.') partes.push(parte)
  }
  return partes.join('/')
}

interface Relacion {
  id: string
  tipo: string
  destino: string
}

function leerRelaciones(xml: string | null, carpeta: string): Relacion[] {
  if (!xml) return []
  const prefijo = prefijoDe(xml, 'Relationships')
  return [...elementos(xml, `${prefijo}Relationship`)].map(({ atributos }) => ({
    id: atributo(atributos, 'Id') ?? '',
    // Solo la última parte: la versión estricta de ISO usa otra dirección base.
    tipo: (atributo(atributos, 'Type') ?? '').split('/').pop() ?? '',
    destino: resolver(carpeta, atributo(atributos, 'Target') ?? ''),
  }))
}

function carpetaDe(parte: string): string {
  return parte.includes('/') ? parte.slice(0, parte.lastIndexOf('/')) : ''
}

function relacionesDe(parte: string): string {
  const carpeta = carpetaDe(parte)
  const nombre = parte.slice(carpeta ? carpeta.length + 1 : 0)
  return `${carpeta ? `${carpeta}/` : ''}_rels/${nombre}.rels`
}

/** Texto de una cadena: la de un solo tramo o la de varios con formato (sin la guía fonética). */
function textoDe(xml: string, prefijo: string): string {
  const sinFonetica = xml.includes('rPh') ? xml.replace(new RegExp(`<${prefijo}rPh[\\s>][\\s\\S]*?</${prefijo}rPh>`, 'g'), '') : xml
  let texto = ''
  for (const { contenido } of elementos(sinFonetica, `${prefijo}t`)) texto += contenido
  // Excel guarda algunos caracteres de control como _x000D_.
  return decodificar(texto).replace(/_x([\da-f]{4})_/gi, (_todo, hex: string) => {
    const codigo = Number.parseInt(hex, 16)
    return codigo < 32 && codigo !== 9 && codigo !== 10 ? '' : String.fromCharCode(codigo)
  })
}

function leerClases(xml: string | null): ClaseFormato[] {
  if (!xml) return []
  const p = prefijoDe(xml, 'styleSheet')
  const propios = new Map<number, ClaseFormato>()
  const formatos = primerElemento(xml, `${p}numFmts`)
  for (const { atributos } of elementos(formatos?.contenido ?? '', `${p}numFmt`)) {
    propios.set(Number(atributo(atributos, 'numFmtId')), claseDeCodigo(atributo(atributos, 'formatCode') ?? ''))
  }
  const celdas = primerElemento(xml, `${p}cellXfs`)
  return [...elementos(celdas?.contenido ?? '', `${p}xf`)].map(({ atributos }) => {
    const id = Number(atributo(atributos, 'numFmtId') ?? 0)
    return propios.get(id) ?? claseDeFormatoPropio(id)
  })
}

interface Contexto {
  cadenas: string[]
  clases: ClaseFormato[]
  desde1904: boolean
}

/** «2026-11-05T00:00:00» de las celdas t="d" (libros en modo estricto). */
function fechaIso(texto: string): FechaSimple | null {
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto)
  return partes ? { anio: Number(partes[1]), mes: Number(partes[2]), dia: Number(partes[3]) } : null
}

function leerCelda(atributos: string, contenido: string, p: string, contexto: Contexto): Celda | undefined {
  if (!contenido) return undefined
  const tipo = atributo(atributos, 't') ?? 'n'
  if (tipo === 'inlineStr') {
    const texto = textoDe(primerElemento(contenido, `${p}is`)?.contenido ?? '', p)
    return texto.trim() ? { tipo: 'texto', texto } : undefined
  }
  const valor = primerElemento(contenido, `${p}v`)?.contenido
  if (valor === undefined || valor === '') {
    return contenido.includes(`<${p}f`) && tipo !== 'str' ? { tipo: 'sin-calcular' } : undefined
  }
  if (tipo === 's' || tipo === 'str') {
    const texto = tipo === 's' ? (contexto.cadenas[Number(valor)] ?? '') : decodificar(valor)
    return texto.trim() ? { tipo: 'texto', texto } : undefined
  }
  if (tipo === 'b') return { tipo: 'logico', valor: valor.trim() === '1' || valor.trim() === 'true' }
  if (tipo === 'e') return { tipo: 'error', codigo: decodificar(valor) }
  if (tipo === 'd') {
    const fecha = fechaIso(valor)
    return fecha ? { tipo: 'fecha', fecha } : { tipo: 'texto', texto: decodificar(valor) }
  }
  const numero = Number(valor)
  if (!Number.isFinite(numero)) return { tipo: 'texto', texto: decodificar(valor) }
  const clase = contexto.clases[Number(atributo(atributos, 's') ?? 0)] ?? 'numero'
  if (clase === 'fecha') {
    const fecha = fechaDeSerie(numero, contexto.desde1904)
    if (fecha) return { tipo: 'fecha', fecha }
  }
  if (clase === 'hora') return { tipo: 'hora' }
  return clase === 'porcentaje' ? { tipo: 'numero', numero, porcentaje: true } : { tipo: 'numero', numero }
}

/** Deja respirar al navegador en hojas grandes, para que la página no se congele. */
const ceder = () => new Promise<void>((listo) => setTimeout(listo, 0))

async function leerFilas(xml: string, p: string, contexto: Contexto): Promise<FilaHoja[]> {
  const filas: FilaHoja[] = []
  const inicio = xml.indexOf(`<${p}sheetData`)
  if (inicio === -1) return filas
  let numeroAnterior = 0
  let vistas = 0
  for (const { atributos, contenido } of elementos(xml, `${p}row`, inicio)) {
    const numero = Number(atributo(atributos, 'r')) || numeroAnterior + 1
    numeroAnterior = numero
    const celdas: (Celda | undefined)[] = []
    let columnaAnterior = -1
    let conContenido = false
    for (const celda of elementos(contenido, `${p}c`)) {
      const columna = leerReferencia(atributo(celda.atributos, 'r') ?? '')?.columna ?? columnaAnterior + 1
      columnaAnterior = columna
      if (columna >= MAX_COLUMNAS) continue
      const leida = leerCelda(celda.atributos, celda.contenido, p, contexto)
      if (!leida) continue
      celdas[columna] = leida
      conContenido = true
    }
    if (conContenido) {
      filas.push({ numero, celdas })
      if (filas.length > MAX_FILAS) throw new ErrorLibro('demasiado-grande')
    }
    if (++vistas % 4000 === 0) await ceder()
  }
  return filas
}

async function abrir(zip: Zip): Promise<Libro> {
  const leer = (parte: string) => zip.leerTexto(parte, MAX_BYTES_PARTE)
  const raiz = leerRelaciones(await leer('_rels/.rels'), '')
  const parteLibro = raiz.find((r) => r.tipo === 'officeDocument')?.destino ?? 'xl/workbook.xml'
  if (parteLibro.toLowerCase().endsWith('.bin')) throw new ErrorLibro('binario')
  const xmlLibro = await leer(parteLibro)
  if (xmlLibro === null) {
    // Un OpenDocument (.ods) también es un ZIP: se reconoce por su parte «mimetype».
    throw new ErrorLibro(zip.tiene('mimetype') && zip.tiene('content.xml') ? 'opendocument' : 'no-es-excel')
  }
  const p = prefijoDe(xmlLibro, 'workbook')
  const relaciones = leerRelaciones(await leer(relacionesDe(parteLibro)), carpetaDe(parteLibro))
  const porId = new Map(relaciones.map((r) => [r.id, r]))
  const hojas = [...elementos(xmlLibro, `${p}sheet`)].map(({ atributos }) => ({
    nombre: atributo(atributos, 'name') ?? '',
    visible: (atributo(atributos, 'state') ?? 'visible') === 'visible',
    // r:id; sheetId termina igual, por eso el espacio de nombres va explícito.
    parte: porId.get(/[\s:][\w.-]+:id\s*=\s*["']([^"']+)["']/.exec(` ${atributos}`)?.[1] ?? '')?.destino ?? '',
  }))
  const nombres = new Map<string, string>()
  for (const { atributos, contenido } of elementos(xmlLibro, `${p}definedName`)) {
    nombres.set((atributo(atributos, 'name') ?? '').toLowerCase(), decodificar(contenido))
  }
  const marca1904 = atributo(primerElemento(xmlLibro, `${p}workbookPr`)?.atributos ?? '', 'date1904')
  let contexto: Contexto | null = null

  async function leerContexto(): Promise<Contexto> {
    const parteDe = (tipo: string) => relaciones.find((r) => r.tipo === tipo)?.destino
    const parteCadenas = parteDe('sharedStrings')
    const parteEstilos = parteDe('styles')
    const xmlCadenas = parteCadenas ? await leer(parteCadenas) : null
    const pc = xmlCadenas ? prefijoDe(xmlCadenas, 'sst') : ''
    return {
      cadenas: xmlCadenas ? Array.from(elementos(xmlCadenas, `${pc}si`), ({ contenido }) => textoDe(contenido, pc)) : [],
      clases: leerClases(parteEstilos ? await leer(parteEstilos) : null),
      desde1904: marca1904 === '1' || marca1904 === 'true',
    }
  }

  return {
    hojas: hojas.filter((h) => h.visible).map((h) => h.nombre),
    nombreDefinido: (nombre) => nombres.get(nombre.toLowerCase()) ?? null,
    async leerHoja(nombre) {
      const hoja = hojas.find((h) => h.nombre === nombre)
      const xml = hoja?.parte ? await leer(hoja.parte) : null
      if (xml === null) throw new ErrorLibro('danado', `Falta la hoja «${nombre}»`)
      contexto ??= await leerContexto()
      const ph = prefijoDe(xml, 'worksheet')
      const combinadas = primerElemento(xml, `${ph}mergeCells`)
      return {
        nombre,
        filas: await leerFilas(xml, ph, contexto),
        combinadas: [...elementos(combinadas?.contenido ?? '', `${ph}mergeCell`)].map((c) => atributo(c.atributos, 'ref') ?? ''),
      }
    },
  }
}

/** Traduce los fallos del ZIP a los del libro. */
async function conErroresDeLibro<T>(tarea: () => Promise<T>): Promise<T> {
  try {
    return await tarea()
  } catch (error) {
    if (error instanceof ErrorZipGrande) throw new ErrorLibro('demasiado-grande', error.message)
    if (error instanceof ErrorZip) throw new ErrorLibro('danado', error.message)
    throw error
  }
}

export async function abrirLibro(contenido: ArrayBuffer): Promise<Libro> {
  comprobarFirma(contenido)
  const libro = await conErroresDeLibro(() => abrir(abrirZip(contenido)))
  return { ...libro, leerHoja: (nombre) => conErroresDeLibro(() => libro.leerHoja(nombre)) }
}
