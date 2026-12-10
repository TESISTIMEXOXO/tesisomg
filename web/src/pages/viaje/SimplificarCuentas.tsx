import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { useSimplificarCuentas } from '../../hooks/gastos'
import { mensajeDeCuentas } from '../../lib/erroresCuentas'
import type { Persona } from '../../types/persona'
import { puedeEditar } from './nombres'

/**
 * Simplificar cambia para todo el grupo a quién le paga cada uno y no tiene vuelta atrás,
 * así que pide un segundo clic. Los lectores no lo ven y, ya simplificadas, tampoco.
 */
export function SimplificarCuentas({ viajeId, personas, simplificadas }: { viajeId: string; personas: Persona[]; simplificadas: boolean }) {
  const simplificar = useSimplificarCuentas(viajeId)
  const [confirma, setConfirma] = useState(false)

  if (simplificadas || !puedeEditar(personas)) return null

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        <Button
          variant="secundario"
          size="sm"
          disabled={simplificar.isPending}
          onClick={() => {
            if (confirma) simplificar.mutate()
            else setConfirma(true)
          }}
        >
          {confirma ? 'Sí, simplificar' : 'Simplificar cuentas'}
        </Button>
        {confirma && (
          <Button variant="fantasma" size="sm" disabled={simplificar.isPending} onClick={() => setConfirma(false)}>
            Cancelar
          </Button>
        )}
      </div>
      {confirma && (
        <p className="text-meta text-tinta-suave">
          Se arma el camino más corto para que todos queden a mano. Cambia para todo el grupo y no se puede deshacer.
        </p>
      )}
      {simplificar.error && (
        <p role="alert" className="font-semibold text-negativo">
          {mensajeDeCuentas(simplificar.error)}
        </p>
      )}
    </div>
  )
}
