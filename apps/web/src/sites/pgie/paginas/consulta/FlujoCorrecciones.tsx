/**
 * Figura 21 del documento redibujada: flujograma de gestión de correcciones de
 * cifras publicadas (sección 13.7). Mismas cajas, mismas preguntas y mismas
 * salidas que la figura. Es una lista ordenada: un lector de pantalla la lee en
 * secuencia, con sus dos preguntas y sus ramas. En pantallas anchas la rama
 * lateral va a la derecha de la pregunta, como en el documento; en el celular,
 * debajo.
 */
import type { ReactNode } from 'react'

function Paso({ children }: { children: ReactNode }) {
  return (
    <li className="pg-co-fl-fila">
      <div className="pg-co-fl-principal">{children}</div>
    </li>
  )
}

function Pregunta({
  pregunta,
  lado,
  ladoRespuesta,
  sigueRespuesta,
}: {
  pregunta: string
  lado: ReactNode
  ladoRespuesta: 'Sí' | 'No'
  sigueRespuesta: 'Sí' | 'No'
}) {
  return (
    <li className="pg-co-fl-fila es-decision">
      <div className="pg-co-fl-principal">
        <span className="pg-co-fl-rombo">
          <span>{pregunta}</span>
        </span>
      </div>
      <div className="pg-co-fl-rama">
        <span className="pg-co-fl-respuesta">
          <span className="pg-sr">Si la respuesta es </span>
          {ladoRespuesta}
          <span className="pg-sr">:</span>
        </span>
        {lado}
      </div>
      <div className="pg-co-fl-sigue">
        <span className="pg-co-fl-respuesta">
          <span className="pg-sr">Si la respuesta es </span>
          {sigueRespuesta}
          <span className="pg-sr">, sigue el paso siguiente.</span>
        </span>
      </div>
    </li>
  )
}

export default function FlujoCorrecciones() {
  return (
    <ol className="pg-co-flujo">
      <Paso>
        <span className="pg-caja pg-co-fl-ovalo">Posible error en una cifra publicada</span>
      </Paso>
      <Paso>
        <span className="pg-caja pg-caja-borde">
          Verificar el error y su alcance
          <span className="pg-co-fl-quien">Dependencia responsable</span>
        </span>
      </Paso>
      <Pregunta
        pregunta="¿Error confirmado?"
        ladoRespuesta="No"
        sigueRespuesta="Sí"
        lado={
          <span className="pg-caja pg-caja-borde">
            Responder a quien informó, con la explicación
            <span className="pg-co-fl-quien">Ahí termina el trámite</span>
          </span>
        }
      />
      <Paso>
        <span className="pg-caja pg-caja-borde">Corregir la cifra y los productos afectados</span>
      </Paso>
      <Paso>
        <span className="pg-caja pg-caja-borde">Aplicar la revisión previa a la difusión</span>
      </Paso>
      <Paso>
        <span className="pg-caja pg-caja-borde">
          Publicar la versión corregida con nota de fecha y causa; conservar la versión anterior
        </span>
      </Paso>
      <Pregunta
        pregunta="¿Afecta reportes a otras entidades?"
        ladoRespuesta="Sí"
        sigueRespuesta="No"
        lado={
          <span className="pg-caja pg-caja-borde">
            Informar la corrección a los destinatarios
            <span className="pg-co-fl-quien">Y sigue al registro</span>
          </span>
        }
      />
      <Paso>
        <span className="pg-caja pg-caja-magenta">
          Registrar en el registro de correcciones
          <span className="pg-co-fl-quien">Dependencia líder</span>
        </span>
      </Paso>
      <Paso>
        <span className="pg-caja pg-co-fl-ovalo">Fin</span>
      </Paso>
    </ol>
  )
}
