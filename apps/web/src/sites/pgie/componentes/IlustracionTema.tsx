/**
 * Ilustración de la apertura de cada tema: una composición propia en el idioma de «El sistema del
 * Observatorio» (el cielo azul noche de la portada, las órbitas del logo, nodos huecos y puntos naranja) que
 * cuenta el tema con elementos del documento. Lienzo de 480 × 360; los colores y las fuentes van en atributos,
 * así que se ve bien aunque falte el CSS.
 *
 * Fuentes de cada composición en el documento:
 *   cifras        Secciones 4.9 y 13.16 (7.621 beneficiarios, 6.174 personas formadas, 5.529 certificados).
 *   politica      Sección 6.2 y Tabla 20 (siete objetivos, cada uno asociado a uno de los tres mecanismos).
 *   responsables  Sección 7.1 y Figura 9 (niveles directivo, técnico y operativo).
 *   viaje         Sección 3.6 y Figura 2 (las siete etapas del ciclo de vida del dato).
 *   proteccion    Sección 12.3 y Tabla 52 (los cuatro niveles de acceso).
 *   consulta      Sección 13.13 y Tabla 58 (forma de citar).
 *   ruta          Sección 14.6 y Figura 23 (formulación 2026, piloto 2027, fases hasta 2030).
 *   documento     Índice: 276 páginas, 17 capítulos y 20 anexos.
 *
 * CSS que necesita (copiar en pgie.css):
 *
 *   .pgie .pg-ilu {
 *     display: block;
 *     width: 100%;
 *     max-width: 440px;
 *     height: auto;
 *   }
 */
import type { IdTema } from '../rutas'

const NOCHE = '#083D5B'
const MARINO = '#153651'
const CIELO = '#4EA9DF'
const CIELO_TENUE = '#E6F3FB'
const MAGENTA = '#962591'
const NARANJA = '#E97105'
const BLANCO = '#FFFFFF'

const MONTSERRAT = "Montserrat, Lato, Arial, sans-serif"
const LATO = "Lato, 'Segoe UI', Arial, sans-serif"

/* ---------- Piezas comunes ---------- */

/** Radio de la esquina grande (arriba a la izquierda), como el cielo de la portada. */
const ESQUINA = 120
const ESQUINA_CHICA = 16

const FORMA_CIELO = `M${ESQUINA} 0H${480 - ESQUINA_CHICA}a${ESQUINA_CHICA} ${ESQUINA_CHICA} 0 0 1 ${ESQUINA_CHICA} ${ESQUINA_CHICA}V${360 - ESQUINA_CHICA}a${ESQUINA_CHICA} ${ESQUINA_CHICA} 0 0 1 -${ESQUINA_CHICA} ${ESQUINA_CHICA}H${ESQUINA_CHICA}a${ESQUINA_CHICA} ${ESQUINA_CHICA} 0 0 1 -${ESQUINA_CHICA} -${ESQUINA_CHICA}V${ESQUINA}A${ESQUINA} ${ESQUINA} 0 0 1 ${ESQUINA} 0Z`

/** Estrellas tenues en la misma retícula de 46 px del cielo de la portada, solo dentro de la forma. */
const ESTRELLAS: readonly (readonly [number, number])[] = (() => {
  const puntos: [number, number][] = []
  for (let x = 11; x < 480; x += 46) {
    for (let y = 7; y < 360; y += 46) {
      const enEsquina = x < ESQUINA && y < ESQUINA && Math.hypot(ESQUINA - x, ESQUINA - y) > ESQUINA - 6
      if (!enEsquina) puntos.push([x, y])
    }
  }
  return puntos
})()

function Cielo() {
  return (
    <>
      <path d={FORMA_CIELO} fill={NOCHE} />
      <g fill={BLANCO} opacity="0.4">
        {ESTRELLAS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />
        ))}
      </g>
    </>
  )
}

/** Nodo hueco de las órbitas. */
function Nodo({ x, y, r = 6, color = BLANCO }: { x: number; y: number; r?: number; color?: string }) {
  return <circle cx={x} cy={y} r={r} fill={NOCHE} stroke={color} strokeWidth="2" />
}

/** Punto lleno (naranja por defecto): lo que se destaca. */
function Punto({ x, y, r = 7, color = NARANJA }: { x: number; y: number; r?: number; color?: string }) {
  return <circle cx={x} cy={y} r={r} fill={color} />
}

type Ancla = 'start' | 'middle' | 'end'

