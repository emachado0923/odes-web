import { configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { rutas } from '../../router'
import { archivoDePrueba, CONTRASENA_EJEMPLO } from './datos/ejemplo'
import { demostracion, servicio } from './datos/servicio'
import { NOMBRE, RUTAS } from './proyecto'

/*
 * Lo que hace cada persona, a través del router real y con la demostración de
 * verdad: ingresar, soltar un Excel, corregirlo, enviarlo, responderle y
 * cambiar la plantilla. Las reglas de la revisión y del servicio se prueban
 * aparte (plantilla/, excel/ y datos/).
 */

// Revisar un archivo tarda a propósito medio segundo (universidad/PaginaEntrega) y con
// el equipo ocupado el segundo que se espera por defecto no alcanza.
configure({ asyncUtilTimeout: 4_000 })
vi.setConfig({ testTimeout: 20_000 })

// jsdom no desplaza la página.
Element.prototype.scrollIntoView = () => {}

beforeEach(async () => {
  sessionStorage.clear()
  localStorage.clear()
  await demostracion?.reiniciar()
})

function abrir(ruta: string) {
  const router = createMemoryRouter(rutas, { initialEntries: [ruta] })
  render(<RouterProvider router={router} />)
  return router
}

const titulo = (nombre: string | RegExp) => screen.findByRole('heading', { level: 1, name: nombre })
const pulsar = (nombre: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: nombre }))
const escribir = (campo: string, texto: string) => fireEvent.change(screen.getByLabelText(campo), { target: { value: texto } })

async function abrirComo(usuario: string, ruta: string = RUTAS.inicio) {
  await servicio.ingresar(usuario, CONTRASENA_EJEMPLO)
  return abrir(ruta)
}

/** Arrastra los archivos desde el escritorio y los suelta en cualquier parte de la página. */
async function soltar(...archivos: File[]) {
  const carga = { dataTransfer: { types: ['Files'], files: archivos } }
  // Primero pasan por encima: la zona lo anuncia apenas está atenta.
  await waitFor(() => {
    fireEvent.dragEnter(document.body, carga)
    expect(screen.getByRole('heading', { name: 'Suéltalo para revisarlo' })).toBeInTheDocument()
  })
  fireEvent.drop(document.body, carga)
}

