import { useId, type ReactNode } from 'react'

export interface PropsControl {
  id: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

interface Props {
  etiqueta: string
  ayuda?: ReactNode
  error?: string | null
  className?: string
  /** Recibe los atributos que enlazan el control con su etiqueta, su ayuda y su error. */
  children: (control: PropsControl) => ReactNode
}

export default function Campo({ etiqueta, ayuda, error, className, children }: Props) {
  const id = useId()
  const descripcion = [ayuda ? `${id}-ayuda` : null, error ? `${id}-error` : null].filter(Boolean).join(' ')
  return (
    <div className={className ? `psn-campo ${className}` : 'psn-campo'}>
      <label htmlFor={id}>{etiqueta}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': descripcion || undefined })}
      {ayuda ? (
        <p className="psn-campo__ayuda" id={`${id}-ayuda`}>
          {ayuda}
        </p>
      ) : null}
      {error ? (
        <p className="psn-campo__error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
