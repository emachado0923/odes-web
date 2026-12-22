/**
 * Lo mínimo de XML para los archivos de un libro de Excel. Se recorre el texto
 * con indexOf en vez de armar un árbol: una hoja de decenas de miles de filas
 * ocuparía varias veces más memoria con DOMParser, y así también corre en Node.
 */

const ENTIDADES: Readonly<Record<string, string>> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

export function decodificar(texto: string): string {
  if (!texto.includes('&')) return texto
  return texto.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (entera, cuerpo: string) => {
    if (cuerpo[0] !== '#') return ENTIDADES[cuerpo] ?? entera
    const codigo = cuerpo[1] === 'x' || cuerpo[1] === 'X' ? Number.parseInt(cuerpo.slice(2), 16) : Number(cuerpo.slice(1))
    return codigo > 0 && codigo <= 0x10ffff ? String.fromCodePoint(codigo) : ''
  })
}

/** Caracteres que XML 1.0 no admite: Excel no abriría el archivo. */
// oxlint-disable-next-line no-control-regex
const NO_ADMITIDOS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g

export function codificar(texto: string): string {
  return texto
    .replace(NO_ADMITIDOS, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Valor de un atributo dentro del texto de una etiqueta (con o sin prefijo: `r:id` se pide como `id`). */
export function atributo(etiqueta: string, nombre: string): string | null {
  const partes = new RegExp(`(?:^|[\\s:])${nombre}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(etiqueta)
  return partes ? decodificar(partes[1] ?? partes[2] ?? '') : null
}

export interface Elemento {
  /** Texto de los atributos, sin el nombre ni los signos. */
  atributos: string
  /** Lo que hay entre la apertura y el cierre ('' si se cierra sola). */
  contenido: string
}

/** Prefijo del espacio de nombres principal: '' en Excel, 'x:' en los libros de algunos programas. */
export function prefijoDe(xml: string, raiz: string): string {
  return new RegExp(`<([\\w.-]+:)?${raiz}[\\s>/]`).exec(xml)?.[1] ?? ''
}

/** Recorre los elementos con ese nombre (que no se anidan en sí mismos), en orden. */
export function* elementos(xml: string, nombre: string, desde = 0): Generator<Elemento> {
  const abre = `<${nombre}`
  const cierra = `</${nombre}>`
  let i = desde
  for (;;) {
    i = xml.indexOf(abre, i)
    if (i === -1) return
    const siguiente = xml[i + abre.length]
    // <row> y no <rowBreaks>.
    if (siguiente !== ' ' && siguiente !== '>' && siguiente !== '/' && siguiente !== '\n' && siguiente !== '\r' && siguiente !== '\t') {
      i += abre.length
      continue
    }
    const finApertura = xml.indexOf('>', i)
    if (finApertura === -1) return
    if (xml[finApertura - 1] === '/') {
      yield { atributos: xml.slice(i + abre.length, finApertura - 1), contenido: '' }
      i = finApertura + 1
      continue
    }
    const finContenido = xml.indexOf(cierra, finApertura)
    if (finContenido === -1) return
    yield { atributos: xml.slice(i + abre.length, finApertura), contenido: xml.slice(finApertura + 1, finContenido) }
    i = finContenido + cierra.length
  }
}

export function primerElemento(xml: string, nombre: string): Elemento | null {
  return elementos(xml, nombre).next().value ?? null
}
