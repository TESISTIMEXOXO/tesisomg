import { Briefcase, CalendarDays, House, ListChecks, Plus, Wallet } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Outlet, useMatch, useParams } from 'react-router-dom'
import { CaminosDeFondo } from '../components/marca/CaminosDeFondo'
import { Cargando, NoCargo } from '../components/marca/Estados'
import { CompartirUbicacion } from '../components/slots/CompartirUbicacion'
import { BottomNav, type ItemNav } from '../components/ui/BottomNav'
import { ButtonLink } from '../components/ui/Button'
import { useSesion } from '../hooks/auth'
import { claveDelViaje, useViaje } from '../hooks/viajes'
import { etapaDelViaje } from '../lib/etapa'
import { expulsionDe } from '../lib/expulsion'
import type { Etapa } from '../types/viaje'
import { AvisoExpulsion } from './AvisoExpulsion'
import type { ContextoViaje } from './contextoViaje'
import { BarraSuperior } from './BarraSuperior'
import { EncabezadoViaje } from './EncabezadoViaje'

/* Lazy como la ruta: los datos de los 90 países no tienen que ir en el bundle de entrada. */
const PantallaEmergencias = lazy(() => import('../pages/viaje/Emergencias').then((m) => ({ default: m.PantallaEmergencias })))

function secciones(id: string): ItemNav[] {
  return [
    { id: 'inicio', label: 'Inicio', icon: House, to: `/viajes/${id}`, end: true },
    { id: 'agenda', label: 'Agenda', icon: CalendarDays, to: `/viajes/${id}/agenda` },
    { id: 'listas', label: 'Listas', icon: ListChecks, to: `/viajes/${id}/listas` },
    { id: 'cuentas', label: 'Cuentas', icon: Wallet, to: `/viajes/${id}/cuentas` },
    { id: 'baul', label: 'Baúl', icon: Briefcase, to: `/viajes/${id}/baul` },
  ]
}

/** Adentro de un viaje: encabezado con la etapa, las cinco secciones y la alarma fijas y, en Viaje, el gasto a mano. */
export function ViajeLayout() {
  const { id = '' } = useParams()
  const { data: sesion } = useSesion()
  const { data: viaje, isPending, error, refetch } = useViaje(id)
  const enEmergencias = useMatch('/viajes/:id/emergencias') !== null
  const [etapaElegida, setEtapaElegida] = useState<{ viajeId: string; etapa: Etapa } | null>(null)

  const items = secciones(id)

  let contenido
  let compartirUbicacion = null
  const expulsion = expulsionDe(error)
  // Emergencias nunca lleva pinz, ni siquiera mientras carga.
  // Si lo sacaron del grupo (aunque fuera mientras miraba el viaje), el aviso tapa todo lo demás.
  if (expulsion) contenido = <AvisoExpulsion expulsion={expulsion} queryKey={claveDelViaje(sesion?.id, id)} />
  else if (enEmergencias && (isPending || error)) {
    contenido = (
      <Suspense fallback={<p role="status">Cargando…</p>}>
        <PantallaEmergencias viajeId={id} destino={null} />
      </Suspense>
    )
  } else if (isPending) contenido = <Cargando />
  else if (error) contenido = <NoCargo error={error} onReintentar={() => refetch()} />
  else {
    // La etapa sale de las fechas. El selector para mirar otra etapa existe solo en desarrollo.
    const etapa = import.meta.env.DEV && etapaElegida?.viajeId === viaje.id ? etapaElegida.etapa : etapaDelViaje(viaje)
    const contexto: ContextoViaje = { viaje, etapa }
    if (etapa === 'viaje') compartirUbicacion = <CompartirUbicacion key={viaje.id} viajeId={viaje.id} />
    contenido = (
      <>
        <EncabezadoViaje viaje={viaje} etapa={etapa} onCambiarEtapa={(nueva) => setEtapaElegida({ viajeId: viaje.id, etapa: nueva })} />
        <div className="pt-8 lg:pt-12">
          <Outlet context={contexto} />
        </div>
        {/* En mobile, este atajo va en el encabezado, debajo de "Editar viaje". */}
        {etapa === 'viaje' && (
          <ButtonLink
            to={`/viajes/${viaje.id}/cuentas#nuevo-gasto`}
            icon={Plus}
            className="fixed right-4 bottom-27 z-20 max-md:hidden lg:right-10"
          >
            Agregar gasto
          </ButtonLink>
        )}
      </>
    )
  }

  return (
    <div className="relative isolate min-h-dvh">
      <CaminosDeFondo />
      {!enEmergencias && <BarraSuperior antesDelPerfil={compartirUbicacion} />}
      <main className="mx-auto max-w-contenido px-4 pt-4 pb-29 md:px-6 lg:px-10 lg:pt-8">{contenido}</main>
      <BottomNav items={items} sosTo={`/viajes/${id}/emergencias`} />
    </div>
  )
}
