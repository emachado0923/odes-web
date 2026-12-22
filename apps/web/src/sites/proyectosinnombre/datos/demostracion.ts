/**
 * `Servicio` de demostración: todo ocurre y se guarda en este navegador.
 *
 * NO ES SEGURO NI ENVÍA NADA: las cuentas son de ejemplo y las contraseñas
 * quedan legibles en el almacenamiento del navegador. Sirve para probar la
 * interfaz completa mientras se construye el servidor, y cumple las mismas
 * reglas que tendrá que cumplir él (permisos, plazo, plantilla vigente).
 */
import { limpiar, normalizarColumnas, plegar, problemasDePlantilla, type Columna } from '../plantilla/plantilla'
import { revisarArchivo } from '../plantilla/revisar'
import { crearAlmacenArchivos, enNavegador, type AlmacenArchivos, type Guardado } from './almacen'
import { ErrorServicio, MAX_COMENTARIO, SESION_TERMINADA, type Cuenta, type Entrega, type Periodo, type Rol, type Servicio } from './contrato'
import { archivoDeEntrega, estadoInicial, type EstadoDemostracion } from './ejemplo'
import { escribirDia, estaAbierto, hoyEnMedellin, vigentes } from './periodos'
import { USUARIO_VALIDO } from './usuario'

const CLAVE_ESTADO = 'proyecto-sin-nombre.datos'
const CLAVE_SESION = 'proyecto-sin-nombre.sesion'

/** Sin caracteres que se confundan al dictarla o copiarla a mano (0/O, 1/l/I). */
const ALFABETO = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const LARGO_CONTRASENA = 12

function alAzar(largo: number, alfabeto: string): string {
  // Se descartan los bytes del último tramo incompleto para no favorecer ninguna letra.
  const limite = Math.floor(256 / alfabeto.length) * alfabeto.length
  let texto = ''
  while (texto.length < largo) {
    for (const byte of crypto.getRandomValues(new Uint8Array(largo))) {
      if (byte < limite && texto.length < largo) texto += alfabeto[byte % alfabeto.length]
    }
  }
  return texto
}

export interface OpcionesDemostracion {
  datos: Guardado
  sesion: Guardado
  archivos: AlmacenArchivos
  ahora: () => Date
}

export interface Demostracion extends Servicio {
  /** Borra lo hecho y vuelve al ejemplo inicial. No cierra la sesión. */
  reiniciar: () => Promise<void>
}