/** Texto en una o varias líneas (lineas[0] en y; las demás debajo, a `interlinea`). */
function Texto({
  x,
  y,
  lineas,
  tam = 16,
  peso = 700,
  color = BLANCO,
  ancla = 'middle',
  fuente = LATO,
  interlinea,
}: {
  x: number
  y: number
  lineas: readonly string[]
  tam?: number
  peso?: number
  color?: string
  ancla?: Ancla
  fuente?: string
  interlinea?: number
}) {
  const salto = interlinea ?? Math.round(tam * 1.3)
  return (
    <text x={x} y={y} fill={color} fontFamily={fuente} fontWeight={peso} fontSize={tam} textAnchor={ancla}>
      {lineas.map((linea, i) => (
        <tspan key={linea} x={x} dy={i === 0 ? 0 : salto}>
          {linea}
        </tspan>
      ))}
    </text>
  )
}

const ARCO = { fill: 'none', strokeWidth: 2, strokeLinecap: 'round' as const }

/* ---------- 1. ¿Por qué cambia una cifra? ---------- */

const CIFRAS = [
  { valor: '7.621', que: 'beneficiarios', y: 36, color: CIELO, arco: 'M175 144C205 105 226 72 262 72' },
  { valor: '6.174', que: 'personas formadas', y: 144, color: MAGENTA, arco: 'M186 180H262' },
  { valor: '5.529', que: 'certificados', y: 252, color: NARANJA, arco: 'M175 216C205 255 226 288 262 288' },
] as const

function Cifras() {
  return (
    <>
      <Cielo />
      {/* Órbita del centro, como las del logo. */}
      <path d="M109.4 262.7A84 84 0 0 1 109.4 97.3" stroke={CIELO} {...ARCO} />
      <Nodo x={40} y={180} />
      <Punto x={70} y={244} r={4} color={BLANCO} />
      {CIFRAS.map((c) => (
        <path key={c.valor} d={c.arco} stroke={BLANCO} opacity="0.8" {...ARCO} />
      ))}
      <circle cx="124" cy="180" r="62" fill={BLANCO} />
      <Texto x={124} y={168} lineas={['Formación', 'en inglés']} tam={16} color={MARINO} fuente={MONTSERRAT} interlinea={19} />
      <Texto x={124} y={214} lineas={['2025']} tam={22} peso={800} color={MARINO} fuente={MONTSERRAT} />
      {CIFRAS.map((c) => (
        <g key={c.valor}>
          <rect x="262" y={c.y} width="186" height="72" rx="12" fill={BLANCO} />
          <Texto x={288} y={c.y + 34} lineas={[c.valor]} tam={28} peso={800} color={MARINO} fuente={MONTSERRAT} ancla="start" />
          <Texto x={288} y={c.y + 57} lineas={[c.que]} tam={16} color={MARINO} ancla="start" />
          <circle cx="262" cy={c.y + 36} r="8" fill={c.color} stroke={NOCHE} strokeWidth="3" />
        </g>
      ))}
    </>
  )
}

/* ---------- 2. La política en breve ---------- */

const CENTRO_POLITICA = { x: 240, y: 186 }

/** Los tres mecanismos, de adentro hacia afuera, con los objetivos de la Tabla 20 que se les asocian. */
const MECANISMOS = [
  { nombre: 'Planeación estadística', rx: 100, ry: 68, rotulo: 'abajo', objetivos: [200, 330], trazo: CIELO, ancho: 196 },
  { nombre: 'Registros administrativos', rx: 154, ry: 102, rotulo: 'arriba', objetivos: [150, 20], trazo: BLANCO, ancho: 220 },
  { nombre: 'Calidad estadística', rx: 206, ry: 136, rotulo: 'abajo', objetivos: [205, 322, 32], trazo: CIELO, ancho: 176 },
] as const

function enElipse(rx: number, ry: number, grados: number): [number, number] {
  const a = (grados * Math.PI) / 180
  return [CENTRO_POLITICA.x + rx * Math.cos(a), CENTRO_POLITICA.y + ry * Math.sin(a)]
}

