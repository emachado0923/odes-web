import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import type { Cuenta } from '../datos/contrato'
import { escribirMomento } from '../datos/periodos'
import { servicio } from '../datos/servicio'
import { proponerUsuario } from '../datos/usuario'
import { useFocoDePanel } from '../marco/foco'
import Campo from '../ui/Campo'
import { useAccion, useConsulta } from '../ui/datos'
import Encabezado from '../ui/Encabezado'
import Espera from '../ui/Espera'
import Icono from '../ui/Icono'

type Panel =
  | { tipo: 'crear' }
  | { tipo: 'confirmar'; cuenta: Cuenta }
  | { tipo: 'entregar'; cuenta: Cuenta; contrasena: string; nueva: boolean }

/** Copia al portapapeles; en http sin cifrar no hay `navigator.clipboard`. */
async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    const foco = document.activeElement
    const area = document.createElement('textarea')
    area.value = texto
    area.style.position = 'fixed'
    document.body.append(area)
    area.select()
    const copiado = document.execCommand('copy')
    area.remove()
    if (foco instanceof HTMLElement) foco.focus()
    return copiado
  }
}

function CrearCuenta({ alCrear, alCerrar }: { alCrear: (cuenta: Cuenta, contrasena: string) => void; alCerrar: () => void }) {
  const [nombre, setNombre] = useState('')
  const [escrito, setEscrito] = useState<string | null>(null)
  const { enCurso, error, ejecutar } = useAccion()
  const formulario = useRef<HTMLFormElement>(null)
  const usuario = escrito ?? proponerUsuario(nombre)
  useEffect(() => formulario.current?.querySelector('input')?.focus(), [])

  function crear(evento: SyntheticEvent<HTMLFormElement>) {
    evento.preventDefault()
    void ejecutar(async () => {
      const { cuenta, contrasena } = await servicio.crearCuenta({ nombre, usuario })
      alCrear(cuenta, contrasena)
    })
  }

  return (
    <section className="psn-panel" aria-labelledby="psn-crear">
      <div className="psn-panel__cabeza">
        <h2 id="psn-crear">Cuenta para una universidad</h2>
      </div>
      <form ref={formulario} className="psn-formulario psn-formulario--panel" noValidate onSubmit={crear}>
        <Campo etiqueta="Nombre de la universidad" ayuda="Así aparece en las entregas.">
          {(control) => (
            <input {...control} className="psn-control" autoComplete="off" maxLength={120} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          )}
        </Campo>
        <Campo etiqueta="Usuario" ayuda="Con este ingresa. Lo armamos con el nombre y puedes cambiarlo.">
          {(control) => (
            <input
              {...control}
              className="psn-control"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={40}
              value={usuario}
              onChange={(e) => setEscrito(e.target.value || null)}
            />
          )}
        </Campo>
        {error ? (
          <div className="psn-aviso psn-aviso--mal" role="alert">
            <p>{error}</p>
          </div>
        ) : null}
        <div className="psn-acciones">
          <button type="submit" className="psn-boton" aria-disabled={enCurso || undefined}>
            Crear la cuenta
          </button>
          <button type="button" className="psn-boton psn-boton--secundario" onClick={alCerrar}>
            Cancelar
          </button>
        </div>
      </form>
    </section>
  )
}

