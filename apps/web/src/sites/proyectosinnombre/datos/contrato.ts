/**
 * Lo que la interfaz le pide a los datos. Hoy lo cumple una demostración que
 * vive en el navegador (demostracion.ts); cuando haya servidor basta con otra
 * implementación de `Servicio` (servicio.ts elige cuál) y las páginas no
 * cambian: ya tratan todo como asíncrono y con posibles errores.
 */
import type { Columna, Plantilla } from '../plantilla/plantilla'
import type { Revision } from '../plantilla/revisar'

export type Rol = 'universidad' | 'administrador'

export interface Cuenta {
  id: string
  rol: Rol
  nombre: string
  usuario: string
  activa: boolean
  creada: string
  ultimoIngreso: string | null
}

export interface Periodo {
  id: string
  nombre: string
  /** Último día para entregar, en hora de Medellín (AAAA-MM-DD). */
  cierra: string
}

export type EstadoEntrega = 'en-revision' | 'aprobada' | 'devuelta'

export interface Entrega {
  id: string
  /** Consecutivo: identifica la entrega al hablar de ella. */
  numero: number
  periodoId: string
  cuentaId: string
  /** Nombre del archivo tal como lo subió la universidad. */
  archivo: string
  bytes: number
  filas: number
  versionPlantilla: number
  enviada: string
  estado: EstadoEntrega
  /** Cuándo se aprobó o se devolvió. */
  decidida: string | null
  /** Qué debe corregir la universidad, si se devolvió. */
  comentario: string | null
}

/** Lo que se dice cuando la sesión se vence o se cierra en otra parte. */
export const SESION_TERMINADA = 'Tu sesión terminó. Ingresa otra vez.'

/** Largo máximo de lo que se le pide corregir a una universidad. */
export const MAX_COMENTARIO = 600

export interface DatosCuenta {
  nombre: string
  usuario: string
}

export type CodigoErrorServicio =
  | 'credenciales'
  | 'cuenta-inactiva'
  | 'sin-sesion'
  | 'sin-permiso'
  | 'periodo-cerrado'
  | 'no-cumple'
  | 'datos'
  | 'no-existe'
  | 'sin-espacio'

/** Error esperado, con un mensaje que se le puede mostrar a la persona. */
export class ErrorServicio extends Error {
  readonly codigo: CodigoErrorServicio
  /** Con 'no-cumple': por qué se rechazó el archivo. */
  readonly revision: Revision | null
  constructor(codigo: CodigoErrorServicio, mensaje: string, revision: Revision | null = null) {
    super(mensaje)
    this.name = 'ErrorServicio'
    this.codigo = codigo
    this.revision = revision
  }
}

export interface Servicio {
  /**
   * Avisa cuando cambian los datos (también desde otra pestaña) y cuando la
   * sesión se pierde: con eso la interfaz vuelve al ingreso. Devuelve cómo
   * dejar de escuchar.
   */
  alCambiar: (aviso: () => void) => () => void

  // Sin sesión
  sesion: () => Promise<Cuenta | null>
  ingresar: (usuario: string, contrasena: string) => Promise<Cuenta>
  salir: () => Promise<void>
  /** La vigente o, para mirar una entrega vieja, la versión con la que se revisó. */
  plantilla: (version?: number) => Promise<Plantilla>
  /** Todos los periodos, del más reciente al más antiguo: el primero es el vigente. */
  periodos: () => Promise<Periodo[]>

  // Universidad
  /** Las entregas de la universidad que ingresó, de la más reciente a la más antigua. */
  misEntregas: () => Promise<Entrega[]>
  /** Vuelve a revisar el archivo contra la plantilla vigente y, si cumple, lo entrega. */
  entregar: (archivo: File) => Promise<Entrega>

  // Universidad (las suyas) y administrador
  archivoDe: (entregaId: string) => Promise<Blob>

  // Administrador
  entregas: () => Promise<Entrega[]>
  aprobar: (entregaId: string) => Promise<void>
  devolver: (entregaId: string, comentario: string) => Promise<void>
  /** Deshace una aprobación o una devolución. */
  volverARevisar: (entregaId: string) => Promise<void>
  cambiarPeriodo: (periodoId: string, datos: Omit<Periodo, 'id'>) => Promise<void>
  abrirPeriodo: (datos: Omit<Periodo, 'id'>) => Promise<void>
  cuentas: () => Promise<Cuenta[]>
  /** Crea la cuenta de una universidad y devuelve su contraseña, que no se vuelve a mostrar. */
  crearCuenta: (datos: DatosCuenta) => Promise<{ cuenta: Cuenta; contrasena: string }>
  nuevaContrasena: (cuentaId: string) => Promise<string>
  activarCuenta: (cuentaId: string, activa: boolean) => Promise<void>
  publicarPlantilla: (columnas: Columna[]) => Promise<Plantilla>
}
