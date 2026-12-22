import { describe, expect, it } from 'vitest'
import { crearLibro, type ValorCelda } from '../excel/crearLibro'
import { abrirLibro } from '../excel/leerLibro'
import { crearPlantilla, HOJA_AYUDA, nombreDePlantilla } from './crearPlantilla'
import { ejemploDe, problemasDePlantilla, reglaDe, type Columna, type ColumnaNumero, type Plantilla } from './plantilla'
import { leerMuestra, MAX_HALLAZGOS, revisarArchivo, revisarLibro, type Revision } from './revisar'
import { revisarCelda, textoDeCelda } from './revisar-celda'

const COLUMNAS: Columna[] = [
  { id: 'a', nombre: 'Código', obligatoria: true, tipo: 'texto', sinRepetir: true },
  { id: 'b', nombre: 'Nivel', obligatoria: true, tipo: 'lista', opciones: ['Técnico', 'Posgrado'] },
  { id: 'c', nombre: 'Estudiantes', obligatoria: true, tipo: 'numero', soloEnteros: true, minimo: 0, maximo: null },
  { id: 'd', nombre: 'Fecha de corte', obligatoria: true, tipo: 'fecha', formato: 'DD/MM/AAAA' },
  { id: 'e', nombre: 'Observaciones', obligatoria: false, tipo: 'texto', sinRepetir: false },
]
const PLANTILLA: Plantilla = { version: 3, publicada: '2026-12-01T12:00:00Z', columnas: COLUMNAS }
const TITULOS = COLUMNAS.map((c) => c.nombre)
const CORTE = { anio: 2026, mes: 11, dia: 5 }
const BUENA: ValorCelda[] = ['P-1', 'Técnico', 120, CORTE, null]

type Fila = ValorCelda[]

/** Revisa un libro cuya hoja «Datos» tiene exactamente esas filas. */
async function revisar(filas: Fila[], opciones: { hoja?: string; version?: number } = {}): Promise<Revision> {
  const libro = crearLibro(
    [{ nombre: opciones.hoja ?? 'Datos', columnas: [], filas }],
    opciones.version === undefined ? {} : { PLANTILLA_VERSION: opciones.version },
  )
  return revisarLibro(await abrirLibro(libro.buffer), PLANTILLA)
}

/** Revisa una sola celda, puesta en una fila que por lo demás está bien. */
async function revisarValor(columna: number, valor: ValorCelda): Promise<string> {
  const fila: Fila = [...BUENA]
  fila[columna] = valor
  const revision = await revisar([TITULOS, fila])
  if (revision.resultado === 'cumple') return 'cumple'
  if (revision.resultado !== 'celdas') throw new Error(revision.titulo)
  expect(revision.hallazgos).toHaveLength(1)
  return revision.hallazgos[0].arreglo
}

describe('la plantilla que se descarga', () => {
  it('trae los títulos y nada más, y lleva su versión', async () => {
    const libro = await abrirLibro(crearPlantilla(PLANTILLA).buffer)
    expect(libro.hojas).toEqual(['Datos', HOJA_AYUDA])
    expect(libro.nombreDefinido('PLANTILLA_VERSION')).toBe('3')
    const { filas } = await libro.leerHoja('Datos')
    expect(filas).toHaveLength(1)
    expect(filas[0].celdas).toEqual(TITULOS.map((texto) => ({ tipo: 'texto', texto })))
    expect(await revisarLibro(libro, PLANTILLA)).toMatchObject({ resultado: 'sin-datos', titulo: 'El archivo solo tiene los títulos' })
  })

  it('llena con datos correctos, cumple', async () => {
    const libro = await abrirLibro(crearPlantilla(PLANTILLA, [BUENA, ['P-2', 'Posgrado', 0, CORTE, 'Sede centro']]).buffer)
    expect(await revisarLibro(libro, PLANTILLA)).toEqual({ resultado: 'cumple', filas: 2 })
  })

  it('explica cada columna con su regla y un ejemplo', () => {
    expect(COLUMNAS.map(reglaDe)).toEqual(['Texto, sin repetir', 'Una de: Técnico, Posgrado', 'Número entero, mínimo 0', 'Fecha DD/MM/AAAA', 'Texto'])
    expect(COLUMNAS.map(ejemploDe)).toEqual([null, 'Técnico', '120', '25/11/2026', null])
    expect(nombreDePlantilla(PLANTILLA, '2026-2')).toBe('plantilla-2026-2-v3.xlsx')
  })
})

