/**
 * Figura 17 del documento (sección 10.14), redibujada en corto: el producto
 * llega en versión final, lo revisa otra persona con la lista de verificación
 * y, según el resultado, se aprueba y se publica o vuelve a quien lo elaboró.
 */
export default function RevisionPrevia() {
  return (
    <div className="pg-vi-flujo">
      <ol className="pg-vi-flujo-tramo">
        <li className="pg-caja pg-vi-flujo-inicio">Producto en versión final</li>
        <li className="pg-caja pg-caja-borde">
          Se asigna un revisor distinto de quien lo elaboró: la dependencia líder o el jefe de la dependencia
        </li>
        <li className="pg-caja pg-caja-borde">
          Se aplican la lista de verificación y el control de revelación estadística, que cuida que ninguna cifra deje
          reconocer a una persona
        </li>
        <li className="pg-caja pg-caja-cielo pg-vi-flujo-pregunta">¿Cumple todos los aspectos?</li>
      </ol>
      <div className="pg-vi-flujo-ramas">
        <div className="pg-vi-flujo-rama">
          <span className="pg-etiqueta">Sí</span>
          <ol>
            <li className="pg-caja pg-caja-borde">
              Se registra la aprobación con la fecha y el nombre de quien revisó
            </li>
            <li className="pg-caja pg-caja-magenta">
              Se publica según el calendario y se conservan los soportes del cálculo
            </li>
          </ol>
        </div>
        <div className="pg-vi-flujo-rama">
          <span className="pg-etiqueta pg-etiqueta-naranja">No</span>
          <ol>
            <li className="pg-caja pg-caja-borde">Vuelve con observaciones a quien lo elaboró</li>
            <li className="pg-caja pg-caja-borde">Se corrige y se revisa otra vez con la lista</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
