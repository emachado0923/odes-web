import { useEffect, useEffectEvent, useState } from 'react'

const traeArchivos = (evento: DragEvent) => evento.dataTransfer?.types.includes('Files') ?? false

/**
 * Recibe archivos soltados en cualquier parte de la página: así nadie falla el
 * blanco y el navegador nunca abre el archivo en lugar del sitio. Devuelve si
 * hay uno encima.
 */
export function useArrastre(activo: boolean, recibir: (archivos: File[]) => void): boolean {
  const [encima, setEncima] = useState(false)
  const alSoltar = useEffectEvent(recibir)

  useEffect(() => {
    let salida: ReturnType<typeof setTimeout> | undefined
    const sobre = (evento: DragEvent) => {
      if (!traeArchivos(evento)) return
      evento.preventDefault()
      if (evento.dataTransfer) evento.dataTransfer.dropEffect = activo ? 'copy' : 'none'
      clearTimeout(salida)
      setEncima(activo)
    }
    const fuera = (evento: DragEvent) => {
      // Sin destino, el puntero salió de la ventana. Safari nunca lo dice: espera a ver si sigue encima.
      if (evento.relatedTarget === null) salida = setTimeout(() => setEncima(false), 100)
    }
    const soltar = (evento: DragEvent) => {
      if (!traeArchivos(evento)) return
      evento.preventDefault()
      clearTimeout(salida)
      setEncima(false)
      const archivos = [...(evento.dataTransfer?.files ?? [])]
      if (activo && archivos.length > 0) alSoltar(archivos)
    }
    window.addEventListener('dragenter', sobre)
    window.addEventListener('dragover', sobre)
    window.addEventListener('dragleave', fuera)
    window.addEventListener('drop', soltar)
    return () => {
      clearTimeout(salida)
      window.removeEventListener('dragenter', sobre)
      window.removeEventListener('dragover', sobre)
      window.removeEventListener('dragleave', fuera)
      window.removeEventListener('drop', soltar)
    }
  }, [activo])

  return activo && encima
}
