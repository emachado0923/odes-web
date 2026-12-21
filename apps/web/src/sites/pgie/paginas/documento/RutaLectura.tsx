/**
 * «¿Quién eres?»: la ruta de lectura de la Tabla 1 (sección 1.7) como
 * selector. Eliges el destinatario (radios nativos, así que las flechas del
 * teclado cambian de opción) y debajo aparecen los capítulos que le tocan,
 * cada uno enlazado a su página del PDF, y para qué le sirven. Arranca en
 * «Usuarios externos», el público del micrositio.
 */
import { useId, useState } from 'react'
import { Link } from 'react-router'
import { rutaTema, temaPorId, urlDocumentoEnPagina } from '../../rutas'
import { capitulo, MOMENTOS_ENLACES, numeral, ROLES, type IdRol } from './datos'

function EnlaceCapitulo({ numero }: { numero: number }) {
  const c = capitulo(numero)
  return (
    <a className="pg-do-rl-cap-pdf" href={urlDocumentoEnPagina(c.pagina)} target="_blank" rel="noopener">
      pág. {c.pagina}
      <span className="pg-sr"> del PDF, capítulo {c.numero} (se abre en otra pestaña)</span>
    </a>
  )
}

/** «1, 3 y 7». */
function enumerar(numeros: readonly number[]): string {
  if (numeros.length === 1) return String(numeros[0])
  return `${numeros.slice(0, -1).join(', ')} y ${numeros[numeros.length - 1]}`
}

export default function RutaLectura() {
  const [actual, setActual] = useState<IdRol>('externos')
  const nombreGrupo = useId()
  const rol = ROLES.find((r) => r.id === actual) ?? ROLES[0]

  return (
    <div className="pg-do-rl">
      <fieldset className="pg-do-rl-roles">
        <legend className="pg-do-rl-pregunta">¿Quién eres?</legend>
        <div className="pg-do-rl-opciones">
          {ROLES.map((r) => (
            <label key={r.id} className={`pg-do-rl-opcion${r.id === actual ? ' es-actual' : ''}`}>
              <input
                type="radio"
                name={nombreGrupo}
                value={r.id}
                checked={r.id === actual}
                onChange={() => setActual(r.id)}
              />
              <span>{r.nombre}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="pg-sr" aria-live="polite">
        Ruta de lectura para: {rol.destinatario}
      </p>
      <div className="pg-do-rl-panel">
        <div className="pg-do-rl-cabeza">
          <h3 className="pg-do-rl-rol">{rol.destinatario}</h3>
          <p className="pg-do-rl-quienes">{rol.quienes}</p>
        </div>

        <div className="pg-do-rl-cuerpo">
          <div className="pg-do-rl-uso">
            <p className="pg-do-rl-uso-rotulo">Para qué te sirve</p>
            <p className="pg-do-rl-uso-texto">{rol.uso}</p>
            {rol.todos && (
              <p className="pg-do-rl-aviso">
                Te toca el documento completo. Estos son los capítulos que debes leer con más atención.
              </p>
            )}
          </div>

          <ol className="pg-do-rl-caps" aria-label={`Capítulos prioritarios: ${rol.destinatario}`}>
            {rol.capitulos.map((n) => {
              const c = capitulo(n)
              const tema = c.tema && c.tema !== 'documento' ? temaPorId(c.tema) : null
              return (
                <li key={n} className="pg-do-rl-cap">
                  <span className="pg-do-rl-cap-num" aria-hidden="true">
                    {numeral(n)}
                  </span>
                  <span className="pg-do-rl-cap-texto">
                    <span className="pg-do-rl-cap-titulo">
                      <span className="pg-sr">Capítulo {n}. </span>
                      {c.titulo}
                    </span>
                    {tema && (
                      <Link className="pg-do-rl-cap-tema" to={rutaTema(tema)}>
                        En este sitio: {tema.titulo}
                      </Link>
                    )}
                  </span>
                  <EnlaceCapitulo numero={n} />
                </li>
              )
            })}
            {rol.anexos && (
              <li className="pg-do-rl-cap">
                <span className="pg-do-rl-cap-num" aria-hidden="true">
                  17
                </span>
                <span className="pg-do-rl-cap-texto">
                  <span className="pg-do-rl-cap-titulo">Los anexos, con los formatos que diligencias</span>
                  <a className="pg-do-rl-cap-tema" href="#pg-do-anexos">
                    Descárgalos uno por uno, más abajo
                  </a>
                </span>
                <EnlaceCapitulo numero={17} />
              </li>
            )}
          </ol>
        </div>

        {rol.id === 'enlaces' && (
          <div className="pg-do-rl-momentos">
            <p className="pg-do-rl-uso-rotulo">Si eres enlace de información, léelo en tres momentos</p>
            <ol className="pg-do-rl-momentos-lista">
              {MOMENTOS_ENLACES.map((m) => (
                <li key={m.cuando}>
                  <strong>{m.cuando}:</strong> capítulos {enumerar(m.capitulos)}
                  {m.formatos && ', con los formatos que debes diligenciar'}
                  {m.consulta &&
                    `, y consulta el capítulo ${enumerar(m.consulta)} para entender cómo se usa la información que aportas`}
                  .
                </li>
              ))}
            </ol>
          </div>
        )}

        <p className="pg-do-rl-fuente">Tabla 1. Ruta de lectura del documento por tipo de destinatario. Sección 1.7.</p>
      </div>
    </div>
  )
}