function Politica() {
  const { x: cx, y: cy } = CENTRO_POLITICA
  return (
    <>
      <Cielo />
      {MECANISMOS.map((m) => (
        <ellipse key={m.nombre} cx={cx} cy={cy} rx={m.rx} ry={m.ry} stroke={m.trazo} opacity={m.trazo === BLANCO ? 0.75 : 1} {...ARCO} />
      ))}
      {MECANISMOS.flatMap((m) =>
        m.objetivos.map((g) => {
          const [x, y] = enElipse(m.rx, m.ry, g)
          return <Punto key={`${m.nombre}-${g}`} x={x} y={y} />
        }),
      )}
      {MECANISMOS.map((m) => {
        const y = m.rotulo === 'abajo' ? cy + m.ry : cy - m.ry
        return (
          <g key={m.nombre}>
            <rect x={cx - m.ancho / 2} y={y - 15} width={m.ancho} height="30" rx="15" fill={CIELO} />
            <Texto x={cx} y={y + 5.5} lineas={[m.nombre]} tam={15} color={MARINO} />
          </g>
        )
      })}
      <circle cx={cx} cy={cy} r="46" fill={MAGENTA} />
      <Texto x={cx} y={cy - 4} lineas={['La', 'política']} tam={17} peso={800} fuente={MONTSERRAT} interlinea={21} />
      <Punto x={354} y={30} r={6} />
      <Texto x={368} y={36} lineas={['7 objetivos']} tam={16} ancla="start" />
    </>
  )
}

/* ---------- 3. Quién responde ---------- */

const NIVELES = [
  {
    verbo: 'Decide',
    y: 46,
    cajas: [{ x: 150, ancho: 298, lineas: ['Comité Institucional de', 'Gestión y Desempeño'], fondo: MAGENTA, tinta: BLANCO }],
  },
  {
    verbo: 'Coordina',
    y: 148,
    cajas: [
      { x: 150, ancho: 142, lineas: ['Observatorio', '(OdeS)'], fondo: CIELO, tinta: MARINO },
      { x: 306, ancho: 142, lineas: ['Mesa Técnica', 'de Información', 'Estadística'], fondo: CIELO, tinta: MARINO },
    ],
  },
  {
    verbo: 'Produce',
    y: 250,
    cajas: [
      { x: 150, ancho: 142, lineas: ['Dependencias', 'productoras'], fondo: BLANCO, tinta: MARINO },
      { x: 306, ancho: 142, lineas: ['Enlaces de', 'información'], fondo: BLANCO, tinta: MARINO },
    ],
  },
] as const

const ALTO_NIVEL = 68

function Responsables() {
  return (
    <>
      <Cielo />
      {/* Líneas que unen los niveles, por detrás de las cajas. */}
      <path d="M221 114V148M377 114V148M221 216V250M377 216V250M292 182H306" stroke={BLANCO} opacity="0.8" {...ARCO} />
      {NIVELES.map((n) => {
        const centro = n.y + ALTO_NIVEL / 2
        return (
          <g key={n.verbo}>
            <Texto x={30} y={centro + 6} lineas={[n.verbo]} tam={18} peso={800} fuente={MONTSERRAT} ancla="start" />
            {n.cajas.map((c) => {
              const salto = 18
              const primera = centro + 5.5 - ((c.lineas.length - 1) * salto) / 2
              return (
                <g key={c.lineas.join(' ')}>
                  <rect x={c.x} y={n.y} width={c.ancho} height={ALTO_NIVEL} rx="12" fill={c.fondo} />
                  <Texto x={c.x + c.ancho / 2} y={primera} lineas={c.lineas} tam={15} color={c.tinta} interlinea={salto} />
                </g>
              )
            })}
          </g>
        )
      })}
      <Punto x={221} y={131} r={6} />
      <Nodo x={377} y={131} r={5} />
      <Nodo x={221} y={233} r={5} />
      <Nodo x={377} y={233} r={5} />
    </>
  )
}

/* ---------- 4. El viaje de un dato ---------- */

const CENTRO_VIAJE = { x: 240, y: 184, r: 104 }

const ETAPAS: readonly { nombre: readonly string[]; lado: Ancla; dx: number; dy: number }[] = [
  { nombre: ['Creación'], lado: 'middle', dx: 0, dy: -22 },
  { nombre: ['Almacenamiento'], lado: 'start', dx: 16, dy: 0 },
  { nombre: ['Validación'], lado: 'start', dx: 16, dy: 6 },
  { nombre: ['Uso y análisis'], lado: 'start', dx: 12, dy: 26 },
  { nombre: ['Intercambio'], lado: 'end', dx: -12, dy: 26 },
  { nombre: ['Conservación'], lado: 'end', dx: -16, dy: 6 },
  { nombre: ['Disposición', 'final'], lado: 'end', dx: -18, dy: -10 },
]