describe('las celdas', () => {
  it.each<[string, number, ValorCelda, string]>([
    ['obligatoria vacía', 0, null, 'Escribe el dato que falta.'],
    ['opcional vacía', 4, null, 'cumple'],
    ['código escrito como número', 0, 1024, 'cumple'],

    ['número con decimales', 2, 12.5, 'Aquí van números enteros. Escríbelo sin decimales.'],
    ['número por debajo del mínimo', 2, -3, 'El mínimo es 0. Revisa el número.'],
    ['número guardado como texto', 2, '120', 'Está guardado como texto. Dale formato de número a la celda y escribe 120 otra vez.'],
    ['miles con punto', 2, '1.200', 'Escribe solo la cifra: 1200, sin puntos, letras ni símbolos.'],
    ['número con palabra', 2, '120 estudiantes', 'Escribe solo la cifra: 120, sin puntos, letras ni símbolos.'],
    ['palabra en vez de número', 2, 'pendiente', 'Aquí va un número, en cifras.'],

    ['fecha escrita en la forma pedida', 3, '05/11/2026', 'cumple'],
    ['fecha sin ceros', 3, '5/11/2026', 'Escríbela como 05/11/2026.'],
    ['fecha en otro orden', 3, '2026-11-05', 'Escríbela como 05/11/2026.'],
    ['fecha con el mes en palabras', 3, '5 de noviembre de 2026', 'Escríbela como 05/11/2026.'],
    ['fecha con año de dos cifras', 3, '05/11/26', 'Escribe el año con cuatro cifras: 05/11/2026.'],
    ['fecha del siglo pasado con año de dos cifras', 3, '05/11/98', 'Escribe el año con cuatro cifras: 05/11/1998.'],
    ['fecha del siglo pasado con el mes en palabras', 3, '5-nov-98', 'Escríbela como 05/11/1998.'],
    ['fecha sin año', 3, '5 de noviembre', 'Falta el año. Escríbela completa: 05/11/AAAA.'],
    ['mes y día al revés', 3, '11/25/2026', 'El mes 25 no existe. Si es el 25 de noviembre, escribe 25/11/2026.'],
    ['día que no existe', 3, '31/02/2026', 'Ese día no existe: febrero de 2026 tiene 28 días. Revisa la fecha.'],
    ['fecha sin formato de fecha', 3, 46331, 'Es el 05/11/2026, pero se ve como número. Dale formato de fecha a la celda.'],
    [
      'solo el año, que Excel muestra como 1905',
      3,
      { anio: 1905, mes: 7, dia: 18 },
      'Parece que solo se escribió el año (2026). Escribe el día, el mes y el año, como 25/11/2026.',
    ],
    ['texto en vez de fecha', 3, 'pendiente', 'Aquí va una fecha, como 25/11/2026.'],

    ['opción con otra forma', 1, 'tecnico', 'Escríbelo igual que en la lista: Técnico.'],
    ['opción que no existe', 1, 'Doctorado', 'No está en la lista. Usa Técnico o Posgrado.'],
  ])('%s', async (_caso, columna, valor, esperado) => {
    expect(await revisarValor(columna, valor)).toBe(esperado)
  })

  // Una cifra corregida que cambia el dato es peor que no dar ninguna.
  describe('un número escrito como texto', () => {
    const PUNTOS = 'sin puntos, letras ni símbolos.'
    const COMA = 'Los decimales van con coma.'
    const OTRA_VEZ = (cifra: string) => `Está guardado como texto. Dale formato de número a la celda y escribe ${cifra} otra vez.`
    const SIN_CIFRA = 'Aquí va un número, en cifras.'
    const DUDA = (a: string, b: string) => `Puede ser ${a} o ${b}. Escribe solo la cifra, con coma si lleva decimales.`

    const arreglo = (texto: string, reglas: Partial<ColumnaNumero>) =>
      revisarCelda(
        { tipo: 'texto', texto },
        { id: 'n', nombre: 'Valor', obligatoria: true, tipo: 'numero', soloEnteros: false, minimo: null, maximo: null, ...reglas },
      )?.arreglo

    it.each([
      ['12,5', OTRA_VEZ('12,5')],
      ['-8', OTRA_VEZ('-8')],
      ['1.5', `Escribe solo la cifra: 1,5. ${COMA}`],
      ['0.125', `Escribe solo la cifra: 0,125. ${COMA}`],
      ['1.240,5', `Escribe solo la cifra: 1240,5. ${COMA}`],
      ['1,240.50', `Escribe solo la cifra: 1240,5. ${COMA}`],
      ['$ 1.240,50', `Escribe solo la cifra: 1240,5. ${COMA}`],
      ['$ 1.240.500,75 COP', `Escribe solo la cifra: 1240500,75. ${COMA}`],
      ['$ 1.240,00', `Escribe solo la cifra: 1240, ${PUNTOS}`],
      ['1.240.500', `Escribe solo la cifra: 1240500, ${PUNTOS}`],
      ['1 240', `Escribe solo la cifra: 1240, ${PUNTOS}`],
      ['-1.240.500', `Escribe solo la cifra: -1240500, ${PUNTOS}`],
      ['-$ 1.240,5', `Escribe solo la cifra: -1240,5. ${COMA}`],
      ['$ \u22121.240,5', `Escribe solo la cifra: -1240,5. ${COMA}`],
    ])('con decimales, «%s» conserva su valor', (texto, esperado) => {
      expect(arreglo(texto, {})).toBe(esperado)
    })

    it.each([
      ['1.240', '1240', '1,24'],
      ['1,240', '1240', '1,24'],
      ['-2.500', '-2500', '-2,5'],
      // Para Excel, 15 % es 0,15.
      ['15%', '15', '0,15'],
      ['30 %', '30', '0,3'],
      ['5%', '5', '0,05'],
      ['150%', '150', '1,5'],
      ['12,5 %', '12,5', '0,125'],
      ['-3%', '-3', '-0,03'],
      ['15 por ciento', '15', '0,15'],
    ])('con decimales, «%s» se puede leer de dos formas y no se elige una', (texto, una, otra) => {
      expect(arreglo(texto, {})).toBe(DUDA(una, otra))
    })

    it('en una columna de enteros no espera un porcentaje', () => {
      expect(arreglo('15%', { soloEnteros: true })).toBe('Aquí va un número entero, sin el signo %.')
      expect(arreglo('30 %', { soloEnteros: true })).toBe('Aquí va un número entero, sin el signo %.')
      expect(arreglo('0%', { soloEnteros: true })).toBe(`Escribe solo la cifra: 0, ${PUNTOS}`)
    })

    it.each([
      ['1.240', `Escribe solo la cifra: 1240, ${PUNTOS}`],
      ['1,240', `Escribe solo la cifra: 1240, ${PUNTOS}`],
      ['-1.240', `Escribe solo la cifra: -1240, ${PUNTOS}`],
      ['$ 1.240,00', `Escribe solo la cifra: 1240, ${PUNTOS}`],
      ['1.240,5', 'Aquí van números enteros. Escríbelo sin decimales.'],
      ['12,5', 'Aquí van números enteros. Escríbelo sin decimales.'],
    ])('en una columna de enteros, «%s» son miles', (texto, esperado) => {
      expect(arreglo(texto, { soloEnteros: true })).toBe(esperado)
    })

    it.each([
      ['5 menores', '5'],
      ['120 estudiantes (sede centro)', '120'],
      ['COP$1.240', '1240'],
      ['  1\u00a0240 ', '1240'],
    ])('lo que acompaña a «%s» no cambia la cifra', (texto, cifra) => {
      expect(arreglo(texto, { soloEnteros: true })).toBe(`Escribe solo la cifra: ${cifra}, ${PUNTOS}`)
    })

    it('no propone una cifra que después tampoco cumpliría', () => {
      expect(arreglo('-1.240', { soloEnteros: true, minimo: 0 })).toBe('El mínimo es 0. Revisa el número.')
      expect(arreglo('250 cupos', { maximo: 100 })).toBe('El máximo es 100. Revisa el número.')
    })

    it.each([
      '120 millones',
      '45 mil',
      '5K',
      '<5',
      'menos de 5',
      '(1.240)',
      '1.240-',
      'C-012',
      'P12',
      '5 de noviembre',
      '10-20',
      '12 o 13',
      '1/2',
      '1.24.500',
      '1.240,5,7',
      '300 123 4567',
      '1E+05',
    ])('de «%s» no saca ninguna cifra', (texto) => {
      expect(arreglo(texto, {})).toBe(SIN_CIFRA)
    })
  })

  it('un número con formato de porcentaje se muestra como en Excel y se explica cómo quitarle el formato', () => {
    const celda = { tipo: 'numero', numero: 0.07, porcentaje: true } as const
    const columna: ColumnaNumero = { id: 'n', nombre: 'Valor', obligatoria: true, tipo: 'numero', soloEnteros: true, minimo: 0, maximo: null }
    expect(textoDeCelda(celda)).toBe('7%')
    expect(revisarCelda(celda, columna)?.arreglo).toBe(
      'Tiene formato de porcentaje. Dale formato de número a la celda y escribe la cifra otra vez.',
    )
    // 100% vale 1: sin mirar el formato pasaría como un entero.
    expect(revisarCelda({ ...celda, numero: 1 }, columna)?.codigo).toBe('numero-con-porcentaje')
    expect(revisarCelda({ ...celda, numero: 0 }, columna)).toBeNull()
    expect(revisarCelda(celda, { ...columna, soloEnteros: false })).toBeNull()
  })

  it('da la coordenada, lo que dice la celda y cuántas hay por columna', async () => {
    const revision = await revisar([
      TITULOS,
      BUENA,
      [],
      ['p-1', 'Técnico', 'x', CORTE],
      ['P-3', 'Técnico', 5, ''],
    ])
    expect(revision).toMatchObject({ resultado: 'celdas', filas: 3, total: 3, porColumna: [1, 0, 1, 1, 0] })
    if (revision.resultado !== 'celdas') return
    expect(revision.hallazgos.map((h) => [h.celda, h.dice])).toEqual([
      ['A4', 'p-1'],
      ['C4', 'x'],
      ['D5', ''],
    ])
    expect(revision.hallazgos[0].arreglo).toBe('Ya está en A2. Cada valor de esta columna va una sola vez.')
  })

  it('ofrece arreglar de una vez los errores que se repiten y no guarda más de los que muestra', async () => {
    const filas = Array.from({ length: MAX_HALLAZGOS + 20 }, (_, i): Fila => [`P-${i}`, 'Técnico', '7', CORTE])
    const revision = await revisar([TITULOS, ...filas])
    if (revision.resultado !== 'celdas') throw new Error('Debía encontrar errores')
    expect(revision.total).toBe(MAX_HALLAZGOS + 20)
    expect(revision.hallazgos).toHaveLength(MAX_HALLAZGOS)
    expect(revision.consejos).toEqual([{ columna: 2, cuantas: MAX_HALLAZGOS + 20, texto: expect.stringContaining('columna C') }])
  })
})

