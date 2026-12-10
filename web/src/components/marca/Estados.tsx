import { esDefinitivo, mensajeDeError } from '../../lib/mensajeDeError'
import type { PinzId } from '../../pinz/elenco'
import { PinzNote } from './PinzNote'

/** Mientras llegan los datos: el pinz de la sección, quieto, y una línea de texto. */
export function Cargando({ pinz, texto = 'Un momento, estamos trayendo los datos.' }: { pinz?: PinzId; texto?: string }) {
  return (
    <PinzNote tipo="vacio" pinz={pinz} title="Cargando…">
      {texto}
    </PinzNote>
  )
}

/** Algo no cargó. Si reintentar no sirve (no existe o no es tuyo), la salida es volver a Mis viajes. */
export function NoCargo({ error, onReintentar }: { error: Error | null; onReintentar?: () => void }) {
  if (esDefinitivo(error)) {
    return (
      <PinzNote tipo="error" title="No pudimos cargar esto" action="Ir a Mis viajes" actionTo="/viajes">
        {mensajeDeError(error)}
      </PinzNote>
    )
  }
  return (
    <PinzNote
      tipo="error"
      title="No pudimos cargar esto"
      action={onReintentar ? 'Probar de nuevo' : undefined}
      onAction={onReintentar}
    >
      {mensajeDeError(error)}
    </PinzNote>
  )
}
