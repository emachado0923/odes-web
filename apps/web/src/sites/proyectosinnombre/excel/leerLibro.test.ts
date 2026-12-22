import { describe, expect, it } from 'vitest'
import { crearLibro } from './crearLibro'
import { claseDeCodigo, fechaDeSerie, leerReferencia, letraDeColumna, serieDeFecha } from './fechas'
import { abrirLibro, ErrorLibro, type CodigoErrorLibro } from './leerLibro'
import { abrirZip, crearZip } from './zip'

const PRINCIPAL = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const RELACION = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'

/** Libro mínimo con las partes dadas: como los que escribe Excel, con cadenas compartidas y estilos. */
function libroCon(partes: { hoja: string; cadenas?: string; formatos?: string; libro?: string }): ArrayBuffer {
  return crearZip([
    ['_rels/.rels', `<Relationships><Relationship Id="rId1" Type="${RELACION}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    [
      'xl/workbook.xml',
      partes.libro ??
        `<workbook xmlns="${PRINCIPAL}" xmlns:r="${RELACION}"><sheets><sheet name="Datos" sheetId="7" r:id="rId3"/></sheets></workbook>`,
    ],
    [
      'xl/_rels/workbook.xml.rels',
      `<Relationships><Relationship Id="rId3" Type="${RELACION}/worksheet" Target="/xl/worksheets/hoja.xml"/>` +
        `<Relationship Id="rId4" Type="${RELACION}/sharedStrings" Target="sharedStrings.xml"/>` +
        `<Relationship Id="rId5" Type="${RELACION}/styles" Target="styles.xml"/></Relationships>`,
    ],
    ['xl/worksheets/hoja.xml', partes.hoja],
    ['xl/sharedStrings.xml', `<sst xmlns="${PRINCIPAL}">${partes.cadenas ?? ''}</sst>`],
    ['xl/styles.xml', partes.formatos ?? '<styleSheet><cellXfs><xf numFmtId="0"/><xf numFmtId="14"/></cellXfs></styleSheet>'],
  ]).buffer
}

const hojaCon = (filas: string) => `<worksheet xmlns="${PRINCIPAL}"><sheetData>${filas}</sheetData></worksheet>`

async function primeraFila(contenido: ArrayBuffer) {
  const libro = await abrirLibro(contenido)
  return (await libro.leerHoja(libro.hojas[0])).filas[0]?.celdas
}

describe('abrirLibro', () => {
  it('lee textos compartidos (también con formato y guía fonética), en línea y de fórmula', async () => {
    const celdas = await primeraFila(
      libroCon({
        cadenas:
          '<si><t>Código &amp; más</t></si><si><r><rPr><b/></rPr><t>Dos </t></r><r><t xml:space="preserve">partes</t></r><rPh sb="0" eb="1"><t>no</t></rPh></si>',
        hoja: hojaCon(
          '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="D1" t="inlineStr"><is><t>L&#237;nea</t></is></c>' +
            '<c r="E1" t="str"><f>A1</f><v>fórmula</v></c></row>',
        ),
      }),
    )
    expect(celdas?.[0]).toEqual({ tipo: 'texto', texto: 'Código & más' })
    expect(celdas?.[1]).toEqual({ tipo: 'texto', texto: 'Dos partes' })
    expect(celdas?.[2]).toBeUndefined()
    expect(celdas?.[3]).toEqual({ tipo: 'texto', texto: 'Línea' })
    expect(celdas?.[4]).toEqual({ tipo: 'texto', texto: 'fórmula' })
  })

  it('distingue número, porcentaje, fecha, hora, lógico, error y fórmula sin calcular', async () => {
    const celdas = await primeraFila(
      libroCon({
        formatos:
          '<styleSheet><numFmts><numFmt numFmtId="170" formatCode="[$-es-CO]d &quot;de&quot; mmmm"/></numFmts>' +
          '<cellXfs><xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="170"/><xf numFmtId="20"/><xf numFmtId="9"/></cellXfs></styleSheet>',
        hoja: hojaCon(
          '<row r="1"><c r="A1"><v>12.5</v></c><c r="B1" s="1"><v>46331</v></c><c r="C1" s="2"><v>46331.75</v></c><c r="D1" s="3"><v>0.5</v></c>' +
            '<c r="E1" t="b"><v>1</v></c><c r="F1" t="e"><v>#N/A</v></c><c r="G1"><f>1+1</f></c><c r="H1" t="d"><v>2026-11-05T00:00:00</v></c>' +
            '<c r="I1" s="4"><v>0.15</v></c></row>',
        ),
      }),
    )
    const fecha = { tipo: 'fecha', fecha: { anio: 2026, mes: 11, dia: 5 } }
    expect(celdas).toEqual([
      { tipo: 'numero', numero: 12.5 },
      fecha,
      fecha,
      { tipo: 'hora' },
      { tipo: 'logico', valor: true },
      { tipo: 'error', codigo: '#N/A' },
      { tipo: 'sin-calcular' },
      fecha,
      { tipo: 'numero', numero: 0.15, porcentaje: true },
    ])
  })

  it('lee libros con prefijo en las etiquetas y fechas desde 1904', async () => {
    const celdas = await primeraFila(
      libroCon({
        libro:
          `<x:workbook xmlns:x="${PRINCIPAL}" xmlns:r="${RELACION}"><x:workbookPr date1904="1"/>` +
          '<x:sheets><x:sheet name="Hoja" sheetId="1" r:id="rId3"/></x:sheets></x:workbook>',
        hoja: '<x:worksheet><x:sheetData><x:row><x:c><x:v>3</x:v></x:c><x:c s="1"><x:v>44869</x:v></x:c></x:row></x:sheetData></x:worksheet>',
      }),
    )
    expect(celdas).toEqual([
      { tipo: 'numero', numero: 3 },
      { tipo: 'fecha', fecha: { anio: 2026, mes: 11, dia: 5 } },
    ])
  })

  it('omite las filas y las hojas que no se ven o están en blanco', async () => {
    const libro = await abrirLibro(
      crearLibro([
        { nombre: 'Datos', columnas: [{ ancho: 10 }], filas: [['Título'], [' '], [null], ['Dato']] },
        { nombre: 'Listas', columnas: [], filas: [['a']], oculta: true },
      ]).buffer,
    )
    expect(libro.hojas).toEqual(['Datos'])
    expect((await libro.leerHoja('Datos')).filas.map((f) => f.numero)).toEqual([1, 4])
  })

  it.each<[string, Uint8Array<ArrayBuffer>, CodigoErrorLibro]>([
    ['un archivo de 0 bytes', new Uint8Array(), 'vacio'],
    ['un CSV', new TextEncoder().encode('codigo;programa\n1;dos'), 'no-es-excel'],
    ['un .xls', new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0, 0, 0]), 'excel-antiguo'],
    [
      'un .xlsx con contraseña',
      new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, ...[...'EncryptedPackage'].flatMap((l) => [l.charCodeAt(0), 0])]),
      'con-contrasena',
    ],
    ['un .xlsb', crearZip([['_rels/.rels', `<Relationships><Relationship Type="${RELACION}/officeDocument" Target="xl/workbook.bin"/></Relationships>`]]), 'binario'],
    ['un .ods', crearZip([['mimetype', 'application/vnd.oasis.opendocument.spreadsheet'], ['content.xml', '<a/>']]), 'opendocument'],
    ['un Word', crearZip([['word/document.xml', '<w:document/>']]), 'no-es-excel'],
    ['un ZIP cortado', crearZip([['xl/workbook.xml', '<workbook/>']]).slice(0, 60), 'danado'],
  ])('reconoce %s', async (_nombre, bytes, codigo) => {
    const error = await abrirLibro(bytes.buffer).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ErrorLibro)
    expect((error as ErrorLibro).codigo).toBe(codigo)
  })
})

describe('abrirZip', () => {
  /** La misma entrada, comprimida con deflate como hace Excel. */
  async function comprimido(nombre: string, texto: string): Promise<ArrayBuffer> {
    const flujo = new CompressionStream('deflate-raw')
    const escritor = flujo.writable.getWriter()
    void escritor.write(new TextEncoder().encode(texto))
    void escritor.close()
    const partes: number[] = []
    const lector = flujo.readable.getReader()
    for (let p = await lector.read(); !p.done; p = await lector.read()) partes.push(...p.value)
    // Se arma sin comprimir con esos bytes y se corrige el método en las dos cabeceras.
    const zip = crearZip([[nombre, new Uint8Array(partes)]])
    const datos = new DataView(zip.buffer)
    datos.setUint16(8, 8, true)
    datos.setUint16(30 + nombre.length + partes.length + 10, 8, true)
    return zip.buffer
  }

  it('descomprime y compara los nombres sin mayúsculas', async () => {
    const texto = 'ñandú '.repeat(5000)
    const zip = abrirZip(await comprimido('xl/Hoja.xml', texto))
    expect(zip.tiene('xl/hoja.xml')).toBe(true)
    expect(await zip.leerTexto('XL/HOJA.XML', 1_000_000)).toBe(texto)
    expect(await zip.leerTexto('otra.xml', 10)).toBeNull()
  })

  it('se detiene si la entrada crece más de lo permitido', async () => {
    const zip = abrirZip(await comprimido('bomba.xml', '0'.repeat(3_000_000)))
    await expect(zip.leerTexto('bomba.xml', 1_000_000)).rejects.toThrow('demasiado grande')
  })

  it('guarda archivos con tildes en el nombre', async () => {
    const zip = abrirZip(crearZip([['Universidad Única.xlsx', new Uint8Array([72, 111, 108, 97])]]).buffer)
    expect(await zip.leerTexto('universidad única.xlsx', 100)).toBe('Hola')
  })

  it('les pone a los archivos la fecha que se le diga', () => {
    const fechaDe = (zip: Uint8Array<ArrayBuffer>) => {
      const v = new DataView(zip.buffer)
      return [v.getUint16(12, true), v.getUint16(10, true)]
    }
    // Bits de un ZIP: años desde 1980, mes y día; hora, minutos y segundos de dos en dos.
    expect(fechaDe(crearZip([['a.txt', 'a']], new Date(2026, 11, 22, 11, 35, 9)))).toEqual([(46 << 9) | (12 << 5) | 22, (11 << 11) | (35 << 5) | 4])
    expect(fechaDe(crearZip([['a.txt', 'a']]))).toEqual([(1 << 5) | 1, 0])
  })
})

describe('fechas', () => {
  it('convierte entre número de Excel y fecha', () => {
    expect(fechaDeSerie(1)).toEqual({ anio: 1900, mes: 1, dia: 1 })
    expect(fechaDeSerie(60)).toEqual({ anio: 1900, mes: 2, dia: 29 })
    expect(fechaDeSerie(61)).toEqual({ anio: 1900, mes: 3, dia: 1 })
    expect(fechaDeSerie(46331.9)).toEqual({ anio: 2026, mes: 11, dia: 5 })
    expect(fechaDeSerie(0)).toBeNull()
    expect(serieDeFecha({ anio: 2026, mes: 11, dia: 5 })).toBe(46331)
  })

  it.each([
    ['dd/mm/yyyy', 'fecha'],
    ['mmm-yy', 'fecha'],
    ['[$-F800]dddd, mmmm dd, yyyy', 'fecha'],
    ['[h]:mm:ss', 'hora'],
    ['mm:ss', 'hora'],
    ['General', 'numero'],
    ['#,##0.00 "días"', 'numero'],
    ['[Red]-0.0%', 'porcentaje'],
    ['0 "%"', 'numero'],
    ['_-* #,##0_-;-* #,##0_-', 'numero'],
  ])('clasifica el formato %s como %s', (codigo, clase) => {
    expect(claseDeCodigo(codigo)).toBe(clase)
  })

  it('traduce entre índices y letras de columna', () => {
    expect([0, 25, 26, 701, 702].map(letraDeColumna)).toEqual(['A', 'Z', 'AA', 'ZZ', 'AAA'])
    expect(leerReferencia('BC12')).toEqual({ columna: 54, fila: 12 })
    expect(leerReferencia('12')).toBeNull()
  })
})
