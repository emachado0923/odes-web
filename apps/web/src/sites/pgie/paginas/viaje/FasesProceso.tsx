/**
 * Figura 14 del documento (sección 10.3), redibujada con las cajas de
 * flujograma del sistema: las ocho fases del proceso estadístico, en dos filas
 * de cuatro (la primera en azul marino y la segunda en azul cielo, como en el
 * documento), y debajo de cada una su principal producto.
 */
const FASES = [
  {
    fase: 'Detección y análisis de necesidades',
    producto: 'Documento de necesidades',
  },
  { fase: 'Diseño', producto: 'Documento metodológico y plan general' },
  { fase: 'Construcción', producto: 'Instrumentos y programas probados' },
  { fase: 'Recolección o acopio', producto: 'Bases originales' },
  { fase: 'Procesamiento', producto: 'Bases procesadas y diccionario' },
  { fase: 'Análisis', producto: 'Resultados validados' },
  { fase: 'Difusión', producto: 'Productos y ficha metodológica' },
  { fase: 'Evaluación', producto: 'Informe de evaluación' },
] as const

export default function FasesProceso() {
  return (
    <ol className="pg-vi-fases-lista">
      {FASES.map((f, i) => (
        <li key={f.fase} className="pg-vi-fase">
          <span className={`pg-caja pg-vi-fase-caja${i >= 4 ? ' pg-caja-cielo' : ''}`}>
            {i + 1}. {f.fase}
          </span>
          <span className="pg-vi-fase-hilo" aria-hidden="true" />
          <span className="pg-caja pg-caja-borde pg-vi-fase-producto">
            <span className="pg-sr">Producto: </span>
            {f.producto}
          </span>
        </li>
      ))}
    </ol>
  )
}
