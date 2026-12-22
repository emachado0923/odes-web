import { beforeEach, describe, expect, it } from 'vitest'
import { crearAlmacenArchivos, type Guardado } from './almacen'
import { ErrorServicio, type CodigoErrorServicio } from './contrato'
import { crearDemostracion, type Demostracion } from './demostracion'
import { archivoDePrueba as crearArchivo, CONTRASENA_EJEMPLO } from './ejemplo'
import { proponerUsuario } from './usuario'
import { escribirMomento, estaAbierto, momentoEnFrase, textoDelCierre, vigentes } from './periodos'

const AHORA = new Date('2026-12-22T15:00:00Z')

function enMemoria(): Guardado {
  const datos = new Map<string, string>()
  return {
    leer: (clave) => datos.get(clave) ?? null,
    guardar: (clave, valor) => void (valor === null ? datos.delete(clave) : datos.set(clave, valor)),
  }
}

let ahora: Date
let guardadoSesion: Guardado
let demo: Demostracion

beforeEach(() => {
  ahora = AHORA
  guardadoSesion = enMemoria()
  demo = crearDemostracion({ datos: enMemoria(), sesion: guardadoSesion, archivos: crearAlmacenArchivos(), ahora: () => ahora })
})

/** Un Excel hecho con la plantilla vigente. */
const archivoDePrueba = async (conErrores: boolean) => crearArchivo(await demo.plantilla(), conErrores)
const comoUniversidad = (usuario = 'universidad-uno') => demo.ingresar(usuario, CONTRASENA_EJEMPLO)
const comoAdministrador = () => demo.ingresar('administracion', CONTRASENA_EJEMPLO)

async function falla(accion: Promise<unknown>): Promise<[CodigoErrorServicio, string]> {
  const error = await accion.then(
    () => null,
    (e: unknown) => e,
  )
  if (!(error instanceof ErrorServicio)) throw new Error('Debía fallar con ErrorServicio')
  return [error.codigo, error.message]
}

describe('ingreso', () => {
  it('entra con la cuenta y recuerda la sesión', async () => {
    expect(await demo.sesion()).toBeNull()
    expect(await demo.ingresar(' Universidad-Uno ', CONTRASENA_EJEMPLO)).toMatchObject({ nombre: 'Universidad Uno', rol: 'universidad' })
    expect(await demo.sesion()).toMatchObject({ usuario: 'universidad-uno', ultimoIngreso: AHORA.toISOString() })
    await demo.salir()
    expect(await demo.sesion()).toBeNull()
  })

  it('avisa una sola vez si la sesión se pierde, para volver al ingreso', async () => {
    await comoUniversidad()
    await demo.sesion()
    let avisos = 0
    demo.alCambiar(() => avisos++)
    guardadoSesion.guardar('proyecto-sin-nombre.sesion', null)
    expect((await falla(demo.misEntregas()))[0]).toBe('sin-sesion')
    expect((await falla(demo.archivoDe('ejemplo-5')))[0]).toBe('sin-sesion')
    await Promise.resolve()
    expect(avisos).toBe(1)
    expect(await demo.sesion()).toBeNull()
  })

  it('no dice si falló el usuario o la contraseña, y avisa si la cuenta está desactivada', async () => {
    const [codigo, mensaje] = await falla(demo.ingresar('universidad-uno', 'otra'))
    expect(codigo).toBe('credenciales')
    expect(await falla(demo.ingresar('no-existe', 'otra'))).toEqual([codigo, mensaje])
    expect(await falla(comoUniversidad('universidad-ocho'))).toEqual(['cuenta-inactiva', expect.stringContaining('desactivada')])
  })

  it('cada rol hace solo lo suyo', async () => {
    expect((await falla(demo.misEntregas()))[0]).toBe('sin-sesion')
    await comoUniversidad()
    for (const accion of [demo.entregas(), demo.cuentas(), demo.aprobar('ejemplo-5'), demo.publicarPlantilla([])]) {
      expect((await falla(accion))[0]).toBe('sin-permiso')
    }
    expect((await falla(demo.archivoDe('ejemplo-5')))[0]).toBe('sin-permiso')
    await comoAdministrador()
    expect((await falla(demo.entregar(await archivoDePrueba(false))))[0]).toBe('sin-permiso')
  })
})

