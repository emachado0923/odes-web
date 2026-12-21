/**
 * Arma la cita de una cifra de Sapiencia con los elementos que fija la
 * Tabla 58 (sección 13.13), en su orden: Sapiencia, nombre del producto,
 * versión o fecha de corte, fecha de consulta y dirección estable. El documento
 * no da una puntuación propia, así que los elementos van separados por comas,
 * como en la tabla. Si la cifra es preliminar, la cita lo dice (Tabla 58,
 * «Cifras preliminares»).
 */
import { useId, useRef, useState, type ChangeEvent } from 'react'

function hoyIso(): string {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

function fechaLarga(iso: string): string {
  const [a, m, d] = iso.split('-').map(Number)
  if (!a || !m || !d) return ''
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(a, m - 1, d))
}

/** Copia con la API del portapapeles y, si no está, con una selección temporal. */
async function copiar(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto)
      return true
    }
  } catch {
    // Sigue con el respaldo.
  }
  const area = document.createElement('textarea')
  area.value = texto
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  area.remove()
  return ok
}

export default function ArmarCita() {
  const id = useId()
  const [producto, setProducto] = useState('')
  const [version, setVersion] = useState('')
  const [consulta, setConsulta] = useState(hoyIso)
  const [direccion, setDireccion] = useState('')
  const [preliminar, setPreliminar] = useState(false)
  const [estado, setEstado] = useState('')
  const salida = useRef<HTMLParagraphElement>(null)

  /** Al cambiar un campo se borra el aviso de copia, que ya no corresponde. */
  function cambia(fijar: (v: string) => void) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      fijar(e.target.value)
      setEstado('')
    }
  }

  const partes = [
    { valor: 'Sapiencia', vacio: false },
    { valor: producto.trim() || '[nombre del producto]', vacio: !producto.trim() },
    { valor: version.trim() || '[versión o fecha de corte]', vacio: !version.trim() },
    { valor: fechaLarga(consulta) || '[fecha de consulta]', vacio: !fechaLarga(consulta) },
    { valor: direccion.trim() || '[dirección estable del producto]', vacio: !direccion.trim() },
  ]
  const texto = `${partes.map((p) => p.valor).join(', ')}${preliminar ? ' (cifra preliminar)' : ''}.`
  const faltan = partes.filter((p) => p.vacio).length

  async function alCopiar() {
    const ok = await copiar(texto)
    if (ok) {
      setEstado(faltan ? 'Cita copiada. Aún tiene espacios por llenar entre corchetes.' : 'Cita copiada.')
    } else {
      const sel = window.getSelection()
      if (salida.current && sel) {
        const rango = document.createRange()
        rango.selectNodeContents(salida.current)
        sel.removeAllRanges()
        sel.addRange(rango)
      }
      setEstado('No se pudo copiar. La cita quedó seleccionada: cópiala con Ctrl+C o Cmd+C.')
    }
  }

  return (
    <div className="pg-co-cita">
      <div className="pg-co-cita-campos">
        <div className="pg-co-campo">
          <label htmlFor={`${id}-producto`}>Nombre del producto</label>
          <input id={`${id}-producto`} type="text" value={producto} onChange={cambia(setProducto)} />
        </div>
        <div className="pg-co-campo">
          <label htmlFor={`${id}-version`}>Versión o fecha de corte</label>
          <input id={`${id}-version`} type="text" value={version} onChange={cambia(setVersion)} />
        </div>
        <div className="pg-co-campo">
          <label htmlFor={`${id}-consulta`}>Fecha en que la consultaste</label>
          <input id={`${id}-consulta`} type="date" value={consulta} onChange={cambia(setConsulta)} />
        </div>
        <div className="pg-co-campo">
          <label htmlFor={`${id}-direccion`}>Dirección estable del producto</label>
          <input
            id={`${id}-direccion`}
            type="url"
            inputMode="url"
            value={direccion}
            onChange={cambia(setDireccion)}
          />
        </div>
        <label className="pg-co-casilla">
          <input type="checkbox" checked={preliminar} onChange={(e) => {
              setPreliminar(e.target.checked)
              setEstado('')
            }} />
          <span>La cifra está señalada como preliminar</span>
        </label>
      </div>

      <div className="pg-co-cita-resultado">
        <p className="pg-co-cita-rotulo" id={`${id}-rotulo`}>
          Tu cita
        </p>
        <p className="pg-co-cita-texto" ref={salida} aria-labelledby={`${id}-rotulo`}>
          {partes.map((p, i) => (
            <span key={i}>
              {i > 0 && ', '}
              <span className={p.vacio ? 'pg-co-cita-hueco' : undefined}>{p.valor}</span>
            </span>
          ))}
          {preliminar && ' (cifra preliminar)'}.
        </p>
        <button type="button" className="pg-co-copiar" onClick={alCopiar}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
            <rect x="7" y="7" width="10" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M13 4.5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span>Copiar</span>
        </button>
        <p className="pg-co-cita-estado" role="status" aria-live="polite">
          {estado}
        </p>
        <p className="pg-co-cita-recuerda">
          <strong>Recuerda:</strong> si transformaste los datos, dilo junto a la cita.
        </p>
      </div>
    </div>
  )
}
