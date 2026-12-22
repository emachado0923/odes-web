/**
 * Escribe un libro de Excel (.xlsx) sencillo: hojas con textos, números y
 * fechas, anchos de columna, primera fila fija, reglas de validación y hojas
 * ocultas. Es lo que necesitan la plantilla que se descarga y las entregas de
 * ejemplo; no pretende cubrir el resto del formato.
 *
 * El orden de los elementos dentro de cada parte es el de ECMA-376: Excel
 * ofrece «reparar» el archivo si cambia.
 */
import { letraDeColumna, serieDeFecha, type FechaSimple } from './fechas'
import { codificar } from './xml'
import { crearZip } from './zip'

export const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/** Estilos de celda, en el orden de `cellXfs` (hojaDeEstilos). */
const ESTILOS = [
  'normal',
  'encabezado',
  'texto',
  'entero',
  'decimal',
  'fecha-dma',
  'fecha-amd',
  'fecha-dma-guion',
  'titulo',
  'parrafo',
  'encabezado-opcional',
] as const
export type EstiloCelda = (typeof ESTILOS)[number]

export type ValorCelda = string | number | FechaSimple | null

export interface CeldaNueva {
  valor: ValorCelda
  estilo?: EstiloCelda
}

/** Regla de validación de Excel sobre toda una columna. */
export interface ReglaExcel {
  /** Índice de columna, desde 0. */
  columna: number
  tipo: 'whole' | 'decimal' | 'date' | 'list'
  operador?: 'between' | 'greaterThanOrEqual' | 'lessThanOrEqual'
  formula1: string
  formula2?: string
  titulo: string
  mensaje: string
}

export interface HojaNueva {
  nombre: string
  columnas: ReadonlyArray<{ ancho: number; estilo?: EstiloCelda }>
  filas: ReadonlyArray<ReadonlyArray<CeldaNueva | ValorCelda>>
  /** Alto de la primera fila, en puntos. */
  altoPrimera?: number
  /** Deja fija la primera fila al desplazarse. */
  fijarPrimera?: boolean
  reglas?: readonly ReglaExcel[]
  oculta?: boolean
}

const ESPACIO = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const RELACIONES = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const PAQUETE = 'http://schemas.openxmlformats.org/package/2006'
const DECLARACION = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'

/** Última fila a la que llegan las reglas de validación. */
const ULTIMA_FILA = 100_001

function hojaDeEstilos(): string {
  const alineada = '<alignment vertical="top" wrapText="1"/>'
  const xf = (formato: number, fuente = 0, relleno = 0, alineacion = '') =>
    `<xf numFmtId="${formato}" fontId="${fuente}" fillId="${relleno}" borderId="0" xfId="0"` +
    `${formato ? ' applyNumberFormat="1"' : ''}${fuente ? ' applyFont="1"' : ''}${relleno ? ' applyFill="1"' : ''}` +
    (alineacion ? ` applyAlignment="1">${alineacion}</xf>` : '/>')
  const encabezado = '<alignment vertical="center" wrapText="1"/>'
  const celdas: Record<EstiloCelda, string> = {
    normal: xf(0),
    encabezado: xf(49, 1, 2, encabezado),
    texto: xf(49),
    entero: xf(1),
    decimal: xf(0),
    'fecha-dma': xf(164),
    'fecha-amd': xf(165),
    'fecha-dma-guion': xf(166),
    titulo: xf(0, 2),
    parrafo: xf(49, 0, 0, alineada),
    'encabezado-opcional': xf(49, 1, 3, encabezado),
  }
  const relleno = (color: string) =>
    `<fill><patternFill patternType="solid"><fgColor rgb="FF${color}"/><bgColor indexed="64"/></patternFill></fill>`
  return (
    `${DECLARACION}<styleSheet xmlns="${ESPACIO}">` +
    '<numFmts count="3"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="yyyy\\-mm\\-dd"/>' +
    '<numFmt numFmtId="166" formatCode="dd\\-mm\\-yyyy"/></numFmts>' +
    '<fonts count="3"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font>' +
    '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>' +
    '<font><b/><sz val="16"/><color rgb="FF163854"/><name val="Calibri"/><family val="2"/></font></fonts>' +
    '<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
    `${relleno('163854')}${relleno('4E5A66')}</fills>` +
    '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    `<cellXfs count="${ESTILOS.length}">${ESTILOS.map((e) => celdas[e]).join('')}</cellXfs>` +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
  )
}

function esCelda(celda: CeldaNueva | ValorCelda): celda is CeldaNueva {
  return typeof celda === 'object' && celda !== null && 'valor' in celda
}

function escribirCelda(celda: CeldaNueva | ValorCelda, fila: number, columna: number, porDefecto?: EstiloCelda): string {
  const { valor, estilo: propio } = esCelda(celda) ? celda : { valor: celda, estilo: undefined }
  if (valor === null || valor === '') return ''
  // Una fecha sin formato de fecha se vería (y se leería) como un número.
  const estilo = propio ?? porDefecto ?? (typeof valor === 'object' ? 'fecha-dma' : undefined)
  const cabeza = `<c r="${letraDeColumna(columna)}${fila}"${estilo ? ` s="${ESTILOS.indexOf(estilo)}"` : ''}`
  if (typeof valor === 'string') return `${cabeza} t="inlineStr"><is><t xml:space="preserve">${codificar(valor)}</t></is></c>`
  return `${cabeza}><v>${typeof valor === 'number' ? valor : serieDeFecha(valor)}</v></c>`
}