describe('entregas', () => {
  it('recibe el archivo que cumple y lo devuelve igual', async () => {
    await comoUniversidad()
    const archivo = await archivoDePrueba(false)
    const entrega = await demo.entregar(archivo)
    expect(entrega).toMatchObject({ numero: 7, archivo: 'ejemplo-correcto.xlsx', filas: 64, estado: 'en-revision', versionPlantilla: 1 })
    expect(await demo.misEntregas()).toEqual([entrega])
    expect((await demo.archivoDe(entrega.id)).size).toBe(archivo.size)
  })

  it('no recibe el que no cumple y dice por qué', async () => {
    await comoUniversidad()
    const error = await demo.entregar(await archivoDePrueba(true)).catch((e: unknown) => e)
    expect(error).toMatchObject({ codigo: 'no-cumple', revision: { resultado: 'celdas', total: 6 } })
    expect(await demo.misEntregas()).toEqual([])
  })

  it('un archivo nuevo reemplaza al anterior y deja el historial', async () => {
    await comoUniversidad()
    const primera = await demo.entregar(await archivoDePrueba(false))
    const segunda = await demo.entregar(await archivoDePrueba(false))
    const mias = await demo.misEntregas()
    expect(mias.map((e) => e.id)).toEqual([segunda.id, primera.id])
    expect([...vigentes(mias, segunda.periodoId).values()]).toEqual([segunda])
    await comoAdministrador()
    expect(await falla(demo.aprobar(primera.id))).toEqual(['datos', expect.stringContaining('reemplaza')])
  })

  it('no recibe archivos después del cierre, y ampliar el plazo lo reabre', async () => {
    const [periodo] = await demo.periodos()
    ahora = new Date('2027-03-01T15:00:00Z')
    await comoUniversidad()
    expect((await falla(demo.entregar(await archivoDePrueba(false))))[0]).toBe('periodo-cerrado')
    await comoAdministrador()
    await demo.cambiarPeriodo(periodo.id, { nombre: periodo.nombre, cierra: '2027-03-05' })
    await comoUniversidad()
    expect((await demo.entregar(await archivoDePrueba(false))).numero).toBe(7)
  })

  it('se aprueba, se devuelve con comentario y se puede deshacer', async () => {
    await comoAdministrador()
    const estadoDe = async (id: string) => (await demo.entregas()).find((e) => e.id === id)
    await demo.aprobar('ejemplo-5')
    expect(await estadoDe('ejemplo-5')).toMatchObject({ estado: 'aprobada', decidida: AHORA.toISOString() })
    expect((await falla(demo.devolver('ejemplo-6', '  ')))[0]).toBe('datos')
    await demo.devolver('ejemplo-6', ' Falta una sede. ')
    expect(await estadoDe('ejemplo-6')).toMatchObject({ estado: 'devuelta', comentario: 'Falta una sede.' })
    await demo.volverARevisar('ejemplo-6')
    expect(await estadoDe('ejemplo-6')).toMatchObject({ estado: 'en-revision', comentario: null, decidida: null })
  })

  it('cada entrega de ejemplo trae un Excel con las filas que dice', async () => {
    await comoAdministrador()
    const { leerMuestra } = await import('../plantilla/revisar')
    for (const entrega of await demo.entregas()) {
      expect((await leerMuestra(await demo.archivoDe(entrega.id), 6, 1)).total).toBe(entrega.filas)
    }
  })
})

