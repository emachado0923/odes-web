/**
 * ZIP mínimo para abrir y crear libros de Excel (.xlsx es un ZIP con XML) sin
 * dependencias: el navegador y Node descomprimen con DecompressionStream.
 *
 * - Lectura: directorio central (también ZIP64), entradas guardadas o con
 *   deflate, y un tope de bytes por entrada para que un archivo hostil no
 *   agote la memoria al descomprimirse.
 * - Escritura: entradas sin comprimir (método 0), suficiente para la plantilla
 *   y para juntar varios .xlsx, que ya vienen comprimidos.
 *
 * Formato: APPNOTE.TXT de PKWARE.
 */

const FIRMA_LOCAL = 0x04034b50
const FIRMA_CENTRAL = 0x02014b50
const FIRMA_FIN = 0x06054b50
const FIRMA_LOCALIZADOR_ZIP64 = 0x07064b50
const FIRMA_FIN_ZIP64 = 0x06064b50

/** Fin del directorio central (22 bytes) + comentario de hasta 65 535. */
const TAMANO_FIN = 22
const MAX_COLA = TAMANO_FIN + 0xffff
const MAX_ENTRADAS = 5_000
const SIN_VALOR_32 = 0xffffffff

export class ErrorZip extends Error {
  constructor(mensaje: string) {
    super(mensaje)
    this.name = 'ErrorZip'
  }
}

/** La entrada pasa del tope al descomprimirse. */
export class ErrorZipGrande extends ErrorZip {
  constructor(nombre: string) {
    super(`«${nombre}» es demasiado grande al descomprimirse`)
    this.name = 'ErrorZipGrande'
  }
}

interface EntradaZip {
  nombre: string
  metodo: number
  cifrada: boolean
  comprimido: number
  posicion: number
}

function vista(bytes: Uint8Array): DataView {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
}

function entero64(datos: DataView, posicion: number): number {
  const valor = datos.getBigUint64(posicion, true)
  if (valor > BigInt(Number.MAX_SAFE_INTEGER)) throw new ErrorZip('ZIP64 con valores fuera de rango')
  return Number(valor)
}

/** Los nombres de las partes no distinguen mayúsculas (OPC) y algunos programas los guardan con «\». */
function normalizar(nombre: string): string {
  return nombre.replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase()
}

function buscarDirectorio(datos: DataView): { entradas: number; posicion: number } {
  const total = datos.byteLength
  if (total < TAMANO_FIN) throw new ErrorZip('El archivo es demasiado corto')
  const tope = Math.max(0, total - MAX_COLA)
  for (let i = total - TAMANO_FIN; i >= tope; i--) {
    if (datos.getUint32(i, true) !== FIRMA_FIN) continue
    if (i + TAMANO_FIN + datos.getUint16(i + 20, true) !== total) continue
    const entradas = datos.getUint16(i + 10, true)
    const posicion = datos.getUint32(i + 16, true)
    if (entradas !== 0xffff && posicion !== SIN_VALOR_32) return { entradas, posicion }
    // ZIP64: el localizador va justo antes del fin del directorio.
    if (i < 20 || datos.getUint32(i - 20, true) !== FIRMA_LOCALIZADOR_ZIP64) throw new ErrorZip('ZIP64 sin localizador')
    const fin64 = entero64(datos, i - 12)
    if (fin64 + 56 > total || datos.getUint32(fin64, true) !== FIRMA_FIN_ZIP64) throw new ErrorZip('ZIP64 inválido')
    return { entradas: entero64(datos, fin64 + 32), posicion: entero64(datos, fin64 + 48) }
  }
  throw new ErrorZip('No tiene directorio central')
}

/** Tamaño comprimido y posición reales cuando la entrada los guarda en el campo extra de ZIP64. */
function resolverZip64(datos: DataView, inicio: number, largo: number, valores: [number, number, number]): [number, number] {
  let [comprimido, tamano, posicion] = valores
  let i = inicio
  while (i + 4 <= inicio + largo) {
    const id = datos.getUint16(i, true)
    const bytes = datos.getUint16(i + 2, true)
    if (id === 0x0001) {
      let p = i + 4
      if (tamano === SIN_VALOR_32) {
        tamano = entero64(datos, p)
        p += 8
      }
      if (comprimido === SIN_VALOR_32) {
        comprimido = entero64(datos, p)
        p += 8
      }
      if (posicion === SIN_VALOR_32) posicion = entero64(datos, p)
      break
    }
    i += 4 + bytes
  }
  return [comprimido, posicion]
}

