/**
 * Logo del Observatorio de Sapiencia (OdeS), redibujado en SVG a partir de la
 * portada del documento: un punto grande, dos órbitas con sus nodos y puntos
 * naranja, y el nombre con «OBSERVATORIO» en una placa.
 *
 * Variante «clara» (sobre blanco): órbitas y nombre en azul marino, placa en
 * magenta. Variante «oscura» (sobre azul noche): órbitas y nombre en blanco,
 * placa en naranja, como en la portada.
 */
export default function LogoObservatorio({ variante = 'clara' }: { variante?: 'clara' | 'oscura' }) {
  const tinta = variante === 'clara' ? '#153651' : '#ffffff'
  const placa = variante === 'clara' ? '#962591' : '#e97105'
  return (
    <svg
      className="pg-logo"
      viewBox="0 0 196 52"
      width="196"
      height="52"
      role="img"
      aria-label="Observatorio de Sapiencia"
    >
      <g fill="none" stroke={tinta} strokeWidth="2.2" strokeLinecap="round">
        <path d="M6 30c3 10 12 14 20 12" />
        <path d="M22 9c8-4 17 0 19 7" stroke="#e97105" />
        <path d="M33 40c6-2 9-7 9-13" stroke="#e97105" />
      </g>
      <circle cx="24" cy="25" r="7.5" fill={tinta} />
      <circle cx="6" cy="29" r="3" fill="none" stroke={tinta} strokeWidth="2" />
      <circle cx="21" cy="9.5" r="3.6" fill="#e97105" />
      <circle cx="41.5" cy="17" r="2.6" fill="none" stroke="#e97105" strokeWidth="2" />
      <circle cx="27" cy="42" r="3.6" fill={tinta} />
      <circle cx="42" cy="27" r="3.6" fill="#e97105" />
      <rect x="54" y="6" width="138" height="19" rx="2" fill={placa} />
      <text
        x="123"
        y="20.5"
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="Montserrat, 'Lato', Arial, sans-serif"
        fontWeight="800"
        fontSize="14"
        letterSpacing="0.4"
      >
        OBSERVATORIO
      </text>
      <text x="56" y="46" fill={tinta} fontFamily="Montserrat, 'Lato', Arial, sans-serif" fontWeight="700" fontSize="11">
        de
      </text>
      <text
        x="72"
        y="47"
        fill={tinta}
        fontFamily="Montserrat, 'Lato', Arial, sans-serif"
        fontWeight="800"
        fontSize="21"
        letterSpacing="-0.3"
      >
        Sapiencia
      </text>
    </svg>
  )
}