describe('administración', () => {
  beforeEach(comoAdministrador)

  it('crea una cuenta que puede entrar, le cambia la contraseña y la desactiva', async () => {
    const { cuenta, contrasena } = await demo.crearCuenta({ nombre: '  Universidad  Nueve ', usuario: 'Universidad-Nueve' })
    expect(cuenta).toMatchObject({ nombre: 'Universidad Nueve', usuario: 'universidad-nueve', activa: true })
    expect(contrasena).toMatch(/^[a-zA-Z2-9]{12}$/)
    const nueva = await demo.nuevaContrasena(cuenta.id)
    expect((await falla(demo.ingresar('universidad-nueve', contrasena)))[0]).toBe('credenciales')
    await demo.ingresar('universidad-nueve', nueva)
    await comoAdministrador()
    await demo.activarCuenta(cuenta.id, false)
    expect((await falla(demo.ingresar('universidad-nueve', nueva)))[0]).toBe('cuenta-inactiva')
  })

  it('no crea cuentas repetidas ni con usuarios inválidos', async () => {
    expect((await falla(demo.crearCuenta({ nombre: 'Otra', usuario: 'universidad-dos' })))[1]).toContain('ya existe')
    expect((await falla(demo.crearCuenta({ nombre: 'universidad dos', usuario: 'otra-dos' })))[1]).toContain('ya tiene una cuenta')
    expect((await falla(demo.crearCuenta({ nombre: 'Otra', usuario: 'ño' })))[0]).toBe('datos')
    expect(proponerUsuario(' Universidad de Ñandú, sede 2 ')).toBe('universidad-de-nandu-sede-2')
    expect(proponerUsuario('Institución Universitaria Ejemplo de las Ciencias Aplicadas')).toBe('institucion-universitaria-ejemplo-de-las')
    expect(proponerUsuario('a'.repeat(60))).toBe('a'.repeat(40))
  })

  it('publica una versión nueva de la plantilla y con ella se revisa lo siguiente', async () => {
    const vieja = await demo.plantilla()
    expect((await demo.publicarPlantilla(vieja.columnas.slice(0, 5))).version).toBe(2)
    await comoUniversidad()
    const error = await demo.entregar(crearArchivo(vieja, false)).catch((e: unknown) => e)
    expect(error).toMatchObject({ codigo: 'no-cumple', revision: { resultado: 'columnas' } })
    expect(await demo.entregar(await archivoDePrueba(false))).toMatchObject({ versionPlantilla: 2 })
    // La anterior se conserva para mirar lo que se entregó con ella.
    expect(await demo.plantilla(1)).toEqual(vieja)
    expect((await falla(demo.plantilla(9)))[0]).toBe('no-existe')
  })

  it('los archivos de ejemplo siguen a la plantilla, aunque tenga otras reglas', async () => {
    const base = { obligatoria: true } as const
    await demo.publicarPlantilla([
      { ...base, id: 'a', nombre: 'Sede', tipo: 'lista', opciones: ['Única'] },
      { ...base, id: 'b', nombre: 'Tasa', tipo: 'numero', soloEnteros: false, minimo: 0.5, maximo: 1 },
      { ...base, id: 'c', nombre: 'Inicio', tipo: 'fecha', formato: 'AAAA-MM-DD' },
    ])
    await comoUniversidad()
    expect(await demo.entregar(await archivoDePrueba(false))).toMatchObject({ filas: 64 })
    const error = await demo.entregar(await archivoDePrueba(true)).catch((e: unknown) => e)
    expect(error).toMatchObject({ codigo: 'no-cumple', revision: { resultado: 'celdas' } })
  })

  it('abre otro periodo, que pasa a ser el vigente', async () => {
    expect((await falla(demo.abrirPeriodo({ nombre: '2026-2', cierra: '2027-06-30' })))[1]).toContain('Ya existe')
    expect((await falla(demo.abrirPeriodo({ nombre: '2027-1', cierra: '2026-12-21' })))[1]).toContain('ya pasó')
    await demo.abrirPeriodo({ nombre: '2027-1', cierra: '2027-06-30' })
    expect((await demo.periodos()).map((p) => p.nombre)).toEqual(['2027-1', '2026-2'])
  })

  it('avisa de cada cambio y puede volver al principio', async () => {
    let avisos = 0
    const dejar = demo.alCambiar(() => avisos++)
    await demo.aprobar('ejemplo-5')
    expect(avisos).toBe(1)
    await demo.reiniciar()
    dejar()
    expect((await demo.entregas()).find((e) => e.id === 'ejemplo-5')?.estado).toBe('en-revision')
    expect(avisos).toBe(2)
  })
})

describe('periodos', () => {
  const periodo = { id: 'p', nombre: '2026-2', cierra: '2027-01-29' }

  it.each([
    ['2026-12-22T15:00:00Z', 'Cierra el viernes 29 de enero de 2027. Quedan 38 días.', true],
    ['2027-01-28T15:00:00Z', 'Cierra el viernes 29 de enero de 2027. Queda 1 día.', true],
    // 4:30 a. m. UTC del 30 todavía es 29 en Medellín.
    ['2027-01-30T04:30:00Z', 'Cierra hoy a la medianoche.', true],
    ['2027-01-30T05:30:00Z', 'Cerró el viernes 29 de enero de 2027.', false],
  ])('el %s: %s', (momento, texto, abierto) => {
    expect(textoDelCierre(periodo, new Date(momento)).replaceAll('\u00a0', ' ')).toBe(texto)
    expect(estaAbierto(periodo, new Date(momento))).toBe(abierto)
  })

  it('escribe cuándo pasó algo', () => {
    const escribir = (iso: string) => escribirMomento(iso, AHORA).replace(/\s/g, ' ')
    expect(escribir('2026-12-22T14:05:00Z')).toBe('hoy, 9:05 a. m.')
    expect(escribir('2026-12-21T21:05:00Z')).toBe('ayer, 4:05 p. m.')
    expect(escribir('2026-12-10T21:05:00Z')).toBe('10 dic 2026')
  })

  it.each([
    ['2026-12-22T14:05:00Z', 'hoy a las 9:05 a. m.'],
    ['2026-12-21T18:05:00Z', 'ayer a la 1:05 p. m.'],
    ['2026-12-21T15:05:00Z', 'ayer a las 10:05 a. m.'],
    ['2026-12-10T21:05:00Z', 'el 10 de diciembre'],
    ['2025-12-10T21:05:00Z', 'el 10 de diciembre de 2025'],
  ])('dentro de una frase, %s es «%s»', (momento, texto) => {
    expect(momentoEnFrase(momento, AHORA).replace(/\s/g, ' ')).toBe(texto)
  })
})
