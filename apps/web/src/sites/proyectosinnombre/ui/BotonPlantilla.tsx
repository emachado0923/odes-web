import type { Periodo } from '../datos/contrato'
import { crearPlantilla, nombreDePlantilla } from '../plantilla/crearPlantilla'
import type { Plantilla } from '../plantilla/plantilla'
import { descargar } from './descargar'
import Icono from './Icono'

interface Props {
  plantilla: Plantilla
  periodo?: Periodo
  className?: string
}

/** Descarga la plantilla vigente. El archivo se arma aquí mismo, desde su definición. */
export default function BotonPlantilla({ plantilla, periodo, className = 'psn-boton psn-boton--secundario' }: Props) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => descargar(crearPlantilla(plantilla), nombreDePlantilla(plantilla, periodo?.nombre))}
    >
      <Icono nombre="descargar" />
      Descargar la plantilla
    </button>
  )
}
