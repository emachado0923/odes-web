import type { Entrega } from '../datos/contrato'
import { servicio } from '../datos/servicio'
import { useAccion } from './datos'
import { descargar } from './descargar'
import Icono from './Icono'

/** Descarga el Excel de una entrega. */
export default function BotonArchivo({ entrega, texto = 'Descargar' }: { entrega: Entrega; texto?: string }) {
  const { enCurso, error, ejecutar } = useAccion()
  return (
    <span className="psn-descarga">
      <button
        type="button"
        className="psn-boton psn-boton--secundario psn-boton--chico"
        aria-disabled={enCurso || undefined}
        onClick={() => void ejecutar(async () => descargar(await servicio.archivoDe(entrega.id), entrega.archivo))}
      >
        <Icono nombre="descargar" tamano={18} />
        {texto}
        <span className="psn-oculto"> {entrega.archivo}</span>
      </button>
      {error ? (
        <span className="psn-campo__error" role="alert">
          {error}
        </span>
      ) : null}
    </span>
  )
}