describe('las columnas', () => {
  const con = (cambio: (titulos: (string | null)[]) => (string | null)[]) => [cambio([...TITULOS]), BUENA]

  it.each<[string, Fila[], string[]]>([
    ['falta una', con((t) => t.toSpliced(1, 1)), ['Falta la columna «Nivel»: va después de «Código», en la B.']],
    ['sobra una', con((t) => [...t, 'Teléfono']), ['La columna F, «Teléfono», no está en la plantilla. Bórrala.']],
    [
      'dos cambiadas entre sí',
      con(([a, b, c, d, e]) => [a, d, c, b, e]),
      ['«Fecha de corte» está en la columna B y va en la D. Muévela.', '«Nivel» está en la columna D y va en la B. Muévela.'],
    ],
    ['una con otro nombre', con((t) => t.with(2, 'Matriculados')), ['La columna C dice «Matriculados» y debe decir «Estudiantes».']],
    ['una sin tilde', con((t) => t.with(0, 'CODIGO')), ['La columna A dice «CODIGO» y debe decir «Código».']],
    ['una repetida', con((t) => [...t, 'Nivel']), ['«Nivel» está repetida en la columna F. Deja una sola.']],
  ])('%s', async (_caso, filas, mensajes) => {
    const revision = await revisar(filas)
    if (revision.resultado !== 'columnas') throw new Error(`Fue ${revision.resultado}`)
    expect(revision.diferencias.map((d) => d.mensaje)).toEqual(mensajes)
  })

  it('ignora los espacios que no se ven', async () => {
    expect(await revisar([[' Código', 'Nivel\u00a0', ...TITULOS.slice(2)], BUENA])).toMatchObject({ resultado: 'cumple' })
  })

  it('encuentra los títulos aunque haya filas encima', async () => {
    expect(await revisar([['Informe de matrícula'], [], TITULOS, BUENA])).toMatchObject({
      resultado: 'columnas',
      titulo: 'Los títulos están en la fila 3 y van en la fila 1',
    })
  })

  it('avisa cuando el archivo es otro, está en blanco o tiene datos por fuera', async () => {
    expect(await revisar([['Nombre', 'Cédula'], ['Ana', 1]])).toMatchObject({ titulo: 'Este archivo no es la plantilla' })
    expect(await revisar([])).toMatchObject({ resultado: 'sin-datos', titulo: 'El archivo no tiene datos' })
    expect(await revisar([TITULOS, [...BUENA, null, 'nota']])).toMatchObject({
      resultado: 'columnas',
      diferencias: [{ letra: 'G', mensaje: 'La celda G2 tiene un dato y la columna G no hace parte de la plantilla.' }],
    })
  })

  it('reconoce una plantilla de una versión anterior', async () => {
    const revision = await revisar(con((t) => t.slice(0, 4)), { version: 2 })
    expect(revision).toMatchObject({ arreglo: expect.stringContaining('versión 2 de la plantilla y la vigente es la 3') })
  })

  it('acepta la hoja con otro nombre si trae los títulos', async () => {
    expect(await revisar([TITULOS, BUENA], { hoja: 'Matrícula' })).toEqual({ resultado: 'cumple', filas: 1 })
  })
})

