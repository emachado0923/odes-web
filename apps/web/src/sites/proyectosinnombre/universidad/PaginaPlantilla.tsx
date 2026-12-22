import { momentoEnFrase } from '../datos/periodos'
import { servicio } from '../datos/servicio'
import { ejemploDe, HOJA_DATOS, reglaDe } from '../plantilla/plantilla'
import BotonPlantilla from '../ui/BotonPlantilla'
import { useConsulta } from '../ui/datos'
import Encabezado from '../ui/Encabezado'
import Espera from '../ui/Espera'
import FichaColumna from '../ui/FichaColumna'
import { conPunto } from '../ui/textos'

async function consultar() {
  const [[periodo], plantilla] = await Promise.all([servicio.periodos(), servicio.plantilla()])
  return { periodo, plantilla }
}

/** Qué va en cada columna, igual que en la hoja de ayuda del archivo. */
export default function PaginaPlantilla() {
  const datos = useConsulta(consultar)
  if (datos.estado !== 'listo') return <Espera consulta={datos} />
  const { periodo, plantilla } = datos.datos
  return (
    <>
      <Encabezado
        titulo="Plantilla"
        bajada={`Escribe una fila por registro en la hoja «${HOJA_DATOS}», desde la fila 2. No cambies los títulos ni su orden.`}
      >
        <BotonPlantilla plantilla={plantilla} periodo={periodo} className="psn-boton" />
      </Encabezado>
      <section className="psn-panel" aria-labelledby="psn-columnas">
        <div className="psn-panel__cabeza">
          <div>
            <h2 id="psn-columnas">Qué va en cada columna</h2>
            <p>{conPunto(`Versión ${plantilla.version}, publicada ${momentoEnFrase(plantilla.publicada)}`)}</p>
          </div>
        </div>
        <table className="psn-tabla psn-tabla--apilable">
          <thead>
            <tr>
              <th scope="col">Columna</th>
              <th scope="col">Qué va</th>
              <th scope="col">Ejemplo</th>
              <th scope="col">Obligatoria</th>
            </tr>
          </thead>
          <tbody>
            {plantilla.columnas.map((columna, i) => (
              <tr key={columna.id}>
                <td>
                  <span className="psn-con-ficha">
                    <FichaColumna indice={i} tipo={columna.tipo} />
                    <span className="psn-tabla__titulo">{columna.nombre}</span>
                  </span>
                </td>
                <td>{reglaDe(columna)}</td>
                <td data-rotulo={ejemploDe(columna) ? 'Ejemplo' : undefined}>{ejemploDe(columna)}</td>
                <td data-rotulo="Obligatoria">{columna.obligatoria ? 'Sí' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
