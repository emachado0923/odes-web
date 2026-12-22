import { letraDeColumna } from '../excel/fechas'
import type { TipoColumna } from '../plantilla/plantilla'

/** La letra de la columna en Excel, con el color de su tipo de dato. */
export default function FichaColumna({ indice, tipo }: { indice: number; tipo: TipoColumna }) {
  return <span className={`psn-ficha psn-ficha--${tipo}`}>{letraDeColumna(indice)}</span>
}