describe('el archivo', () => {
  const archivo = (nombre: string, contenido: BlobPart = 'x') => new File([contenido], nombre)

  it.each([
    ['datos.csv', 'Es un archivo CSV'],
    ['datos.PDF', 'Es un PDF'],
    ['datos.xlsm', 'El archivo tiene macros (.xlsm)'],
    ['datos.numbers', 'Es una hoja de Numbers'],
    ['datos.docx', 'No es un archivo de Excel'],
  ])('%s: dice qué es y qué hacer', async (nombre, titulo) => {
    expect(await revisarArchivo(archivo(nombre), PLANTILLA)).toMatchObject({ resultado: 'no-abre', titulo })
  })

  it('no abre los que pasan del tope', async () => {
    const grande = archivo('datos.xlsx')
    Object.defineProperty(grande, 'size', { value: 12.4 * 1024 * 1024 })
    expect(await revisarArchivo(grande, PLANTILLA)).toMatchObject({ titulo: 'El archivo pesa 12,4 MB y el máximo es 10 MB' })
  })

  it('muestra las primeras filas de una entrega', async () => {
    const libro = crearPlantilla(PLANTILLA, [BUENA, ['P-2', 'Posgrado', 0, CORTE, 'Sede centro']])
    expect(await leerMuestra(archivo('a.xlsx', libro), 5, 1)).toEqual({
      total: 2,
      filas: [{ numero: 2, valores: ['P-1', 'Técnico', '120', '05/11/2026', ''] }],
    })
  })
})

describe('problemasDePlantilla', () => {
  const mensajes = (columnas: Columna[]) => problemasDePlantilla(columnas).map((p) => p.mensaje)

  it('deja publicar una plantilla correcta', () => {
    expect(problemasDePlantilla(COLUMNAS)).toEqual([])
  })

  it('señala nombres vacíos o repetidos, listas sin opciones y límites cruzados', () => {
    expect(mensajes([])).toEqual(['Agrega al menos una columna.'])
    expect(
      mensajes([
        { id: '1', nombre: ' ', obligatoria: true, tipo: 'texto', sinRepetir: false },
        { id: '2', nombre: 'Nivel', obligatoria: true, tipo: 'lista', opciones: [' '] },
        { id: '3', nombre: 'nivel', obligatoria: true, tipo: 'numero', soloEnteros: true, minimo: 10, maximo: 5 },
      ]),
    ).toEqual([
      'Escribe el título de la columna.',
      'Escribe las opciones de la lista, una por línea.',
      'Ya hay otra columna con el título «nivel».',
      'El mínimo no puede ser mayor que el máximo.',
    ])
  })
})