function enAnillo(i: number, total: number, extra = 0): [number, number] {
  const a = ((-90 + (360 / total) * (i + extra)) * Math.PI) / 180
  return [CENTRO_VIAJE.x + CENTRO_VIAJE.r * Math.cos(a), CENTRO_VIAJE.y + CENTRO_VIAJE.r * Math.sin(a)]
}

/** Flechita sobre el anillo, a mitad de camino entre dos etapas, en el sentido del recorrido. */
function Sentido({ i, total }: { i: number; total: number }) {
  const [x, y] = enAnillo(i, total, 0.5)
  const grados = (360 / total) * (i + 0.5)
  return (
    <path
      d="M-5 -6L2 0L-5 6"
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${grados.toFixed(1)})`}
      stroke={CIELO}
      {...ARCO}
    />
  )
}

function Viaje() {
  const total = ETAPAS.length
  return (
    <>
      <Cielo />
      <circle cx={CENTRO_VIAJE.x} cy={CENTRO_VIAJE.y} r={CENTRO_VIAJE.r} stroke={BLANCO} opacity="0.75" {...ARCO} />
      {ETAPAS.map((e, i) => (
        <Sentido key={`s-${e.nombre.join(' ')}`} i={i} total={total} />
      ))}
      {ETAPAS.map((e, i) => {
        const [x, y] = enAnillo(i, total)
        return (
          <g key={e.nombre.join(' ')}>
            {i === 0 ? <Punto x={x} y={y} r={9} /> : <Nodo x={x} y={y} r={7} />}
            <Texto x={x + e.dx} y={y + e.dy + 5.5} lineas={e.nombre} tam={16} ancla={e.lado} interlinea={19} />
          </g>
        )
      })}
      <Texto x={CENTRO_VIAJE.x} y={CENTRO_VIAJE.y - 4} lineas={['Siete etapas', 'del dato']} tam={18} peso={800} fuente={MONTSERRAT} interlinea={23} />
    </>
  )
}

/* ---------- 5. Tus datos protegidos ---------- */

const BASE_ACCESO = { x: 240, y: 330 }

/** Tabla 52, de afuera (lo más abierto) hacia adentro (lo más protegido). */
const ACCESOS = [
  { nombre: '1. Público agregado', r: 220, ancho: 186, fondo: BLANCO, tinta: MARINO, trazo: BLANCO },
  { nombre: '2. Microdatos de uso público', r: 172, ancho: 244, fondo: CIELO_TENUE, tinta: MARINO, trazo: CIELO },
  { nombre: '3. Microdatos de uso restringido', r: 124, ancho: 268, fondo: CIELO, tinta: MARINO, trazo: BLANCO },
  { nombre: '4. Datos identificados', r: 76, ancho: 196, fondo: MAGENTA, tinta: BLANCO, trazo: CIELO },
] as const

function Proteccion() {
  const { x: bx, y: by } = BASE_ACCESO
  return (
    <>
      <Cielo />
      {ACCESOS.map((a) => (
        <path
          key={a.nombre}
          d={`M${bx - a.r} ${by}A${a.r} ${a.r} 0 0 1 ${bx + a.r} ${by}`}
          stroke={a.trazo}
          opacity={a.trazo === BLANCO ? 0.75 : 1}
          {...ARCO}
        />
      ))}
      {ACCESOS.map((a) => {
        const g = (205 * Math.PI) / 180
        return <Nodo key={`n-${a.nombre}`} x={bx + a.r * Math.cos(g)} y={by + a.r * Math.sin(g)} r={5} />
      })}
      {ACCESOS.map((a) => {
        const y = by - a.r
        return (
          <g key={`r-${a.nombre}`}>
            <rect x={bx - a.ancho / 2} y={y - 15} width={a.ancho} height="30" rx="15" fill={a.fondo} />
            <Texto x={bx} y={y + 5.5} lineas={[a.nombre]} tam={15} color={a.tinta} />
          </g>
        )
      })}
      {/* El escudo: el núcleo de lo que se protege. */}
      <path
        d="M240 288 262 296.5V313c0 14.5-9.5 24.5-22 30-12.5-5.5-22-15.5-22-30v-16.5Z"
        fill={NOCHE}
        stroke={BLANCO}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Punto x={240} y={315} r={6} />
      <Texto x={240} y={56} lineas={['Cuatro niveles de acceso']} tam={18} peso={800} fuente={MONTSERRAT} />
    </>
  )
}

/* ---------- 6. Pide, usa y cita ---------- */

const PASOS = [
  { verbo: 'Pide', x: 80, y: 128 },
  { verbo: 'Recibe', x: 187, y: 100 },
  { verbo: 'Usa', x: 293, y: 100 },
  { verbo: 'Cita', x: 400, y: 128 },
] as const

function Consulta() {
  return (
    <>
      <Cielo />
      <path d="M40 146Q240 46 440 146" stroke={CIELO} {...ARCO} />
      <path d="M400 137V184" stroke={BLANCO} opacity="0.8" {...ARCO} />
      {PASOS.map((p, i) => (
        <g key={p.verbo}>
          {i === PASOS.length - 1 ? <Punto x={p.x} y={p.y} r={9} /> : <Nodo x={p.x} y={p.y} r={7} />}
          <Texto x={p.x} y={p.y - 22} lineas={[p.verbo]} tam={20} peso={800} fuente={MONTSERRAT} />
        </g>
      ))}
      <rect x="48" y="184" width="384" height="136" rx="14" fill={BLANCO} />
      <Texto
        x={240}
        y={221}
        lineas={['«Sapiencia, nombre del producto,', 'versión o fecha de corte,', 'fecha de consulta y dirección', 'estable del producto»']}
        tam={18}
        color={MARINO}
        interlinea={25}
      />
    </>
  )
}

/* ---------- 7. Ruta 2026-2030 ---------- */

const HITOS = [
  { anno: '2026', fase: 'Formulación', x: 64, y: 272, arriba: false },
  { anno: '2027', fase: 'Piloto', x: 152, y: 236, arriba: true },
  { anno: '2028', fase: 'Consolidación', x: 240, y: 196, arriba: false },
  { anno: '2029', fase: 'Profundización', x: 330, y: 152, arriba: true },
  { anno: '2030', fase: 'Evaluación', x: 414, y: 104, arriba: true },
] as const

/** Curva suave que pasa por los hitos (Catmull-Rom convertida a Bézier cúbicas). */
const CURVA_RUTA = (() => {
  const p = [{ x: 24, y: 290 }, ...HITOS]
  let d = `M${p[0].x} ${p[0].y}`
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i]
    const b = p[i]
    const c = p[i + 1]
    const e = p[i + 2] ?? c
    const c1x = b.x + (c.x - a.x) / 6
    const c1y = b.y + (c.y - a.y) / 6
    const c2x = c.x - (e.x - b.x) / 6
    const c2y = c.y - (e.y - b.y) / 6
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${c.x} ${c.y}`
  }
  return d
})()

