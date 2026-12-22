import { useRef, useState, type SyntheticEvent } from 'react'
import { SESION_TERMINADA } from '../datos/contrato'
import { CONTRASENA_EJEMPLO, CUENTAS_DE_PRUEBA } from '../datos/ejemplo'
import { textoDelCierre } from '../datos/periodos'
import { demostracion, servicio } from '../datos/servicio'
import { ID_CONTENIDO } from '../marco/contenido'
import FranjaPrueba from '../marco/FranjaPrueba'
import { NOMBRE } from '../proyecto'
import logo from '../recursos/img/logo-observatorio-blanco.png'
import BotonPlantilla from '../ui/BotonPlantilla'
import Campo from '../ui/Campo'
import { useAccion, useConsulta } from '../ui/datos'
import Icono from '../ui/Icono'

/** Lo que se puede saber y hacer sin cuenta: de qué se trata, hasta cuándo y con qué plantilla. */
function Portada() {
  const periodos = useConsulta(servicio.periodos)
  const plantilla = useConsulta(servicio.plantilla)
  const periodo = periodos.estado === 'listo' ? periodos.datos[0] : undefined
  return (
    <section className="psn-portada">
      <h1>{NOMBRE}</h1>
      <p className="psn-portada__bajada">
        Entrega el archivo de Excel de tu universidad. Aquí mismo se revisa contra la plantilla y sabes qué corregir.
      </p>
      <div className="psn-portada__periodo">
        {periodo ? (
          <>
            <strong>Periodo {periodo.nombre}</strong>
            <span>{textoDelCierre(periodo)}</span>
          </>
        ) : null}
        {plantilla.estado === 'listo' ? (
          <div>
            <BotonPlantilla plantilla={plantilla.datos} periodo={periodo} />
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default function Ingreso({ perdioSesion }: { perdioSesion: boolean }) {
  const [usuario, setUsuario] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [visible, setVisible] = useState(false)
  const [faltan, setFaltan] = useState({ usuario: false, contrasena: false })
  const { enCurso, error, ejecutar } = useAccion()
  const formulario = useRef<HTMLFormElement>(null)

  function enviar(evento: SyntheticEvent<HTMLFormElement>) {
    evento.preventDefault()
    const sinDato = { usuario: !usuario.trim(), contrasena: !contrasena }
    setFaltan(sinDato)
    if (sinDato.usuario || sinDato.contrasena) {
      formulario.current?.querySelector<HTMLInputElement>(`[name=${sinDato.usuario ? 'usuario' : 'contrasena'}]`)?.focus()
      return
    }
    void ejecutar(() => servicio.ingresar(usuario, contrasena))
  }

  return (
    <div className="psn-ingreso">
      <title>{`Ingreso · ${NOMBRE}`}</title>
      <div className="psn-marca">
        <img src={logo} alt="Observatorio de Sapiencia" width={1319} height={390} />
      </div>
      <FranjaPrueba />
      <main id={ID_CONTENIDO} className="psn-ingreso__cuerpo" tabIndex={-1}>
        <Portada />
        <div className="psn-acceso">
          <div>
            <h2>Ingresa</h2>
            <p>Con la cuenta que te dio el Observatorio, de universidad o de administrador.</p>
          </div>
          {perdioSesion ? (
            <div className="psn-aviso">
              <Icono nombre="reloj" />
              <p>{SESION_TERMINADA}</p>
            </div>
          ) : null}
          <form ref={formulario} className="psn-formulario" noValidate onSubmit={enviar}>
            <Campo etiqueta="Usuario" error={faltan.usuario ? 'Escribe tu usuario.' : null}>
              {(control) => (
                <input
                  {...control}
                  className="psn-control"
                  name="usuario"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                />
              )}
            </Campo>
            <Campo
              etiqueta="Contraseña"
              error={faltan.contrasena ? 'Escribe tu contraseña.' : null}
              ayuda="Si la olvidaste, pídele una nueva al Observatorio."
            >
              {(control) => (
                <div className="psn-con-boton">
                  <input
                    {...control}
                    className="psn-control"
                    name="contrasena"
                    type={visible ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                  />
                  <button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>
                    <Icono nombre={visible ? 'ojo-tachado' : 'ojo'} />
                    <span className="psn-oculto">Mostrar la contraseña</span>
                  </button>
                </div>
              )}
            </Campo>
            {error ? (
              <div className="psn-aviso psn-aviso--mal" role="alert">
                <p>{error}</p>
              </div>
            ) : null}
            <button type="submit" className="psn-boton" aria-disabled={enCurso || undefined}>
              {enCurso ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>
          {demostracion ? (
            <div className="psn-cuentas-prueba">
              <p>
                <strong>Para probar</strong>, entra con una de estas cuentas:
              </p>
              <div className="psn-acciones">
                {CUENTAS_DE_PRUEBA.map((cuenta) => (
                  <button
                    key={cuenta.usuario}
                    type="button"
                    className="psn-boton psn-boton--chico"
                    aria-disabled={enCurso || undefined}
                    onClick={() => void ejecutar(() => servicio.ingresar(cuenta.usuario, CONTRASENA_EJEMPLO))}
                  >
                    {cuenta.nombre}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  )
}
