import { useState } from 'react'
import { Cookie } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { aceptarCookies, hayQuePreguntarCookies, rechazarCookies } from '../../lib/cookies'
import { Button } from './Button'

/**
 * En mobile, una franja de lado a lado pegada abajo; donde hay barra de navegación, va arriba de ella para no tapar SOS.
 * Desde desktop es una tarjeta abajo a la derecha, adonde la barra ya no llega. Tapa "Agregar gasto" hasta que se responde.
 */
export function AvisoCookies() {
  const [visible, setVisible] = useState(hayQuePreguntarCookies)
  const { pathname } = useLocation()
  const conBarra = pathname.startsWith('/viajes') || pathname.startsWith('/vos')

  if (!visible) return null

  function responder(guardarRespuesta: () => void) {
    guardarRespuesta()
    setVisible(false)
  }

  return (
    <section
      aria-label="Aviso de cookies"
      className={`fixed inset-x-0 z-30 flex flex-col gap-3 trazo-t bg-papel-elevado px-4 py-3 lg:inset-x-auto lg:right-10 lg:bottom-4 lg:max-w-80 lg:rounded-md lg:trazo lg:p-3 lg:shadow-dura ${conBarra ? 'bottom-24 trazo-b' : 'bottom-0'}`}
    >
      <div className="flex items-start gap-2.5">
        <span className="tema-claro grid size-8 shrink-0 place-items-center rounded-full trazo-fino bg-sol text-tinta">
          <Cookie size={16} strokeWidth={2} aria-hidden />
        </span>
        <p className="text-meta">Usamos cookies. Las necesarias para iniciar sesión funcionan siempre.</p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" className="flex-1" onClick={() => responder(aceptarCookies)}>
          Aceptar
        </Button>
        <Button variant="secundario" size="sm" className="flex-1" onClick={() => responder(rechazarCookies)}>
          Rechazar
        </Button>
      </div>
    </section>
  )
}