function Ruta() {
  return (
    <>
      <Cielo />
      <path d={CURVA_RUTA} stroke={CIELO} {...ARCO} />
      {/* Sección 14.6: la lógica que ordena la ruta. */}
      <Texto x={40} y={104} lineas={['Formular, probar en', 'pequeña escala e', 'implementar']} tam={16} ancla="start" interlinea={21} />
      {HITOS.map((h, i) => {
        const ultimo = i === HITOS.length - 1
        const yAnno = h.arriba ? h.y - 44 : h.y + 36
        return (
          <g key={h.anno}>
            {ultimo ? <Punto x={h.x} y={h.y} r={10} /> : <Nodo x={h.x} y={h.y} r={7} />}
            <Texto x={h.x} y={yAnno} lineas={[h.anno]} tam={20} peso={800} fuente={MONTSERRAT} />
            <Texto x={h.x} y={yAnno + 21} lineas={[h.fase]} tam={15} />
          </g>
        )
      })}
    </>
  )
}

/* ---------- 8. Documento y formatos ---------- */

const CAPITULOS = Array.from({ length: 17 }, (_, i) => i + 1)
const ANEXOS = Array.from({ length: 20 }, (_, i) => i + 1)

function Documento() {
  const doc = { x: 56, y: 36, ancho: 178, alto: 268, pliegue: 34 }
  return (
    <>
      <Cielo />
      {/* Las marcas de los 17 capítulos, como pestañas en el canto; la 6 (La política) en magenta. */}
      {CAPITULOS.map((n) => (
        <rect
          key={`cap-${n}`}
          x={doc.x + doc.ancho - 4}
          y={doc.y + doc.pliegue + 8 + (n - 1) * 13.2}
          width="16"
          height="8"
          rx="3"
          fill={n === 6 ? MAGENTA : CIELO}
        />
      ))}
      <path
        d={`M${doc.x + 10} ${doc.y}H${doc.x + doc.ancho - doc.pliegue}L${doc.x + doc.ancho} ${doc.y + doc.pliegue}V${doc.y + doc.alto - 10}a10 10 0 0 1 -10 10H${doc.x + 10}a10 10 0 0 1 -10 -10V${doc.y + 10}a10 10 0 0 1 10 -10Z`}
        fill={BLANCO}
      />
      <path
        d={`M${doc.x + doc.ancho - doc.pliegue} ${doc.y}V${doc.y + doc.pliegue - 6}a6 6 0 0 0 6 6H${doc.x + doc.ancho}`}
        fill={CIELO_TENUE}
        stroke={CIELO}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Texto
        x={doc.x + 20}
        y={doc.y + 46}
        lineas={['Política de', 'Gestión de la', 'Información', 'Estadística']}
        tam={16}
        peso={800}
        color={MARINO}
        fuente={MONTSERRAT}
        ancla="start"
        interlinea={21}
      />
      <rect x={doc.x + 20} y={doc.y + 128} width="40" height="4" rx="2" fill={MAGENTA} />
      <Texto x={doc.x + 20} y={doc.y + 208} lineas={['276']} tam={44} peso={800} color={MARINO} fuente={MONTSERRAT} ancla="start" />
      <Texto x={doc.x + 20} y={doc.y + 234} lineas={['páginas']} tam={16} color={MARINO} ancla="start" />
      <Texto x={doc.x + doc.ancho / 2} y={334} lineas={['17 capítulos']} tam={16} />
      {/* El fajo de los 20 anexos. */}
      {ANEXOS.map((n) => {
        const col = (n - 1) % 5
        const fila = Math.floor((n - 1) / 5)
        const x = 292 + col * 32
        const y = 128 + fila * 44
        return (
          <path
            key={`anexo-${n}`}
            d={`M${x} ${y}H${x + 16}L${x + 24} ${y + 8}V${y + 32}H${x}Z`}
            fill={n === 20 ? NARANJA : NOCHE}
            stroke={n === 20 ? NARANJA : BLANCO}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        )
      })}
      <Texto x={364} y={334} lineas={['20 anexos']} tam={16} />
    </>
  )
}

