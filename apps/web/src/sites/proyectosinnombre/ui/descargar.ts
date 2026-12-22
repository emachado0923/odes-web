import { TIPO_XLSX } from '../excel/crearLibro'

/** Guarda en el equipo un archivo que ya está en el navegador. */
export function descargar(contenido: Blob | Uint8Array<ArrayBuffer>, nombre: string, tipo = TIPO_XLSX) {
  const url = URL.createObjectURL(contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo }))
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  document.body.append(enlace)
  enlace.click()
  enlace.remove()
  // Safari todavía lee la URL después del clic.
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
