/**
 * Dónde guarda la demostración: los datos en localStorage (así otra pestaña se
 * entera de los cambios), la sesión en sessionStorage (cada pestaña puede
 * entrar con una cuenta distinta) y los archivos en IndexedDB. Si el navegador
 * no deja usar alguno (modo privado, pruebas), se queda en memoria.
 */

const BASE = 'proyecto-sin-nombre'
const ALMACEN = 'archivos'

export interface Guardado {
  leer: (clave: string) => string | null
  /** Lanza si no hay espacio. */
  guardar: (clave: string, valor: string | null) => void
}

export function enNavegador(obtener: () => Storage): Guardado {
  let almacen: Storage | null
  const memoria = new Map<string, string>()
  try {
    almacen = obtener()
    almacen.getItem(BASE)
  } catch {
    almacen = null
  }
  return {
    leer: (clave) => (almacen ? almacen.getItem(clave) : (memoria.get(clave) ?? null)),
    guardar(clave, valor) {
      if (valor === null) {
        almacen?.removeItem(clave)
        memoria.delete(clave)
      } else if (almacen) almacen.setItem(clave, valor)
      else memoria.set(clave, valor)
    },
  }
}

export interface AlmacenArchivos {
  leer: (id: string) => Promise<Blob | null>
  guardar: (id: string, archivo: Blob) => Promise<void>
  vaciar: () => Promise<void>
}

function esperar<T>(peticion: IDBRequest<T>): Promise<T> {
  return new Promise((listo, fallo) => {
    peticion.onsuccess = () => listo(peticion.result)
    peticion.onerror = () => fallo(peticion.error)
  })
}

function abrirBase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  const peticion = indexedDB.open(BASE, 1)
  peticion.onupgradeneeded = () => peticion.result.createObjectStore(ALMACEN)
  return esperar(peticion).catch(() => null)
}

export function crearAlmacenArchivos(): AlmacenArchivos {
  const memoria = new Map<string, Blob>()
  let base: Promise<IDBDatabase | null> | null = null

  async function usar<T>(modo: IDBTransactionMode, accion: (almacen: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
    base ??= abrirBase()
    const abierta = await base
    return abierta ? esperar(accion(abierta.transaction(ALMACEN, modo).objectStore(ALMACEN))) : null
  }

  return {
    leer: async (id) => memoria.get(id) ?? (await usar<Blob | undefined>('readonly', (a) => a.get(id))) ?? null,
    async guardar(id, archivo) {
      if ((await usar('readwrite', (a) => a.put(archivo, id))) === null) memoria.set(id, archivo)
    },
    async vaciar() {
      memoria.clear()
      await usar('readwrite', (a) => a.clear())
    },
  }
}
