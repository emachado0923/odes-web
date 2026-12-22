import { Link } from 'react-router'
import type { Entrega } from '../datos/contrato'
import { escribirMomento, vigentes } from '../datos/periodos'
import { servicio } from '../datos/servicio'
import { RUTAS } from '../proyecto'
import BotonArchivo from '../ui/BotonArchivo'
import { useConsulta } from '../ui/datos'
import Encabezado from '../ui/Encabezado'
import Espera from '../ui/Espera'
import Estado from '../ui/Estado'
import { contar } from '../ui/textos'

async function consultar() {
  const [periodos, entregas] = await Promise.all([servicio.periodos(), servicio.misEntregas()])
  return periodos
    .map((periodo) => {
      const [vigente] = vigentes(entregas, periodo.id).values()
      return { periodo, vigente: vigente as Entrega | undefined, entregas: entregas.filter((e) => e.periodoId === periodo.id) }
    })
    .filter((grupo) => grupo.entregas.length > 0)
}

export default function PaginaHistorial() {
  const datos = useConsulta(consultar)
  if (datos.estado !== 'listo') return <Espera consulta={datos} />
  return (
    <>
      <Encabezado
        titulo="Historial"
        bajada="Todos los archivos que has enviado. En cada periodo cuenta el último; los anteriores quedan aquí para consultarlos."
      />
      {datos.datos.length === 0 ? (
        <section className="psn-panel psn-vacio">
          <h2>Todavía no has enviado archivos</h2>
          <p>Cuando envíes el primero, aquí verás su fecha, la respuesta del Observatorio y una copia para descargar.</p>
          <Link className="psn-boton" to={RUTAS.inicio}>
            Ir a la entrega
          </Link>
        </section>
      ) : null}
      {datos.datos.map(({ periodo, vigente, entregas }) => (
        <section key={periodo.id} className="psn-panel" aria-labelledby={`periodo-${periodo.id}`}>
          <div className="psn-panel__cabeza">
            <h2 id={`periodo-${periodo.id}`}>Periodo {periodo.nombre}</h2>
          </div>
          <table className="psn-tabla psn-tabla--apilable psn-tabla--estados">
            <thead>
              <tr>
                <th scope="col">Archivo</th>
                <th scope="col">Enviado</th>
                <th scope="col">Estado</th>
                <td />
              </tr>
            </thead>
            <tbody>
              {entregas.map((entrega) => (
                <tr key={entrega.id}>
                  <td className="psn-tabla__archivo">
                    <span className="psn-tabla__titulo">{entrega.archivo}</span>
                    <span className="psn-tabla__nota">
                      {contar(entrega.filas, 'fila')}
                      {entrega.comentario ? `. Te pidieron: ${entrega.comentario}` : ''}
                    </span>
                  </td>
                  <td className="psn-tabla__fecha" data-rotulo="Enviado">{escribirMomento(entrega.enviada)}</td>
                  <td className="psn-tabla__estado">
                    <Estado estado={entrega === vigente ? entrega.estado : 'reemplazada'} />
                  </td>
                  <td className="psn-tabla__acciones">
                    <BotonArchivo entrega={entrega} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  )
}
