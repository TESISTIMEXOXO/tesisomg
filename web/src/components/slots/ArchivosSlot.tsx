import { FileText, Trash2, Upload } from 'lucide-react'
import { useId, useState, type DragEvent } from 'react'
import { tamanoDeArchivo } from '../../lib/moneda'
import type { Documento } from '../../types/documento'
import { Button } from '../ui/Button'

type ArchivoListado = Pick<Documento, 'id' | 'nombre' | 'tipo' | 'tamano' | 'puedeBorrar'>

export type ArchivosSlotProps = {
  archivos: ArchivoListado[]
  onSubir: (archivo: File) => void
  /** Con el nombre, para que la vista se abra con su título mientras llega el archivo. */
  onAbrir: (archivo: ArchivoListado) => void
  /** Qué se espera subir, para el texto de la zona de arrastre. */
  ayuda?: string
  /** Sin onBorrar no hay papelera. Con él, solo en los archivos con puedeBorrar, y pide un segundo clic. */
  onBorrar?: (archivo: ArchivoListado) => void
  borrando?: boolean
}

/**
 * Slot de archivos. El front muestra la lista y recibe el archivo; guardarlo y
 * entregarlo para verlo lo resuelve el backend.
 */
export function ArchivosSlot({ archivos, onSubir, onAbrir, ayuda = 'Vouchers, pasajes o seguros, en PDF o foto.', onBorrar, borrando = false }: ArchivosSlotProps) {
  const [porBorrar, setPorBorrar] = useState<string | null>(null)
  const idInput = useId()
  const [arrastrando, setArrastrando] = useState(false)

  function soltar(evento: DragEvent<HTMLLabelElement>) {
    evento.preventDefault()
    setArrastrando(false)
    const archivo = evento.dataTransfer.files[0]
    if (archivo) onSubir(archivo)
  }

  return (
    // flex-1: en una tarjeta estirada (Vos), la zona para soltar ocupa el lugar libre en vez de dejar un hueco.
    <div className="flex flex-1 flex-col gap-3">
      {archivos.length > 0 && (
        <ul className="flex flex-col gap-2">
          {archivos.map((archivo) => (
            <li key={archivo.id} className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAbrir(archivo)}
                className="flex min-h-toque min-w-0 flex-1 items-center gap-3 rounded-md trazo bg-papel-elevado px-4 py-2.5 text-left shadow-chica"
              >
                <span aria-hidden className="grid size-9 flex-none place-items-center rounded-sm trazo-fino tema-claro bg-cielo">
                  <FileText size={20} strokeWidth={2} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-bold">{archivo.nombre}</span>
                  <span className="text-meta text-tinta-suave">{tamanoDeArchivo(archivo.tamano)}</span>
                </span>
              </button>
              {onBorrar && archivo.puedeBorrar && (
                <Button variant="fantasma" size="icono" icon={Trash2} aria-label={`Borrar ${archivo.nombre}`} onClick={() => setPorBorrar(archivo.id)} />
              )}
              </div>
              {onBorrar && porBorrar === archivo.id && (
                <div role="group" aria-label={`Confirmar que se borra ${archivo.nombre}`} className="flex flex-wrap items-center gap-2">
                  <span className="text-meta text-tinta-suave">Se borra para siempre.</span>
                  <Button variant="secundario" size="sm" disabled={borrando} onClick={() => onBorrar(archivo)}>
                    Sí, borrar
                  </Button>
                  <Button variant="fantasma" size="sm" onClick={() => setPorBorrar(null)}>
                    Cancelar
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <label
        htmlFor={idInput}
        onDragOver={(evento) => {
          evento.preventDefault()
          setArrastrando(true)
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={soltar}
        className={`flex min-h-24 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed px-4 py-4 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-3 ${
          arrastrando ? 'bg-cielo-tinte' : 'bg-papel-elevado'
        }`}
      >
        <Upload size={20} strokeWidth={2} aria-hidden />
        <span className="text-etiqueta">Subir un archivo</span>
        <span className="text-meta text-tinta-suave">Arrastralo acá o tocá para elegirlo. {ayuda}</span>
        <input
          id={idInput}
          type="file"
          className="sr-only"
          onChange={(evento) => {
            const archivo = evento.target.files?.[0]
            if (archivo) onSubir(archivo)
            evento.target.value = ''
          }}
        />
      </label>
    </div>
  )
}