describe('ingreso', () => {
  it('sin sesión, cualquier página pide ingresar y al entrar muestra la que se pidió', async () => {
    abrir(RUTAS.historial)

    await titulo(NOMBRE)
    expect(document.title).toBe(`Ingreso · ${NOMBRE}`)
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
    expect(document.querySelector('.psn')).toHaveAttribute('lang', 'es-CO')
    // La plantilla se puede bajar sin cuenta.
    expect(await screen.findByRole('button', { name: /^Descargar la plantilla/ })).toBeInTheDocument()

    escribir('Usuario', 'universidad-uno')
    escribir('Contraseña', CONTRASENA_EJEMPLO)
    pulsar('Ingresar')

    await titulo('Historial')
    expect(screen.getByText('Universidad Uno')).toBeInTheDocument()
  })

  it('dice qué falta, lleva el foco al campo y no revela cuál de los dos datos está mal', async () => {
    abrir(RUTAS.inicio)
    await titulo(NOMBRE)

    pulsar('Ingresar')
    expect(screen.getByLabelText('Usuario')).toHaveFocus()
    expect(screen.getByLabelText('Usuario')).toHaveAccessibleDescription('Escribe tu usuario.')
    expect(screen.getByLabelText('Contraseña')).toBeInvalid()

    escribir('Usuario', 'universidad-uno')
    escribir('Contraseña', 'otra')
    pulsar('Ingresar')
    const conUsuario = (await screen.findByRole('alert')).textContent
    escribir('Usuario', 'no-existe')
    pulsar('Ingresar')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(conUsuario ?? ''))
    expect(screen.getByRole('heading', { level: 1, name: NOMBRE })).toBeInTheDocument()
  })

  it('cada rol ve su menú, y una página del otro lo dice sin sacarlo del sitio', async () => {
    await abrirComo('universidad-uno', RUTAS.cuentas)

    await titulo('Tu cuenta no tiene esta página')
    const menu = screen.getByRole('navigation', { name: 'Secciones' })
    expect(within(menu).getAllByRole('link').map((enlace) => enlace.textContent)).toEqual(['Entrega', 'Historial', 'Plantilla'])
    fireEvent.click(screen.getByRole('link', { name: 'Ir a mi entrega' }))
    await titulo(/^Entrega del periodo/)
  })

  it('cerrar sesión lleva al ingreso sin decir que la sesión se perdió', async () => {
    const router = await abrirComo('universidad-uno', RUTAS.plantilla)
    await titulo('Plantilla')

    fireEvent.click(screen.getByRole('link', { name: 'Cerrar sesión' }))
    await titulo(NOMBRE)
    await waitFor(() => expect(router.state.location.pathname).toBe(RUTAS.inicio))
    expect(screen.queryByText(/Tu sesión terminó/)).not.toBeInTheDocument()
    expect(await servicio.sesion()).toBeNull()
  })

  it('si la sesión se pierde, lo dice y vuelve a la misma página al ingresar', async () => {
    const router = await abrirComo('universidad-uno', RUTAS.plantilla)
    await titulo('Plantilla')

    sessionStorage.clear()
    fireEvent.click(screen.getByRole('link', { name: 'Historial' }))
    expect(await screen.findByText('Tu sesión terminó. Ingresa otra vez.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(RUTAS.historial)

    pulsar('Universidad Uno')
    await titulo('Historial')
  })
})

describe('entrega de la universidad', () => {
  it('un archivo con errores no se envía: dice celda por celda qué corregir', async () => {
    await abrirComo('universidad-seis')
    await titulo(/^Entrega del periodo/)

    await soltar(archivoDePrueba(await servicio.plantilla(), true))
    const resultado = await screen.findByRole('heading', { name: 'Faltan 6 celdas por corregir' })
    expect(resultado).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Enviar la entrega' })).not.toBeInTheDocument()

    const filas = () => within(screen.getByRole('table', { name: 'Celdas por corregir' })).getAllByRole('row').slice(1)
    expect(filas()).toHaveLength(6)
    expect(filas()[0]).toHaveTextContent('D8Estudiantes1.240Escribe solo la cifra: 1240, sin puntos, letras ni símbolos.')

    // Elegir una columna deja solo sus celdas.
    const corte = screen.getByRole('button', { name: /Fecha de corte/ })
    fireEvent.click(corte)
    expect(corte).toHaveAttribute('aria-pressed', 'true')
    expect(filas()).toHaveLength(2)
    expect(await servicio.misEntregas()).toEqual([])
  })

  it('un archivo que cumple se envía solo cuando la universidad lo confirma', async () => {
    await abrirComo('universidad-seis')
    await titulo(/^Entrega del periodo/)

    const archivo = archivoDePrueba(await servicio.plantilla(), false)
    await soltar(archivo)
    expect(await screen.findByRole('heading', { name: `${archivo.name} cumple la plantilla` })).toHaveFocus()
    expect(await servicio.misEntregas()).toEqual([])

    pulsar('Enviar la entrega')
    const confirmacion = await screen.findByRole('region', { name: 'Entrega enviada' })
    expect(within(confirmacion).getByRole('heading')).toHaveFocus()
    expect(confirmacion).toHaveTextContent('En revisión')
    expect(confirmacion).toHaveTextContent(/El Observatorio la revisa y aquí verás su respuesta\..+La enviaste hoy a las? /)
    expect(await servicio.misEntregas()).toMatchObject([{ archivo: archivo.name, filas: 64, estado: 'en-revision' }])
    // Ya no hay nada que hacer: reemplazarla se ofrece aparte y sin ser la acción principal.
    expect(screen.getByRole('heading', { name: '¿Algo cambió?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Elegir otro archivo' })).toHaveClass('psn-boton--secundario')
  })

  it('una entrega aprobada dice que está completa y no invita a cambiarla', async () => {
    await abrirComo('universidad-tres')
    await titulo(/^Entrega del periodo/)

    expect(screen.getByRole('region', { name: 'Tu entrega está completa' })).toHaveTextContent('Aprobada')
    expect(screen.queryByRole('button', { name: 'Elegir archivo' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Elegir otro archivo' })).toHaveClass('psn-boton--secundario')
    // Aun así se puede reemplazar: soltar un archivo lo revisa como siempre.
    await soltar(archivoDePrueba(await servicio.plantilla(), true))
    await screen.findByRole('heading', { name: 'Faltan 6 celdas por corregir' })
    expect(screen.getByText('Este no se envió: sigue contando el que ya entregaste.')).toBeInTheDocument()
  })

  it('un archivo de otro tipo o dos a la vez explican qué hacer', async () => {
    await abrirComo('universidad-seis')
    await titulo(/^Entrega del periodo/)

    await soltar(new File(['a;b\n1;2'], 'datos.csv', { type: 'text/csv' }))
    expect(await screen.findByRole('heading', { name: 'Es un archivo CSV' })).toHaveFocus()

    const plantilla = await servicio.plantilla()
    await soltar(archivoDePrueba(plantilla, false), archivoDePrueba(plantilla, true))
    expect(await screen.findByRole('heading', { name: 'Soltaste 2 archivos y la entrega es uno solo' })).toBeInTheDocument()
    expect(await servicio.misEntregas()).toEqual([])
  })

  it('una entrega devuelta muestra qué pidió el Observatorio', async () => {
    await abrirComo('universidad-cuatro')
    await titulo(/^Entrega del periodo/)

    const devuelta = screen.getByRole('region', { name: 'Falta corregir tu entrega' })
    expect(devuelta).toHaveTextContent('Devuelta')
    expect(devuelta).toHaveTextContent(/trae los mismos valores del periodo anterior/)
    expect(screen.getByRole('button', { name: 'Elegir archivo' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Suelta aquí el archivo corregido' })).toBeInTheDocument()
  })
})

describe('administración', () => {
  it('las entregas empiezan por lo que está por revisar y terminan en quien falta, igual que la barra y los filtros', async () => {
    await abrirComo('administracion')
    await titulo(/^Entregas del periodo/)

    expect(screen.getByText(/universidades han entregado/)).toHaveTextContent('5 de 7 universidades han entregado')
    const celdas = within(screen.getByRole('table')).getAllByRole('row').slice(1).map((fila) => within(fila).getAllByRole('cell'))
    expect(celdas.map((fila) => `${fila[0].textContent}: ${fila[3].textContent}`)).toEqual([
      'Universidad Dos: En revisión',
      'Universidad Siete: En revisión',
      'Universidad Cuatro: Devuelta',
      'Universidad Cinco: Aprobada',
      'Universidad Tres: Aprobada',
      'Universidad Seis: Sin entregar',
      'Universidad Uno: Sin entregar',
    ])
    const filtros = within(screen.getByRole('group', { name: 'Filtrar por estado' })).getAllByRole('button')
    expect(filtros.map((filtro) => filtro.textContent)).toEqual(['Todas 7', 'Por revisar 2', 'Devueltas 1', 'Aprobadas 2', 'Sin entregar 2'])
    const colores = (raiz: ParentNode) => [...raiz.querySelectorAll('.psn-tono')].map((tono) => /psn-tono--([\w-]+)/.exec(tono.className)?.[1])
    const [barra] = document.querySelectorAll('.psn-avance__barra')
    expect([...new Set(colores(barra))]).toEqual(filtros.slice(1).flatMap(colores))
    expect(await screen.findByRole('link', { name: /^Entregas, *2 *por revisar$/ })).toHaveAttribute('aria-current', 'page')
  })

  it('devolver exige decir qué corregir, y la universidad lo recibe', async () => {
    await abrirComo('administracion', RUTAS.entrega('ejemplo-5'))
    await titulo('Universidad Siete')
    // Las primeras filas del archivo se ven sin descargarlo.
    expect(await screen.findByRole('region', { name: 'Filas del archivo' })).toHaveTextContent('Programa de ejemplo 1')

    pulsar('Devolver para corregir')
    const campo = screen.getByLabelText('¿Qué debe corregir la universidad?')
    expect(campo).toHaveFocus()
    pulsar('Devolver la entrega')
    expect(campo).toHaveAccessibleDescription(/Escribe qué debe corregir\./)
    expect(campo).toHaveFocus()

    fireEvent.change(campo, { target: { value: 'Falta la sede sur.' } })
    pulsar('Devolver la entrega')
    const respuesta = await screen.findByRole('region', { name: 'Respuesta' })
    expect(respuesta).toHaveTextContent('Falta la sede sur.')
    await waitFor(() => expect(respuesta).toHaveFocus())

    await servicio.ingresar('universidad-siete', CONTRASENA_EJEMPLO)
    expect(await servicio.misEntregas()).toMatchObject([{ estado: 'devuelta', comentario: 'Falta la sede sur.' }])
  })

  it('aprobar se puede deshacer y ofrece seguir con la siguiente', async () => {
    await abrirComo('administracion', RUTAS.entrega('ejemplo-5'))
    await titulo('Universidad Siete')

    pulsar('Aprobar')
    const respuesta = await screen.findByRole('region', { name: 'Respuesta' })
    expect(respuesta).toHaveTextContent('Aprobada')
    expect(within(respuesta).getByRole('link', { name: 'Revisar la siguiente' })).toHaveAttribute('href', RUTAS.entrega('ejemplo-6'))

    pulsar('Deshacer')
    expect(await screen.findByRole('button', { name: 'Aprobar' })).toBeInTheDocument()
    expect((await servicio.entregas()).find((e) => e.id === 'ejemplo-5')).toMatchObject({ estado: 'en-revision', decidida: null })
  })

  it('una cuenta nueva muestra su contraseña una sola vez', async () => {
    await abrirComo('administracion', RUTAS.cuentas)
    await titulo('Cuentas de las universidades')

    pulsar('Crear una cuenta')
    escribir('Nombre de la universidad', 'Universidad Nueve')
    expect(screen.getByLabelText('Usuario')).toHaveValue('universidad-nueve')
    pulsar('Crear la cuenta')

    const aviso = await screen.findByRole('region', { name: 'Cuenta creada para Universidad Nueve' })
    const contrasena = within(aviso).getAllByRole('definition')[1].textContent ?? ''
    expect(contrasena).toMatch(/^[A-Za-z2-9]{12}$/)
    pulsar('Ya la guardé')
    expect(screen.queryByText(contrasena)).not.toBeInTheDocument()
    expect(await servicio.ingresar('universidad-nueve', contrasena)).toMatchObject({ nombre: 'Universidad Nueve' })
  })

  it('quitar una columna, probar otro tipo de dato o descartar el borrador se puede devolver', async () => {
    await abrirComo('administracion', RUTAS.plantilla)
    await titulo('Plantilla')
    const titulos = () => screen.getAllByLabelText<HTMLInputElement>('Título').map((campo) => campo.value)
    const originales = titulos()
    expect(originales[2]).toBe('Nivel')

    pulsar('Quitar Nivel')
    expect(titulos()).toEqual(originales.toSpliced(2, 1))
    const deshacer = screen.getByRole('button', { name: 'Deshacer' })
    expect(deshacer).toHaveFocus()
    expect(deshacer).toHaveAccessibleDescription('Quitaste Nivel con sus reglas.')
    // Seguir editando no quita la opción de devolverla, y vuelve a su puesto con sus reglas.
    fireEvent.change(screen.getAllByLabelText('Título')[0], { target: { value: 'Código del programa' } })
    pulsar('Deshacer')
    expect(titulos()).toEqual(['Código del programa', ...originales.slice(1)])
    const opciones = screen.getByLabelText<HTMLTextAreaElement>('Opciones, una por línea').value
    expect(opciones).toContain('Técnico profesional')
    await waitFor(() => expect(screen.getAllByLabelText('Título')[2]).toHaveFocus())

    const tipo = screen.getAllByLabelText('Tipo de dato')[2]
    fireEvent.change(tipo, { target: { value: 'texto' } })
    expect(screen.queryByLabelText('Opciones, una por línea')).not.toBeInTheDocument()
    fireEvent.change(tipo, { target: { value: 'lista' } })
    expect(screen.getByLabelText('Opciones, una por línea')).toHaveValue(opciones)

    pulsar('Descartar los cambios')
    expect(titulos()).toEqual(originales)
    expect(screen.getByRole('button', { name: 'Deshacer' })).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Deshacer' })).toHaveAccessibleDescription(
      'Descartaste los cambios. La plantilla sigue como estaba.',
    )
    // El segundo clic de un doble clic en «Descartar» no lo devuelve.
    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }), { detail: 2 })
    expect(titulos()).toEqual(originales)
    pulsar('Deshacer')
    expect(titulos()[0]).toBe('Código del programa')
    // El foco no hereda el lugar de «Deshacer»: otro Enter publicaría sin querer.
    expect(screen.getByRole('button', { name: 'Publicar la versión 2' })).not.toHaveFocus()
    await waitFor(() => expect(screen.getByRole('region', { name: 'Borrador' })).toHaveFocus())
  })

  it('cambiar la plantilla avisa antes de salir sin publicar, y al publicar rige para las entregas nuevas', async () => {
    const router = await abrirComo('administracion', RUTAS.plantilla)
    await titulo('Plantilla')

    pulsar('Agregar una columna')
    await waitFor(() => expect(screen.getAllByLabelText('Título')[6]).toHaveFocus())
    fireEvent.change(screen.getAllByLabelText('Título')[6], { target: { value: 'Correo' } })

    // Salir por el menú o cerrar la sesión se detiene hasta decidir.
    fireEvent.click(screen.getByRole('link', { name: 'Cerrar sesión' }))
    const seguir = await screen.findByRole('button', { name: 'Seguir editando' })
    await waitFor(() => expect(seguir).toHaveFocus())
    expect(screen.getByRole('alert')).toHaveTextContent('Tienes cambios sin publicar.')
    expect(router.state.location.pathname).toBe(RUTAS.plantilla)
    pulsar('Seguir editando')

    fireEvent.click(await screen.findByRole('button', { name: 'Publicar la versión 2' }))
    expect(await screen.findByText(/^Publicaste la versión 2\./)).toBeInTheDocument()
    expect((await servicio.plantilla()).version).toBe(2)
    expect((await servicio.plantilla()).columnas.map((c) => c.nombre).at(-1)).toBe('Correo')
    expect((await servicio.entregas()).every((e) => e.versionPlantilla === 1)).toBe(true)
  })
})