function leerEntradas(datos: DataView, bytes: Uint8Array): Map<string, EntradaZip> {
  const fin = buscarDirectorio(datos)
  if (fin.entradas > MAX_ENTRADAS) throw new ErrorZip('Tiene demasiadas partes')
  const decodificador = new TextDecoder()
  const entradas = new Map<string, EntradaZip>()
  let i = fin.posicion
  for (let n = 0; n < fin.entradas; n++) {
    if (i + 46 > datos.byteLength || datos.getUint32(i, true) !== FIRMA_CENTRAL) {
      throw new ErrorZip('El directorio central está dañado')
    }
    const largoNombre = datos.getUint16(i + 28, true)
    const largoExtra = datos.getUint16(i + 30, true)
    const largoComentario = datos.getUint16(i + 32, true)
    const finNombre = i + 46 + largoNombre
    if (finNombre + largoExtra > datos.byteLength) throw new ErrorZip('El directorio central está cortado')
    const nombre = decodificador.decode(bytes.subarray(i + 46, finNombre))
    const [comprimido, posicion] = resolverZip64(datos, finNombre, largoExtra, [
      datos.getUint32(i + 20, true),
      datos.getUint32(i + 24, true),
      datos.getUint32(i + 42, true),
    ])
    entradas.set(normalizar(nombre), {
      nombre,
      metodo: datos.getUint16(i + 10, true),
      cifrada: (datos.getUint16(i + 8, true) & 1) === 1,
      comprimido,
      posicion,
    })
    i = finNombre + largoExtra + largoComentario
  }
  return entradas
}

async function descomprimir(origen: Uint8Array<ArrayBuffer>, nombre: string, maxBytes: number): Promise<Uint8Array> {
  const { readable, writable } = new DecompressionStream('deflate-raw')
  const escritor = writable.getWriter()
  // Si los datos están dañados el error también llega por el lector, que es quien lo trata.
  const ignorar = () => {}
  escritor.write(origen).catch(ignorar)
  escritor.close().catch(ignorar)
  const lector = readable.getReader()
  const partes: Uint8Array[] = []
  let total = 0
  try {
    for (;;) {
      const { done, value } = await lector.read()
      if (done) break
      total += value.byteLength
      if (total > maxBytes) {
        lector.cancel().catch(ignorar)
        throw new ErrorZipGrande(nombre)
      }
      partes.push(value)
    }
  } catch (error) {
    if (error instanceof ErrorZip) throw error
    throw new ErrorZip(`«${nombre}» está dañado`)
  }
  const salida = new Uint8Array(total)
  let i = 0
  for (const parte of partes) {
    salida.set(parte, i)
    i += parte.byteLength
  }
  return salida
}

export interface Zip {
  tiene: (nombre: string) => boolean
  /** Texto UTF-8 de una entrada; null si no existe. */
  leerTexto: (nombre: string, maxBytes: number) => Promise<string | null>
}

export function abrirZip(contenido: ArrayBuffer): Zip {
  const bytes = new Uint8Array(contenido)
  const datos = vista(bytes)
  if (bytes.byteLength < 4 || datos.getUint32(0, true) !== FIRMA_LOCAL) throw new ErrorZip('No es un ZIP')
  const entradas = leerEntradas(datos, bytes)
  return {
    tiene: (nombre) => entradas.has(normalizar(nombre)),
    async leerTexto(nombre, maxBytes) {
      const entrada = entradas.get(normalizar(nombre))
      if (!entrada) return null
      const { posicion, comprimido, metodo, cifrada } = entrada
      if (cifrada) throw new ErrorZip(`«${nombre}» está cifrada`)
      if (posicion + 30 > bytes.byteLength || datos.getUint32(posicion, true) !== FIRMA_LOCAL) {
        throw new ErrorZip(`«${nombre}» está dañada`)
      }
      const inicio = posicion + 30 + datos.getUint16(posicion + 26, true) + datos.getUint16(posicion + 28, true)
      if (inicio + comprimido > bytes.byteLength) throw new ErrorZip(`«${nombre}» está cortada`)
      const crudo = bytes.subarray(inicio, inicio + comprimido)
      if (metodo === 0) {
        if (crudo.byteLength > maxBytes) throw new ErrorZipGrande(nombre)
        return new TextDecoder().decode(crudo)
      }
      if (metodo !== 8) throw new ErrorZip(`«${nombre}» usa una compresión que no se puede leer`)
      return new TextDecoder().decode(await descomprimir(crudo, nombre, maxBytes))
    },
  }
}