/** Los avisos de Excel admiten 32 caracteres de título y 255 de mensaje. */
const recortar = (texto: string, largo: number) => (texto.length > largo ? `${texto.slice(0, largo - 1)}…` : texto)

function escribirRegla(regla: ReglaExcel): string {
  const letra = letraDeColumna(regla.columna)
  return (
    `<dataValidation type="${regla.tipo}"${regla.operador ? ` operator="${regla.operador}"` : ''} allowBlank="1" showErrorMessage="1"` +
    ` errorTitle="${codificar(recortar(regla.titulo, 32))}" error="${codificar(recortar(regla.mensaje, 255))}"` +
    ` sqref="${letra}2:${letra}${ULTIMA_FILA}"><formula1>${codificar(regla.formula1)}</formula1>` +
    `${regla.formula2 === undefined ? '' : `<formula2>${codificar(regla.formula2)}</formula2>`}</dataValidation>`
  )
}

function escribirHoja(hoja: HojaNueva, activa: boolean): string {
  const vista = hoja.fijarPrimera
    ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/>'
    : ''
  const columnas = hoja.columnas
    .map(({ ancho, estilo }, i) => {
      const forma = estilo ? ` style="${ESTILOS.indexOf(estilo)}"` : ''
      return `<col min="${i + 1}" max="${i + 1}" width="${ancho}"${forma} customWidth="1"/>`
    })
    .join('')
  const filas = hoja.filas
    .map((celdas, i) => {
      const alto = i === 0 && hoja.altoPrimera ? ` ht="${hoja.altoPrimera}" customHeight="1"` : ''
      const contenido = celdas.map((c, k) => escribirCelda(c, i + 1, k, hoja.columnas[k]?.estilo)).join('')
      return `<row r="${i + 1}"${alto}>${contenido}</row>`
    })
    .join('')
  const reglas = hoja.reglas?.length
    ? `<dataValidations count="${hoja.reglas.length}">${hoja.reglas.map(escribirRegla).join('')}</dataValidations>`
    : ''
  return (
    `${DECLARACION}<worksheet xmlns="${ESPACIO}"><sheetViews><sheetView${activa ? ' tabSelected="1"' : ''} workbookViewId="0">${vista}` +
    `</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${columnas}</cols><sheetData>${filas}</sheetData>${reglas}` +
    '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>'
  )
}

/** Crea el libro. `nombres` son nombres definidos ocultos con un valor fijo. */
export function crearLibro(hojas: readonly HojaNueva[], nombres: Readonly<Record<string, number>> = {}): Uint8Array<ArrayBuffer> {
  const tipo = (parte: string) => `application/vnd.openxmlformats-officedocument.spreadsheetml.${parte}+xml`
  const definidos = Object.entries(nombres)
    .map(([nombre, valor]) => `<definedName name="${nombre}" hidden="1">${valor}</definedName>`)
    .join('')
  return crearZip([
    [
      '[Content_Types].xml',
      `${DECLARACION}<Types xmlns="${PAQUETE}/content-types">` +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        `<Override PartName="/xl/workbook.xml" ContentType="${tipo('sheet.main')}"/>` +
        hojas
          .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${tipo('worksheet')}"/>`)
          .join('') +
        `<Override PartName="/xl/styles.xml" ContentType="${tipo('styles')}"/></Types>`,
    ],
    [
      '_rels/.rels',
      `${DECLARACION}<Relationships xmlns="${PAQUETE}/relationships">` +
        `<Relationship Id="rId1" Type="${RELACIONES}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ],
    [
      'xl/workbook.xml',
      `${DECLARACION}<workbook xmlns="${ESPACIO}" xmlns:r="${RELACIONES}"><bookViews><workbookView/></bookViews><sheets>` +
        hojas
          .map(
            (h, i) =>
              `<sheet name="${codificar(h.nombre)}" sheetId="${i + 1}"${h.oculta ? ' state="hidden"' : ''} r:id="rId${i + 1}"/>`,
          )
          .join('') +
        `</sheets>${definidos ? `<definedNames>${definidos}</definedNames>` : ''}</workbook>`,
    ],
    [
      'xl/_rels/workbook.xml.rels',
      `${DECLARACION}<Relationships xmlns="${PAQUETE}/relationships">` +
        hojas
          .map((_, i) => `<Relationship Id="rId${i + 1}" Type="${RELACIONES}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`)
          .join('') +
        `<Relationship Id="rId${hojas.length + 1}" Type="${RELACIONES}/styles" Target="styles.xml"/></Relationships>`,
    ],
    ['xl/styles.xml', hojaDeEstilos()],
    ...hojas.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, escribirHoja(h, i === 0)] as const),
  ])
}
