/** Íconos de línea del sitio (24 × 24, trazo de 1,8). Siempre acompañan a un texto. */
const TRAZOS = {
  subir: 'M12 15V4.5M7.5 9 12 4.5 16.5 9M4.5 15v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3',
  descargar: 'M12 4.5V15m-4.5-4.5L12 15l4.5-4.5M4.5 15v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3',
  reloj: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2',
  tabla: 'M5 4.5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1ZM4 9.5h16M4 14.5h16M10 9.5v10',
  bandeja: 'M4 13.5 6.5 5h11l2.5 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18v-4.5Zm0 0h4.5l1 2.5h5l1-2.5H20',
  universidad: 'M4 20h16M5.5 20v-9M18.5 20v-9M10 20v-9M14 20v-9M3.5 11h17L12 4.5 3.5 11Z',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  cerrar: 'm6 6 12 12M18 6 6 18',
  alerta: 'M12 7.5v5.5m0 3v.1M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z',
  devolver: 'M9 14.5 4.5 10 9 5.5M4.5 10h10a5 5 0 0 1 0 10H11',
  atras: 'M19 12H5m6-6-6 6 6 6',
  adelante: 'M5 12h14m-6-6 6 6-6 6',
  arriba: 'M12 19V5m-6 6 6-6 6 6',
  abajo: 'M12 5v14m6-6-6 6-6-6',
  borrar: 'M4.5 7h15M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M6.5 7l.8 11.6a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7M10 11v5.5m4-5.5v5.5',
  mas: 'M12 5v14M5 12h14',
  buscar: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm9 16-3.9-3.9',
  copiar: 'M9 8.5h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1ZM5.5 15.5H5a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1V5',
  llave: 'M14.5 13.5a4.5 4.5 0 1 0-4.3-3.2L4 16.5V20h3.5v-2.5H10V15l1.7-1.7a4.5 4.5 0 0 0 2.8.2ZM15.5 8.5v.1',
  calendario: 'M5 5.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1ZM4 10h16M8.5 3.5v4m7-4v4',
  ojo: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  'ojo-tachado':
    'M4 4l16 16M10.6 5.6c.5-.1.9-.1 1.4-.1 6 0 9.5 6.5 9.5 6.5a16.6 16.6 0 0 1-2.7 3.5M6.6 6.6C4 8.4 2.5 12 2.5 12S6 18.5 12 18.5c1.9 0 3.5-.6 4.9-1.5M9.9 9.9a3 3 0 0 0 4.2 4.2',
  salir: 'M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10M15 8l4 4-4 4M19 12H9.5',
} as const

export type NombreIcono = keyof typeof TRAZOS

export default function Icono({ nombre, tamano = 20 }: { nombre: NombreIcono; tamano?: number }) {
  return (
    <svg className="psn-icono" width={tamano} height={tamano} viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRAZOS[nombre]} />
    </svg>
  )
}