const TABLA_CRC = /* @__PURE__ */ (() => {
  const tabla = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    tabla[n] = c >>> 0
  }
  return tabla
})()

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) crc = TABLA_CRC[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

/** 1 de enero de 1980, la fecha mínima de un ZIP y la que Excel les pone a las partes de un libro. */
const FECHA_MINIMA = 0x0021

/** Fecha y hora como las guarda un ZIP: hora local, con los segundos de dos en dos. */
function fechaDos(fecha: Date | null): { dia: number; hora: number } {
  if (!fecha || fecha.getFullYear() < 1980) return { dia: FECHA_MINIMA, hora: 0 }
  return {
    dia: ((fecha.getFullYear() - 1980) << 9) | ((fecha.getMonth() + 1) << 5) | fecha.getDate(),
    hora: (fecha.getHours() << 11) | (fecha.getMinutes() << 5) | (fecha.getSeconds() >> 1),
  }
}

/** Bit 11: los nombres van en UTF-8 (con tildes). */
const NOMBRES_UTF8 = 0x0800

/** Crea un ZIP con las entradas sin comprimir, en el orden dado. */
export function crearZip(
  archivos: ReadonlyArray<readonly [nombre: string, contenido: string | Uint8Array]>,
  fecha: Date | null = null,
): Uint8Array<ArrayBuffer> {
  const { dia, hora } = fechaDos(fecha)
  const codificador = new TextEncoder()
  const partes = archivos.map(([nombre, contenido]) => {
    const datos = typeof contenido === 'string' ? codificador.encode(contenido) : contenido
    return { nombre: codificador.encode(nombre), datos, crc: crc32(datos) }
  })
  const total = partes.reduce((n, p) => n + 30 + 46 + 2 * p.nombre.length + p.datos.length, TAMANO_FIN)
  const salida = new Uint8Array(total)
  const v = vista(salida)
  const posiciones: number[] = []
  let i = 0
  for (const { nombre, datos, crc } of partes) {
    posiciones.push(i)
    v.setUint32(i, FIRMA_LOCAL, true)
    v.setUint16(i + 4, 20, true)
    v.setUint16(i + 6, NOMBRES_UTF8, true)
    v.setUint16(i + 10, hora, true)
    v.setUint16(i + 12, dia, true)
    v.setUint32(i + 14, crc, true)
    v.setUint32(i + 18, datos.length, true)
    v.setUint32(i + 22, datos.length, true)
    v.setUint16(i + 26, nombre.length, true)
    salida.set(nombre, i + 30)
    salida.set(datos, i + 30 + nombre.length)
    i += 30 + nombre.length + datos.length
  }
  const inicioDirectorio = i
  partes.forEach(({ nombre, datos, crc }, n) => {
    v.setUint32(i, FIRMA_CENTRAL, true)
    v.setUint16(i + 4, 20, true)
    v.setUint16(i + 6, 20, true)
    v.setUint16(i + 8, NOMBRES_UTF8, true)
    v.setUint16(i + 12, hora, true)
    v.setUint16(i + 14, dia, true)
    v.setUint32(i + 16, crc, true)
    v.setUint32(i + 20, datos.length, true)
    v.setUint32(i + 24, datos.length, true)
    v.setUint16(i + 28, nombre.length, true)
    v.setUint32(i + 42, posiciones[n], true)
    salida.set(nombre, i + 46)
    i += 46 + nombre.length
  })
  v.setUint32(i, FIRMA_FIN, true)
  v.setUint16(i + 8, partes.length, true)
  v.setUint16(i + 10, partes.length, true)
  v.setUint32(i + 12, i - inicioDirectorio, true)
  v.setUint32(i + 16, inicioDirectorio, true)
  return salida
}
