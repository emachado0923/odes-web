import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it } from 'vitest'
import { rutas } from '../../router'
import { NOMBRE_POLITICA, RUTA_PGIE, TEMAS, URL_DOCUMENTO, rutaTema } from './rutas'

/*
 * Se prueba a través del router real: la rama se carga diferida, como en el sitio. Solo se mira la estructura que
 * dan el marco (PgieSitio), la navegación, la órbita, la plantilla PaginaTema, la portada y el 404; el texto de cada
 * página temática no se toca aquí.
 */

function renderizarEn(ruta: string) {
  const router = createMemoryRouter(rutas, { initialEntries: [ruta] })
  render(<RouterProvider router={router} />)
  return router
}

/** Cabecera y pie oficiales de sapiencia.gov.co alrededor del micrositio. */
function comprobarMarcoOficial() {
  const raiz = document.querySelector('.pgie')
  expect(raiz).toHaveClass('sap-oficial')
  expect(raiz).toHaveAttribute('lang', 'es-CO')
  // Por clase y no por getByRole: la apertura de PaginaTema es un <header> dentro del <main>, que para el navegador
  // no es banner pero aria-query sí lo cuenta.
  const cabecera = document.querySelector<HTMLElement>('.sap-cabecera')!
  expect(screen.getAllByRole('banner')).toContain(cabecera)
  expect(cabecera).toHaveTextContent('Nosotros')
  expect(
    screen.getByRole('link', { name: /^Sapiencia, Agencia de Educación Postsecundaria de Medellín, y Alcaldía de Medellín/ }),
  ).toHaveAttribute('href', 'https://sapiencia.gov.co/')
  const pie = document.querySelector<HTMLElement>('.sap-pie')!
  expect(screen.getAllByRole('contentinfo')).toContain(pie)
  expect(pie).toHaveTextContent('Fecha última actualización')
  expect(within(pie).getByRole('link', { name: /^Mapa del Sitio/ })).toBeInTheDocument()
  // La barra del micrositio va entre la cabecera y el pie, y el <main> también.
  const barra = screen.getByRole('navigation', { name: 'Temas de la política' })
  const principal = screen.getByRole('main')
  expect(cabecera.compareDocumentPosition(barra) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(barra.compareDocumentPosition(principal) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(principal.compareDocumentPosition(pie) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
}

describe('Política de Gestión de la Información Estadística: portada', () => {
  it('título, cabecera y pie oficiales, y la descarga del documento completo', async () => {
    renderizarEn(RUTA_PGIE)

    const h1 = await screen.findByRole('heading', { level: 1, name: NOMBRE_POLITICA })
    expect(screen.getAllByRole('heading', { level: 1 })).toEqual([h1])
    expect(screen.getByRole('main')).toContainElement(h1)
    expect(document.title).toBe(`${NOMBRE_POLITICA} · Observatorio de Sapiencia`)
    comprobarMarcoOficial()

    const descarga = screen.getByRole('link', { name: /^Descargar la política \(PDF\)/ })
    expect(descarga).toHaveAttribute('href', URL_DOCUMENTO)
    expect(descarga).toHaveAttribute('download')
  })

  it('la barra del micrositio enlaza la portada y los ocho temas, en orden', async () => {
    renderizarEn(RUTA_PGIE)
    await screen.findByRole('heading', { level: 1, name: NOMBRE_POLITICA })

    const barra = screen.getByRole('navigation', { name: 'Temas de la política' })
    expect(within(barra).getByRole('link', { name: `${NOMBRE_POLITICA}: inicio` })).toHaveAttribute('href', RUTA_PGIE)
    const lista = within(barra).getByRole('list')
    const enlaces = within(lista).getAllByRole('link')
    expect(enlaces.map((e) => [e.textContent, e.getAttribute('href')])).toEqual(
      TEMAS.map((tema) => [tema.titulo, rutaTema(tema)]),
    )
    // En la portada ningún tema es el actual.
    for (const enlace of enlaces) expect(enlace).not.toHaveAttribute('aria-current')
    expect(TEMAS).toHaveLength(8)
  })

  it('las tarjetas de la órbita llevan a cada tema', async () => {
    renderizarEn(RUTA_PGIE)
    await screen.findByRole('heading', { level: 1, name: NOMBRE_POLITICA })

    const temas = screen.getByRole('region', { name: 'Explora la política por temas' })
    const destinos = within(temas)
      .getAllByRole('link')
      .map((e) => e.getAttribute('href'))
    expect(destinos).toEqual(TEMAS.map(rutaTema))
  })

  it('«Saltar al contenido» es lo primero de la página y lleva el foco al <main>', async () => {
    renderizarEn(RUTA_PGIE)
    await screen.findByRole('heading', { level: 1, name: NOMBRE_POLITICA })

    const saltar = screen.getByRole('link', { name: 'Saltar al contenido' })
    const principal = screen.getByRole('main')
    expect(saltar).toHaveAttribute('href', `#${principal.id}`)
    expect(document.querySelector('.pgie a')).toBe(saltar)
    fireEvent.click(saltar)
    expect(principal).toHaveFocus()
  })
})

describe('Política de Gestión de la Información Estadística: páginas por tema', () => {
  it.each(TEMAS.map((tema) => [tema.slug, tema] as const))('/pgie/%s', async (_slug, tema) => {
    const router = renderizarEn(rutaTema(tema))

    const h1 = await screen.findByRole('heading', { level: 1, name: tema.pregunta })
    expect(screen.getAllByRole('heading', { level: 1 })).toEqual([h1])
    expect(screen.getByRole('main')).toContainElement(h1)
    expect(document.title).toBe(`${tema.titulo} · ${NOMBRE_POLITICA}`)
    expect(router.state.location.pathname).toBe(rutaTema(tema))
    comprobarMarcoOficial()

    // La órbita de ubicación marca el tema actual, y solo ese.
    const orbita = screen.getByRole('navigation', { name: 'Los ocho temas de la política' })
    const puntos = within(orbita).getAllByRole('link')
    expect(puntos.map((e) => e.getAttribute('href'))).toEqual(TEMAS.map(rutaTema))
    const actuales = puntos.filter((e) => e.getAttribute('aria-current') === 'page')
    expect(actuales).toHaveLength(1)
    expect(actuales[0]).toHaveAttribute('href', rutaTema(tema))
    expect(actuales[0]).toHaveTextContent(tema.titulo)

    // La barra del micrositio también lo marca.
    const barra = screen.getByRole('navigation', { name: 'Temas de la política' })
    expect(within(barra).getByRole('link', { name: tema.titulo })).toHaveAttribute('aria-current', 'page')

    // Las migas terminan en el tema.
    const migas = screen.getByRole('navigation', { name: 'Estás en' })
    expect(within(migas).getByRole('link', { name: NOMBRE_POLITICA })).toHaveAttribute('href', RUTA_PGIE)
    expect(within(migas).getByText(tema.titulo)).toHaveAttribute('aria-current', 'page')

    const saltar = screen.getByRole('link', { name: 'Saltar al contenido' })
    expect(saltar).toHaveAttribute('href', `#${screen.getByRole('main').id}`)
  })

  it('pasar a otro tema desde la barra es navegación interna', async () => {
    const router = renderizarEn(rutaTema(TEMAS[0]))
    await screen.findByRole('heading', { level: 1, name: TEMAS[0].pregunta })

    const barra = screen.getByRole('navigation', { name: 'Temas de la política' })
    fireEvent.click(within(barra).getByRole('link', { name: TEMAS[1].titulo }))
    expect(await screen.findByRole('heading', { level: 1, name: TEMAS[1].pregunta })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(rutaTema(TEMAS[1]))
  })
})

describe('Política de Gestión de la Información Estadística: 404', () => {
  it('/pgie/no-existe muestra el 404 propio de la rama, con el marco oficial y los temas', async () => {
    renderizarEn('/pgie/no-existe')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Esta página no existe dentro de la política' }),
    ).toBeInTheDocument()
    expect(document.title).toBe(`Página no encontrada · ${NOMBRE_POLITICA}`)
    expect(screen.queryByText('La dirección que buscas no existe o cambió de lugar.')).not.toBeInTheDocument()
    comprobarMarcoOficial()

    const principal = screen.getByRole('main')
    expect(within(principal).getByRole('link', { name: 'portada de la política' })).toHaveAttribute('href', RUTA_PGIE)
    for (const tema of TEMAS) {
      expect(within(principal).getByRole('link', { name: tema.titulo })).toHaveAttribute('href', rutaTema(tema))
    }
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', `#${principal.id}`)
  })
})
