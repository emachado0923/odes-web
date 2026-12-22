import type { Consulta } from './datos'

/** Mientras llegan los datos o si no llegaron. El esqueleto aparece solo si la espera se nota. */
export default function Espera({ consulta }: { consulta: Exclude<Consulta<unknown>, { estado: 'listo' }> }) {
  if (consulta.estado === 'cargando') {
    return (
      <div className="psn-espera" role="status">
        <span className="psn-oculto">Cargando…</span>
        <span className="psn-espera__titulo" />
        <span className="psn-espera__bloque" />
      </div>
    )
  }
  return (
    <div className="psn-aviso psn-aviso--mal" role="alert">
      <p>{consulta.mensaje}</p>
      <button type="button" className="psn-boton psn-boton--secundario" onClick={consulta.reintentar}>
        Intentar otra vez
      </button>
    </div>
  )
}
