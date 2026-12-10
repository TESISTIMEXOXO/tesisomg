import { Cargando, NoCargo } from '../../../components/marca/Estados'
import { TituloPantalla } from '../../../components/marca/TituloPantalla'
import { PinzNote } from '../../../components/marca/PinzNote'
import { SaldosSlot } from '../../../components/slots/SaldosSlot'
import { Tarjeta } from '../../../components/ui/Tarjeta'
import { useRegistrarPago, useSaldos } from '../../../hooks/gastos'
import { useViajeActual } from '../../../layouts/contextoViaje'
import { mensajeDeCuentas } from '../../../lib/erroresCuentas'
import { IrAAgregarGasto } from '../IrAAgregarGasto'
import { SimplificarCuentas } from '../SimplificarCuentas'

/** Post-viaje: ¿cómo quedamos con la plata y qué nos llevamos? */
export function ResumenPostViaje() {
  const { viaje } = useViajeActual()
  const { data, isPending, error, refetch } = useSaldos(viaje.id)
  const registrarPago = useRegistrarPago(viaje.id)

  if (isPending) return <Cargando pinz="postal" />
  if (error) return <NoCargo error={error} onReintentar={() => refetch()} />

  const todosAMano = data.saldos.every((s) => s.monto === 0)

  return (
    <>
      <TituloPantalla titulo="Así fue el viaje" pinz="postal" />
      <div className="flex max-w-180 flex-col gap-8">
      {todosAMano && (
        <PinzNote tipo="festejo" pinz="vuelto" title="Listo, quedaron todos a mano" action="Repetir viaje" actionTo={`/viajes/${viaje.id}/grupo`}>
          El viaje se cerró. ¿Lo repetimos?
        </PinzNote>
      )}
      <Tarjeta titulo="Cómo quedás con cada uno" fondo="bg-lavanda-tinte">
        <SaldosSlot
          saldos={data.saldos}
          moneda={data.moneda}
          onRegistrarPago={(personaId) => registrarPago.mutate(personaId)}
          pagando={registrarPago.isPending}
        />
        {registrarPago.error && (
          <p role="alert" className="font-semibold text-negativo">
            {mensajeDeCuentas(registrarPago.error)}
          </p>
        )}
        <IrAAgregarGasto viajeId={viaje.id} personas={viaje.personas} />
        {!todosAMano && <SimplificarCuentas viajeId={viaje.id} personas={viaje.personas} simplificadas={data.simplificadas} />}
      </Tarjeta>
      </div>
    </>
  )
}
