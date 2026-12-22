/**
 * Contenido de ejemplo de la demostración. No hay todavía plantilla, nombre ni
 * universidades de verdad: todo aquí es inventado y la interfaz lo dice. Las
 * fechas se calculan desde el día en que se abre, para que el periodo nunca
 * aparezca vencido.
 */
import { TIPO_XLSX, type ValorCelda } from '../excel/crearLibro'
import { crearPlantilla } from '../plantilla/crearPlantilla'
import { limpiar, plegar, type Columna, type Plantilla } from '../plantilla/plantilla'
import type { Cuenta, Entrega, EstadoEntrega, Periodo } from './contrato'
import { hoyEnMedellin, sumarDias } from './periodos'

export interface EstadoDemostracion {
  version: 1
  plantillas: Plantilla[]
  /** Del más antiguo al más reciente. */
  periodos: Periodo[]
  cuentas: Cuenta[]
  /** Por id de cuenta. Son de mentira: el servidor guardará solo su resumen. */
  contrasenas: Record<string, string>
  entregas: Entrega[]
}

/** La contraseña de todas las cuentas de ejemplo: no protege nada. */
export const CONTRASENA_EJEMPLO = 'ejemplo'

export const CUENTAS_DE_PRUEBA = [
  { usuario: 'universidad-uno', nombre: 'Universidad Uno', rol: 'universidad' },
  { usuario: 'administracion', nombre: 'Administración', rol: 'administrador' },
] as const

const NIVELES = ['Técnico profesional', 'Tecnológico', 'Universitario', 'Especialización', 'Maestría', 'Doctorado']

function plantillaDeEjemplo(publicada: string): Plantilla {
  return {
    version: 1,
    publicada,
    columnas: [
      { id: 'codigo', nombre: 'Código', obligatoria: true, tipo: 'texto', sinRepetir: true },
      { id: 'programa', nombre: 'Programa', obligatoria: true, tipo: 'texto', sinRepetir: false },
      { id: 'nivel', nombre: 'Nivel', obligatoria: true, tipo: 'lista', opciones: NIVELES },
      { id: 'estudiantes', nombre: 'Estudiantes', obligatoria: true, tipo: 'numero', soloEnteros: true, minimo: 0, maximo: null },
      { id: 'corte', nombre: 'Fecha de corte', obligatoria: true, tipo: 'fecha', formato: 'DD/MM/AAAA' },
      { id: 'observaciones', nombre: 'Observaciones', obligatoria: false, tipo: 'texto', sinRepetir: false },
    ],
  }
}

const UNIVERSIDADES = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho']

const ENTREGAS: readonly [universidad: number, dias: number, filas: number, estado: EstadoEntrega, comentario?: string][] = [
  [4, 12, 61, 'devuelta', 'Faltan los programas de la sede norte. Agrégalos y vuelve a enviar el archivo.'],
  [2, 9, 48, 'aprobada'],
  [4, 7, 74, 'aprobada'],
  [3, 5, 35, 'devuelta', 'La columna Estudiantes trae los mismos valores del periodo anterior. Revísala con la oficina de registro.'],
  [6, 2, 112, 'en-revision'],
  [1, 1, 57, 'en-revision'],
]

export function estadoInicial(ahora: Date): EstadoDemostracion {
  const hoy = hoyEnMedellin(ahora)
  const [anio, mes] = hoy.split('-').map(Number)
  // El primer viernes después de treinta días.
  const enUnMes = sumarDias(hoy, 30)
  const cierra = sumarDias(enUnMes, (5 - new Date(`${enUnMes}T00:00:00Z`).getUTCDay() + 7) % 7)
  const haceDias = (dias: number, minutos = 0) => new Date(ahora.getTime() - dias * 86_400_000 - minutos * 60_000).toISOString()
  const creada = haceDias(20)
  const cuenta = (id: string, datos: Pick<Cuenta, 'rol' | 'nombre' | 'usuario'>, activa = true): Cuenta => ({
    id,
    ...datos,
    activa,
    creada,
    ultimoIngreso: null,
  })
  const cuentas = [
    cuenta('administracion', { rol: 'administrador', nombre: 'Administración', usuario: 'administracion' }),
    ...UNIVERSIDADES.map((n, i) =>
      cuenta(`universidad-${i}`, { rol: 'universidad', nombre: `Universidad ${n}`, usuario: `universidad-${n.toLowerCase()}` }, i !== 7),
    ),
  ]
  const entregas = ENTREGAS.map(([universidad, dias, filas, estado, comentario = null], i): Entrega => {
    const enviada = haceDias(dias, 35 * i)
    const activa = cuentas.find((c) => c.id === `universidad-${universidad}`)
    if (activa) activa.ultimoIngreso = enviada
    return {
      id: `ejemplo-${i + 1}`,
      numero: i + 1,
      periodoId: 'periodo-1',
      cuentaId: `universidad-${universidad}`,
      archivo: `matricula-${UNIVERSIDADES[universidad].toLowerCase()}.xlsx`,
      bytes: 13_000 + filas * 190,
      filas,
      versionPlantilla: 1,
      enviada,
      estado,
      decidida: estado === 'en-revision' ? null : haceDias(dias - 1),
      comentario,
    }
  })
  return {
    version: 1,
    plantillas: [plantillaDeEjemplo(creada)],
    periodos: [{ id: 'periodo-1', nombre: `${anio}-${mes <= 6 ? 1 : 2}`, cierra }],
    cuentas,
    contrasenas: Object.fromEntries(cuentas.map((c) => [c.id, CONTRASENA_EJEMPLO])),
    entregas,
  }
}

