/**
 * «¿Quién eres?»: filtro de los productos de difusión de la Tabla 56 por tipo
 * de público. Los públicos, propósitos y canales son los de la tabla, tal cual;
 * el filtro solo agrupa los públicos externos que la tabla nombra. El catálogo
 * de indicadores es «para todos los usuarios», así que sale siempre. Arranca en
 * «Ciudadanía», el público principal del micrositio; «Ver todos» muestra los siete.
 */
import { useId, useState } from 'react'

type IdPublico =
  | 'todos'
  | 'ciudadania'
  | 'investigacion'
  | 'control'
  | 'decisiones'
  | 'instituciones'
  | 'especializado'
  | 'desarrollo'

const PUBLICOS: readonly { id: IdPublico; nombre: string; en: string }[] = [
  { id: 'todos', nombre: 'Ver todos', en: 'todos los públicos' },
  { id: 'ciudadania', nombre: 'Ciudadanía', en: 'la ciudadanía' },
  { id: 'investigacion', nombre: 'Investigación', en: 'quien investiga' },
  { id: 'control', nombre: 'Organismo de control', en: 'los organismos de control' },
  { id: 'decisiones', nombre: 'Toma de decisiones', en: 'quien toma decisiones' },
  { id: 'instituciones', nombre: 'Institución', en: 'las instituciones' },
  { id: 'especializado', nombre: 'Usuario especializado', en: 'los usuarios especializados' },
  { id: 'desarrollo', nombre: 'Desarrollo de software', en: 'quien desarrolla' },
]

interface Producto {
  nombre: string
  proposito: string
  /** Público tal como lo escribe la Tabla 56. */
  publico: string
  canal: string
  para: readonly IdPublico[] | 'todos'
}

const PRODUCTOS: readonly Producto[] = [
  {
    nombre: 'Informe técnico',
    proposito: 'Resultados detallados, con la descripción del método.',
    publico: 'Investigadores, organismos de control, dirección',
    canal: 'Página web',
    para: ['investigacion', 'control'],
  },
  {
    nombre: 'Nota temática o boletín',
    proposito: 'Análisis breve de los resultados principales.',
    publico: 'Tomadores de decisiones, público general',
    canal: 'Página web y correo',
    para: ['decisiones', 'ciudadania'],
  },
  {
    nombre: 'Anexo estadístico',
    proposito: 'Cuadros con todas las desagregaciones.',
    publico: 'Usuarios especializados',
    canal: 'Página web',
    para: ['especializado'],
  },
  {
    nombre: 'Tablero interactivo',
    proposito: 'Consulta de series y desagregaciones con filtros.',
    publico: 'Dependencias, instituciones, ciudadanía',
    canal: 'Página web',
    para: ['instituciones', 'ciudadania'],
  },
  {
    nombre: 'Infografía',
    proposito: 'Síntesis visual de las cifras clave.',
    publico: 'Ciudadanía',
    canal: 'Página web y redes sociales',
    para: ['ciudadania'],
  },
  {
    nombre: 'Conjunto de datos abiertos',
    proposito: 'Microdatos anonimizados y series para reutilizar.',
    publico: 'Investigadores, desarrolladores',
    canal: 'Portal de datos abiertos y página web',
    para: ['investigacion', 'desarrollo'],
  },
  {
    nombre: 'Catálogo de indicadores',
    proposito: 'Definiciones y resultados de los indicadores.',
    publico: 'Todos los usuarios',
    canal: 'Página web',
    para: 'todos',
  },
]

function sirve(producto: Producto, publico: IdPublico): boolean {
  return publico === 'todos' || producto.para === 'todos' || producto.para.includes(publico)
}

export default function FiltroPublicos() {
  const [publico, setPublico] = useState<IdPublico>('ciudadania')
  const nombreGrupo = useId()
  const lista = PRODUCTOS.filter((p) => sirve(p, publico))
  const elegido = PUBLICOS.find((p) => p.id === publico) ?? PUBLICOS[0]

  return (
    <div className="pg-co-filtro">
      <fieldset className="pg-co-filtro-grupo">
        <legend className="pg-co-filtro-pregunta">¿Quién eres?</legend>
        <div className="pg-co-filtro-opciones">
          {PUBLICOS.map((p) => (
            <label key={p.id} className={`pg-co-chip${p.id === publico ? ' es-elegido' : ''}`}>
              <input
                type="radio"
                name={nombreGrupo}
                value={p.id}
                checked={p.id === publico}
                onChange={() => setPublico(p.id)}
              />
              <span>{p.nombre}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="pg-co-filtro-cuenta" aria-live="polite">
        {publico === 'todos'
          ? `Los ${PRODUCTOS.length} productos de difusión.`
          : `${lista.length} ${lista.length === 1 ? 'producto pensado' : 'productos pensados'} para ${elegido.en}.`}
      </p>

      <ul className="pg-co-productos">
        {lista.map((p) => (
          <li key={p.nombre} className="pg-co-producto">
            <h3 className="pg-co-producto-nombre">{p.nombre}</h3>
            <p className="pg-co-producto-proposito">{p.proposito}</p>
            <dl className="pg-co-producto-datos">
              <div>
                <dt>Para</dt>
                <dd>{p.publico}</dd>
              </div>
              <div>
                <dt>Dónde</dt>
                <dd>{p.canal}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  )
}
