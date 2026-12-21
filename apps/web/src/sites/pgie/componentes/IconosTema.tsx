import type { IdTema } from '../rutas'

/**
 * Íconos de los ocho temas, dibujados en el idioma del logo del Observatorio:
 * trazos de 1,8 px en azul marino, nodos huecos y un punto naranja que marca lo
 * importante. Lienzo de 40 × 40; decorativos (aria-hidden), el nombre del tema
 * va siempre en texto al lado.
 */

const TRAZO = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function Punto({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} className="pg-icono-punto" />
}

function Nodo({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} className="pg-icono-nodo" {...TRAZO} />
}

const DIBUJOS: Record<IdTema, () => React.JSX.Element> = {
  // Un ojo que lee una cifra: tres conteos de la misma cosa.
  cifras: () => (
    <>
      <path d="M5 20c4-6.5 9-9.5 15-9.5S31 13.5 35 20c-4 6.5-9 9.5-15 9.5S9 26.5 5 20Z" {...TRAZO} />
      <circle cx="20" cy="20" r="5.2" {...TRAZO} />
      <Punto x={20} y={20} r={2.2} />
      <Nodo x={33} y={9} />
      <path d="M30.6 10.6 26 14.6" {...TRAZO} />
    </>
  ),
  // El documento con sus compromisos.
  politica: () => (
    <>
      <path d="M11 6h13l6 6v22H11Z" {...TRAZO} />
      <path d="M24 6v6h6" {...TRAZO} />
      <path d="M15 18h10M15 23h10M15 28h6" {...TRAZO} />
      <Punto x={30} y={8} r={2.6} />
    </>
  ),
  // Tres instancias unidas: decide, coordina, produce.
  responsables: () => (
    <>
      <Nodo x={20} y={9} r={3.4} />
      <Nodo x={10} y={30} r={3.4} />
      <Punto x={30} y={30} r={3.6} />
      <path d="m18.2 12 -6.4 15M21.8 12l6.4 15M13.6 30h12.8" {...TRAZO} />
    </>
  ),
  // Un dato que sube por su recorrido.
  viaje: () => (
    <>
      <path d="M6 32c5 0 6-9 11-9s5-10 11-10 4-6 6-6" {...TRAZO} />
      <Nodo x={6} y={32} />
      <Nodo x={17} y={23} />
      <Punto x={33} y={7} r={3} />
    </>
  ),
  // Un escudo con la persona adentro.
  proteccion: () => (
    <>
      <path d="M20 5 32 9.5v9c0 8-5.2 13.5-12 16.5C13.2 32 8 26.5 8 18.5v-9Z" {...TRAZO} />
      <circle cx="20" cy="16.5" r="3.4" {...TRAZO} />
      <path d="M14.5 26.5c1.4-3 3.3-4.4 5.5-4.4s4.1 1.4 5.5 4.4" {...TRAZO} />
      <Punto x={31} y={8.6} r={2.4} />
    </>
  ),
  // Una conversación: se pide y se responde.
  consulta: () => (
    <>
      <path d="M6 9h20a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H15l-6 5v-5H6a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3Z" {...TRAZO} />
      <Nodo x={11} y={17} r={1.8} />
      <Nodo x={16} y={17} r={1.8} />
      <Punto x={21} y={17} r={2.2} />
      <path d="M32 15h2a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-1v4l-4.5-4H22" {...TRAZO} />
    </>
  ),
  // La línea del tiempo con sus fases.
  ruta: () => (
    <>
      <path d="M4 22h32" {...TRAZO} />
      <Nodo x={8} y={22} />
      <Nodo x={16} y={22} />
      <Nodo x={24} y={22} />
      <Punto x={32} y={22} r={3.4} />
      <path d="M32 18.4V9l5 2.5L32 14" {...TRAZO} />
    </>
  ),
  // El documento que se descarga.
  documento: () => (
    <>
      <path d="M9 5h14l6 6v12" {...TRAZO} />
      <path d="M23 5v6h6" {...TRAZO} />
      <path d="M9 5v28h11" {...TRAZO} />
      <path d="M13 15h10M13 20h7" {...TRAZO} />
      <path d="M29 26v9m-4-4 4 4 4-4" {...TRAZO} />
      <Punto x={29} y={24} r={2.4} />
    </>
  ),
}

export default function IconoTema({ id, className }: { id: IdTema; className?: string }) {
  const Dibujo = DIBUJOS[id]
  return (
    <svg
      viewBox="0 0 40 40"
      width="40"
      height="40"
      aria-hidden="true"
      focusable="false"
      className={className ? `pg-icono ${className}` : 'pg-icono'}
    >
      <Dibujo />
    </svg>
  )
}