/** Filas que cumplen la plantilla, siempre las mismas para el mismo tamaño. */
function filasDeEjemplo({ columnas }: Plantilla, cuantas: number): ValorCelda[][] {
  return Array.from({ length: cuantas }, (_, i) =>
    columnas.map((columna): ValorCelda => {
      const nombre = limpiar(columna.nombre)
      switch (columna.tipo) {
        case 'texto':
          if (columna.sinRepetir) return `${nombre.charAt(0).toUpperCase()}-${String(i + 1).padStart(3, '0')}`
          if (columna.obligatoria) return `${nombre} de ejemplo ${i + 1}`
          return i % 9 === 4 ? 'Dato de ejemplo' : null
        case 'numero': {
          const minimo = columna.minimo ?? 0
          const tope = Math.max(0, Math.floor((columna.maximo ?? minimo + 500) - minimo))
          return Math.min(minimo + ((20 + i * 37 + cuantas) % (tope + 1)), columna.maximo ?? Infinity)
        }
        case 'fecha':
          return { anio: 2026, mes: 11, dia: 30 }
        case 'lista':
          return columna.opciones[(i * 7) % columna.opciones.length]
      }
    }),
  )
}

/** Un error típico por fila, en la primera columna de cada tipo que tenga la plantilla. */
function ponerErrores(filas: ValorCelda[][], columnas: readonly Columna[]) {
  const poner = (fila: number, columna: number, valor: ValorCelda) => {
    if (columna >= 0) filas[fila][columna] = valor
  }
  const esUnica = (c: Columna) => c.tipo === 'texto' && c.sinRepetir
  const fecha = columnas.findIndex((c) => c.tipo === 'fecha')
  const lista = columnas.findIndex((c) => c.tipo === 'lista')
  const unica = columnas.findIndex(esUnica)
  const obligatoria = columnas.findIndex((c) => c.obligatoria && !esUnica(c))
  poner(6, columnas.findIndex((c) => c.tipo === 'numero'), '1.240')
  poner(12, fecha, '2026/13/05')
  poner(24, fecha, '5 de noviembre')
  poner(18, lista, plegar(String(filas[18][lista])))
  poner(31, obligatoria, null)
  poner(35, unica, filas[11][unica])
}

function comoArchivo(contenido: Uint8Array<ArrayBuffer>, nombre: string): File {
  return new File([contenido], nombre, { type: TIPO_XLSX })
}

/** El Excel de una de las entregas de ejemplo, que no se guarda: se arma al pedirlo. */
export function archivoDeEntrega(entrega: Entrega, plantilla: Plantilla): File {
  return comoArchivo(crearPlantilla(plantilla, filasDeEjemplo(plantilla, entrega.filas)), entrega.archivo)
}

/** Dos archivos para probar la revisión sin abrir Excel, hechos con la plantilla vigente. */
export function archivoDePrueba(plantilla: Plantilla, conErrores: boolean): File {
  const filas = filasDeEjemplo(plantilla, conErrores ? 40 : 64)
  if (conErrores) ponerErrores(filas, plantilla.columnas)
  return comoArchivo(crearPlantilla(plantilla, filas), conErrores ? 'ejemplo-con-errores.xlsx' : 'ejemplo-correcto.xlsx')
}
