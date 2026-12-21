/**
 * Personas o beneficios: el ejemplo de la sección 3.13 del documento. Una
 * persona puede recibir un crédito condonable, renovarlo durante varios
 * periodos y obtener después una beca. El lector cambia la unidad de conteo y
 * ve qué se cuenta en cada caso. Sin cifras inventadas: el ejemplo es el del
 * documento.
 */
import { useState } from 'react'

type Modo = 'personas' | 'beneficios'

const BENEFICIOS = [
  { id: 'credito', texto: 'Crédito condonable', varios: false },
  { id: 'renovaciones', texto: 'Renovaciones en varios periodos', varios: true },
  { id: 'beca', texto: 'Beca', varios: false },
] as const

const RESULTADO: Record<Modo, string> = {
  personas: 'Cuentas una persona, sin importar cuántos apoyos haya recibido.',
  beneficios:
    'Cuentas cada apoyo: el crédito, cada renovación y la beca. El total supera al número de personas atendidas.',
}

export default function PersonasOBeneficios() {
  const [modo, setModo] = useState<Modo>('personas')
  return (
    <div className={`pg-cf-pob es-${modo}`}>
      <div className="pg-cf-pob-control" role="group" aria-label="Unidad de conteo">
        {(['personas', 'beneficios'] as const).map((m) => (
          <button
            key={m}
            type="button"
            className={`pg-cf-pob-boton${modo === m ? ' es-activo' : ''}`}
            aria-pressed={modo === m}
            onClick={() => setModo(m)}
          >
            Contar {m}
          </button>
        ))}
      </div>

      <div className="pg-cf-pob-dibujo">
        <p className="pg-cf-pob-persona">
          <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" focusable="false" className="pg-icono">
            <circle cx="20" cy="14" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M9 33c1.8-6 5.7-9 11-9s9.2 3 11 9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="31" cy="9" r="2.6" className="pg-icono-punto" />
          </svg>
          <span>Una persona</span>
        </p>
        <svg className="pg-cf-pob-ramas" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path d="M150 0v14M50 40V26q0-12 12-12h176q12 0 12 12v14M150 14v26" fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
        </svg>
        <ul className="pg-cf-pob-lista">
          {BENEFICIOS.map((b) => (
            <li key={b.id} className={`pg-cf-pob-beneficio${b.varios ? ' es-varios' : ''}`}>
              {b.texto}
            </li>
          ))}
        </ul>
      </div>

      <p className="pg-cf-pob-resultado" aria-live="polite">
        {RESULTADO[modo]}
      </p>
    </div>
  )
}