function ConfirmarContrasena({ cuenta, alCambiar, alCerrar }: { cuenta: Cuenta; alCambiar: (contrasena: string) => void; alCerrar: () => void }) {
  const titulo = useFocoDePanel<HTMLHeadingElement>()
  const { enCurso, error, ejecutar } = useAccion()
  return (
    <section className="psn-panel psn-decision" aria-labelledby="psn-confirmar">
      <h2 ref={titulo} id="psn-confirmar" tabIndex={-1}>
        ¿Cambiar la contraseña de {cuenta.nombre}?
      </h2>
      <p>La que tiene ahora deja de servir. Te damos una nueva para que se la entregues.</p>
      {error ? (
        <p className="psn-campo__error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="psn-acciones">
        <button
          type="button"
          className="psn-boton"
          aria-disabled={enCurso || undefined}
          onClick={() => void ejecutar(async () => alCambiar(await servicio.nuevaContrasena(cuenta.id)))}
        >
          Crear una nueva
        </button>
        <button type="button" className="psn-boton psn-boton--secundario" onClick={alCerrar}>
          Cancelar
        </button>
      </div>
    </section>
  )
}

function EntregarContrasena({ cuenta, contrasena, nueva, alCerrar }: { cuenta: Cuenta; contrasena: string; nueva: boolean; alCerrar: () => void }) {
  const titulo = useFocoDePanel<HTMLHeadingElement>()
  const [copiado, setCopiado] = useState<boolean | null>(null)
  return (
    <section className="psn-panel psn-decision" aria-labelledby="psn-entregar">
      <h2 ref={titulo} id="psn-entregar" tabIndex={-1}>
        {nueva ? `Cuenta creada para ${cuenta.nombre}` : `Contraseña nueva de ${cuenta.nombre}`}
      </h2>
      <p>Copia la contraseña ahora y entrégasela: al cerrar este aviso no se vuelve a mostrar.</p>
      <dl className="psn-credenciales">
        <dt>Usuario</dt>
        <dd>{cuenta.usuario}</dd>
        <dt>Contraseña</dt>
        <dd className="psn-contrasena">{contrasena}</dd>
      </dl>
      <div className="psn-acciones">
        <button
          type="button"
          className="psn-boton"
          onClick={async () => setCopiado(await copiar(`Usuario: ${cuenta.usuario}\nContraseña: ${contrasena}`))}
        >
          <Icono nombre="copiar" />
          Copiar usuario y contraseña
        </button>
        <button type="button" className="psn-boton psn-boton--secundario" onClick={alCerrar}>
          Ya la guardé
        </button>
        <span className="psn-copiado" role="status">
          {copiado ? (
            <>
              <Icono nombre="check" tamano={16} />
              Copiadas
            </>
          ) : null}
          {copiado === false ? 'No se pudo copiar. Selecciónalas y cópialas a mano.' : null}
        </span>
      </div>
    </section>
  )
}

function FilaCuenta({ cuenta, alPedirContrasena }: { cuenta: Cuenta; alPedirContrasena: () => void }) {
  const { enCurso, error, ejecutar } = useAccion()
  return (
    <tr>
      <td className="psn-tabla__titulo">{cuenta.nombre}</td>
      <td data-rotulo="Usuario">{cuenta.usuario}</td>
      <td className="psn-tabla__fecha" data-rotulo="Último ingreso">{cuenta.ultimoIngreso ? escribirMomento(cuenta.ultimoIngreso) : 'Nunca'}</td>
      <td className="psn-tabla__estado">
        <span className={`psn-estado ${cuenta.activa ? 'psn-estado--aprobada' : 'psn-estado--reemplazada'}`}>
          {cuenta.activa ? <Icono nombre="check" tamano={16} /> : null}
          {cuenta.activa ? 'Activa' : 'Desactivada'}
        </span>
      </td>
      <td className="psn-tabla__acciones">
        <div className="psn-acciones">
          <button type="button" className="psn-boton psn-boton--secundario psn-boton--chico" onClick={alPedirContrasena}>
            Cambiar contraseña
            <span className="psn-oculto"> de {cuenta.nombre}</span>
          </button>
          <button
            type="button"
            className="psn-boton psn-boton--secundario psn-boton--chico psn-boton--interruptor"
            aria-disabled={enCurso || undefined}
            onClick={() => void ejecutar(() => servicio.activarCuenta(cuenta.id, !cuenta.activa))}
          >
            {cuenta.activa ? 'Desactivar' : 'Activar'}
            <span className="psn-oculto"> la cuenta de {cuenta.nombre}</span>
          </button>
        </div>
        {error ? (
          <span className="psn-campo__error" role="alert">
            {error}
          </span>
        ) : null}
      </td>
    </tr>
  )
}

export default function PaginaCuentas() {
  const cuentas = useConsulta(servicio.cuentas)
  const [panel, setPanel] = useState<Panel | null>(null)
  if (cuentas.estado !== 'listo') return <Espera consulta={cuentas} />
  const cerrar = () => setPanel(null)
  return (
    <>
      <Encabezado
        titulo="Cuentas de las universidades"
        bajada="Cada universidad ingresa con su usuario y su contraseña. Si desactivas una cuenta ya no puede ingresar, pero sus entregas se conservan."
      >
        {panel?.tipo === 'crear' ? null : (
          <button type="button" className={panel ? 'psn-boton psn-boton--secundario' : 'psn-boton'} onClick={() => setPanel({ tipo: 'crear' })}>
            <Icono nombre="mas" />
            Crear una cuenta
          </button>
        )}
      </Encabezado>
      {panel?.tipo === 'crear' ? (
        <CrearCuenta alCerrar={cerrar} alCrear={(cuenta, contrasena) => setPanel({ tipo: 'entregar', cuenta, contrasena, nueva: true })} />
      ) : null}
      {panel?.tipo === 'confirmar' ? (
        <ConfirmarContrasena
          key={panel.cuenta.id}
          cuenta={panel.cuenta}
          alCerrar={cerrar}
          alCambiar={(contrasena) => setPanel({ tipo: 'entregar', cuenta: panel.cuenta, contrasena, nueva: false })}
        />
      ) : null}
      {panel?.tipo === 'entregar' ? <EntregarContrasena key={panel.contrasena} {...panel} alCerrar={cerrar} /> : null}
      <section className="psn-panel" aria-label="Cuentas">
        {cuentas.datos.length === 0 ? (
          <div className="psn-vacio">
            <h2>Todavía no hay cuentas</h2>
            <p>Crea la primera para que esa universidad pueda ingresar y entregar su archivo.</p>
          </div>
        ) : (
          <table className="psn-tabla psn-tabla--apilable psn-tabla--estados psn-tabla--cuentas">
            <thead>
              <tr>
                <th scope="col">Universidad</th>
                <th scope="col">Usuario</th>
                <th scope="col">Último ingreso</th>
                <th scope="col">Cuenta</th>
                <td />
              </tr>
            </thead>
            <tbody>
              {cuentas.datos.map((cuenta) => (
                <FilaCuenta key={cuenta.id} cuenta={cuenta} alPedirContrasena={() => setPanel({ tipo: 'confirmar', cuenta })} />
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