/* ---------- Composición por tema ---------- */

const COMPOSICIONES: Record<IdTema, { dibujo: () => React.JSX.Element; descripcion: string }> = {
  cifras: {
    dibujo: Cifras,
    descripcion:
      'La formación en inglés de 2025 contada de tres maneras: 7.621 beneficiarios, 6.174 personas formadas y 5.529 certificados.',
  },
  politica: {
    dibujo: Politica,
    descripcion:
      'La política al centro, con sus tres mecanismos: planeación estadística, registros administrativos y calidad estadística, y sus siete objetivos.',
  },
  responsables: {
    dibujo: Responsables,
    descripcion:
      'Tres niveles: decide el Comité Institucional de Gestión y Desempeño; coordinan el Observatorio y la Mesa Técnica de Información Estadística; producen las dependencias y sus enlaces de información.',
  },
  viaje: {
    dibujo: Viaje,
    descripcion:
      'Las siete etapas del ciclo de vida del dato: creación, almacenamiento, validación, uso y análisis, intercambio, conservación y disposición final.',
  },
  proteccion: {
    dibujo: Proteccion,
    descripcion:
      'Los cuatro niveles de acceso, del más abierto al más protegido: público agregado, microdatos de uso público, microdatos de uso restringido y datos identificados.',
  },
  consulta: {
    dibujo: Consulta,
    descripcion:
      'El recorrido de una consulta: pide, recibe, usa y cita, con la forma de citar: Sapiencia, nombre del producto, versión o fecha de corte, fecha de consulta y dirección estable del producto.',
  },
  ruta: {
    dibujo: Ruta,
    descripcion:
      'La ruta de la política: formulación en 2026, piloto en 2027, consolidación en 2028, profundización en 2029 y evaluación en 2030.',
  },
  documento: {
    dibujo: Documento,
    descripcion: 'El documento de la política: 276 páginas, 17 capítulos y 20 anexos.',
  },
}

export default function IlustracionTema({ id }: { id: IdTema }) {
  const { dibujo: Dibujo, descripcion } = COMPOSICIONES[id]
  return (
    <svg className="pg-ilu" viewBox="0 0 480 360" width="480" height="360" role="img" aria-label={descripcion}>
      <Dibujo />
    </svg>
  )
}