export function crearDemostracion(opciones: Partial<OpcionesDemostracion> = {}): Demostracion {
  const {
    datos = enNavegador(() => localStorage),
    sesion: guardadoSesion = enNavegador(() => sessionStorage),
    archivos = crearAlmacenArchivos(),
    ahora = () => new Date(),
  } = opciones
  const avisos = new Set<() => void>()
  const avisar = () => avisos.forEach((aviso) => aviso())
  /** Si la interfaz cree que hay alguien con la sesión abierta. */
  let conSesion = false

  function guardar(estado: EstadoDemostracion) {
    try {
      datos.guardar(CLAVE_ESTADO, JSON.stringify(estado))
    } catch {
      throw new ErrorServicio('sin-espacio', 'El navegador no tiene espacio para guardar. Libera espacio o empieza de cero.')
    }
  }

  function leer(): EstadoDemostracion {
    try {
      const estado = JSON.parse(datos.leer(CLAVE_ESTADO) ?? 'null') as EstadoDemostracion | null
      if (estado?.version === 1) return estado
    } catch {
      // Datos dañados: se empieza otra vez con el ejemplo.
    }
    const nuevo = estadoInicial(ahora())
    guardar(nuevo)
    return nuevo
  }

  /** Aplica un cambio sobre los datos más recientes, lo guarda y avisa. */
  function cambiar<T>(cambio: (estado: EstadoDemostracion) => T): T {
    const estado = leer()
    const resultado = cambio(estado)
    guardar(estado)
    avisar()
    return resultado
  }

  function cuentaActual(estado: EstadoDemostracion): Cuenta | null {
    const id = guardadoSesion.leer(CLAVE_SESION)
    return estado.cuentas.find((c) => c.id === id && c.activa) ?? null
  }

  /** Quien tiene la sesión abierta. Si se perdió, lo avisa una sola vez. */
  function exigirSesion(estado: EstadoDemostracion): Cuenta {
    const cuenta = cuentaActual(estado)
    if (cuenta) return cuenta
    if (conSesion) {
      conSesion = false
      queueMicrotask(avisar)
    }
    throw new ErrorServicio('sin-sesion', SESION_TERMINADA)
  }

  function exigir(rol: Rol, estado = leer()): Cuenta {
    const cuenta = exigirSesion(estado)
    if (cuenta.rol !== rol) throw new ErrorServicio('sin-permiso', 'Tu cuenta no puede hacer esto.')
    return cuenta
  }

  function buscar<T extends { id: string }>(lista: T[], id: string, que: string): T {
    const encontrado = lista.find((x) => x.id === id)
    if (!encontrado) throw new ErrorServicio('no-existe', `No encontramos ${que}. Quizá se borró en otra pestaña.`)
    return encontrado
  }

  const plantillaVigente = (estado: EstadoDemostracion) => estado.plantillas[estado.plantillas.length - 1]
  const periodoVigente = (estado: EstadoDemostracion) => estado.periodos[estado.periodos.length - 1]
  const deReciente = (entregas: Entrega[]) => entregas.toSorted((a, b) => b.numero - a.numero)

  /** La entrega que se va a decidir: tiene que ser la última de esa universidad en el periodo. */
  function decidible(estado: EstadoDemostracion, id: string): Entrega {
    const entrega = buscar(estado.entregas, id, 'esa entrega')
    if (vigentes(estado.entregas, entrega.periodoId).get(entrega.cuentaId)?.id !== id) {
      throw new ErrorServicio('datos', 'La universidad envió otro archivo que reemplaza a este. Revisa la entrega más reciente.')
    }
    return entrega
  }

  function validarPeriodo(estado: EstadoDemostracion, { nombre, cierra }: Omit<Periodo, 'id'>, id?: string): Omit<Periodo, 'id'> {
    const limpio = limpiar(nombre)
    if (!limpio) throw new ErrorServicio('datos', 'Escribe el nombre del periodo.')
    if (estado.periodos.some((p) => p.id !== id && plegar(p.nombre) === plegar(limpio))) {
      throw new ErrorServicio('datos', `Ya existe el periodo ${limpio}.`)
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cierra)) throw new ErrorServicio('datos', 'Elige la fecha de cierre.')
    const hoy = hoyEnMedellin(ahora())
    if (cierra < hoy) throw new ErrorServicio('datos', `La fecha de cierre ya pasó. Elige desde el ${escribirDia(hoy)}.`)
    return { nombre: limpio, cierra }
  }

  if (typeof window !== 'undefined') {
    // Cambios hechos en otra pestaña.
    window.addEventListener('storage', (evento) => {
      if (evento.key === CLAVE_ESTADO || evento.key === null) avisar()
    })
  }

  return {
    alCambiar(aviso) {
      avisos.add(aviso)
      return () => avisos.delete(aviso)
    },

    async sesion() {
      const cuenta = cuentaActual(leer())
      conSesion = cuenta !== null
      return cuenta
    },

    async ingresar(usuario, contrasena) {
      const estado = leer()
      const cuenta = estado.cuentas.find((c) => c.usuario === usuario.trim().toLowerCase())
      if (!cuenta || estado.contrasenas[cuenta.id] !== contrasena) {
        throw new ErrorServicio('credenciales', 'El usuario o la contraseña no coinciden. Revísalos e intenta otra vez.')
      }
      if (!cuenta.activa) {
        throw new ErrorServicio('cuenta-inactiva', 'Esta cuenta está desactivada. Pídele al Observatorio que la active.')
      }
      guardadoSesion.guardar(CLAVE_SESION, cuenta.id)
      return cambiar((e) => {
        const actual = buscar(e.cuentas, cuenta.id, 'la cuenta')
        actual.ultimoIngreso = ahora().toISOString()
        return actual
      })
    },

    async salir() {
      guardadoSesion.guardar(CLAVE_SESION, null)
      avisar()
    },

    async plantilla(version) {
      const estado = leer()
      if (version === undefined) return plantillaVigente(estado)
      const pedida = estado.plantillas.find((p) => p.version === version)
      if (!pedida) throw new ErrorServicio('no-existe', `No encontramos la versión ${version} de la plantilla.`)
      return pedida
    },

    async periodos() {
      return leer().periodos.toReversed()
    },

    async misEntregas() {
      const estado = leer()
      const { id } = exigir('universidad', estado)
      return deReciente(estado.entregas.filter((e) => e.cuentaId === id))
    },

    async entregar(archivo) {
      const antes = leer()
      exigir('universidad', antes)
      const revision = await revisarArchivo(archivo, plantillaVigente(antes))
      if (revision.resultado !== 'cumple') {
        throw new ErrorServicio('no-cumple', 'El archivo no cumple la plantilla vigente.', revision)
      }
      const id = `entrega-${alAzar(12, ALFABETO)}`
      try {
        await archivos.guardar(id, archivo)
      } catch {
        throw new ErrorServicio('sin-espacio', 'El navegador no tiene espacio para guardar el archivo.')
      }
      return cambiar((estado) => {
        const cuenta = exigir('universidad', estado)
        const periodo = periodoVigente(estado)
        if (!estaAbierto(periodo, ahora())) {
          throw new ErrorServicio('periodo-cerrado', `El periodo ${periodo.nombre} ya cerró y no recibe más archivos.`)
        }
        const entrega: Entrega = {
          id,
          numero: Math.max(0, ...estado.entregas.map((e) => e.numero)) + 1,
          periodoId: periodo.id,
          cuentaId: cuenta.id,
          archivo: archivo.name,
          bytes: archivo.size,
          filas: revision.filas,
          versionPlantilla: plantillaVigente(antes).version,
          enviada: ahora().toISOString(),
          estado: 'en-revision',
          decidida: null,
          comentario: null,
        }
        estado.entregas.push(entrega)
        return entrega
      })
    },

    async archivoDe(entregaId) {
      const estado = leer()
      const cuenta = exigirSesion(estado)
      const entrega = buscar(estado.entregas, entregaId, 'esa entrega')
      if (cuenta.rol !== 'administrador' && entrega.cuentaId !== cuenta.id) {
        throw new ErrorServicio('sin-permiso', 'Esa entrega es de otra universidad.')
      }
      const guardado = await archivos.leer(entregaId)
      if (guardado) return guardado
      const plantilla = estado.plantillas.find((p) => p.version === entrega.versionPlantilla)
      if (entregaId.startsWith('ejemplo-') && plantilla) return archivoDeEntrega(entrega, plantilla)
      throw new ErrorServicio('no-existe', 'El archivo ya no está guardado en este navegador.')
    },

    async entregas() {
      const estado = leer()
      exigir('administrador', estado)
      return deReciente(estado.entregas)
    },

    async aprobar(entregaId) {
      exigir('administrador')
      cambiar((estado) => {
        Object.assign(decidible(estado, entregaId), { estado: 'aprobada', decidida: ahora().toISOString(), comentario: null })
      })
    },

    async devolver(entregaId, comentario) {
      exigir('administrador')
      const texto = comentario.trim()
      if (!texto) throw new ErrorServicio('datos', 'Escribe qué debe corregir la universidad.')
      if (texto.length > MAX_COMENTARIO) throw new ErrorServicio('datos', `El comentario admite hasta ${MAX_COMENTARIO} caracteres.`)
      cambiar((estado) => {
        Object.assign(decidible(estado, entregaId), { estado: 'devuelta', decidida: ahora().toISOString(), comentario: texto })
      })
    },

    async volverARevisar(entregaId) {
      exigir('administrador')
      cambiar((estado) => {
        Object.assign(decidible(estado, entregaId), { estado: 'en-revision', decidida: null, comentario: null })
      })
    },

    async cambiarPeriodo(periodoId, nuevo) {
      exigir('administrador')
      cambiar((estado) => {
        Object.assign(buscar(estado.periodos, periodoId, 'ese periodo'), validarPeriodo(estado, nuevo, periodoId))
      })
    },

    async abrirPeriodo(nuevo) {
      exigir('administrador')
      cambiar((estado) => {
        estado.periodos.push({ id: `periodo-${alAzar(8, ALFABETO)}`, ...validarPeriodo(estado, nuevo) })
      })
    },

    async cuentas() {
      const estado = leer()
      exigir('administrador', estado)
      return estado.cuentas.filter((c) => c.rol === 'universidad').toSorted((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true }))
    },

    async crearCuenta({ nombre, usuario }) {
      exigir('administrador')
      return cambiar((estado) => {
        const limpio = limpiar(nombre)
        const usuarioLimpio = usuario.trim().toLowerCase()
        if (!limpio) throw new ErrorServicio('datos', 'Escribe el nombre de la universidad.')
        if (!USUARIO_VALIDO.test(usuarioLimpio)) {
          throw new ErrorServicio('datos', 'El usuario lleva de 3 a 40 letras sin tilde, números, puntos o guiones.')
        }
        if (estado.cuentas.some((c) => c.usuario === usuarioLimpio)) {
          throw new ErrorServicio('datos', `El usuario ${usuarioLimpio} ya existe. Escribe otro.`)
        }
        if (estado.cuentas.some((c) => plegar(c.nombre) === plegar(limpio))) {
          throw new ErrorServicio('datos', `${limpio} ya tiene una cuenta.`)
        }
        const cuenta: Cuenta = {
          id: `cuenta-${alAzar(12, ALFABETO)}`,
          rol: 'universidad',
          nombre: limpio,
          usuario: usuarioLimpio,
          activa: true,
          creada: ahora().toISOString(),
          ultimoIngreso: null,
        }
        const contrasena = alAzar(LARGO_CONTRASENA, ALFABETO)
        estado.cuentas.push(cuenta)
        estado.contrasenas[cuenta.id] = contrasena
        return { cuenta, contrasena }
      })
    },

    async nuevaContrasena(cuentaId) {
      exigir('administrador')
      return cambiar((estado) => {
        const contrasena = alAzar(LARGO_CONTRASENA, ALFABETO)
        estado.contrasenas[buscar(estado.cuentas, cuentaId, 'esa cuenta').id] = contrasena
        return contrasena
      })
    },

    async activarCuenta(cuentaId, activa) {
      exigir('administrador')
      cambiar((estado) => {
        buscar(estado.cuentas, cuentaId, 'esa cuenta').activa = activa
      })
    },

    async publicarPlantilla(columnas: Columna[]) {
      exigir('administrador')
      const [problema] = problemasDePlantilla(columnas)
      if (problema) throw new ErrorServicio('datos', problema.mensaje)
      return cambiar((estado) => {
        const nueva = {
          version: plantillaVigente(estado).version + 1,
          publicada: ahora().toISOString(),
          columnas: normalizarColumnas(columnas),
        }
        estado.plantillas.push(nueva)
        return nueva
      })
    },

    async reiniciar() {
      await archivos.vaciar()
      datos.guardar(CLAVE_ESTADO, null)
      avisar()
    },
  }
}
