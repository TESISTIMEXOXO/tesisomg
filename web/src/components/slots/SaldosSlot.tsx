import { direccionDe, ordenarSaldos } from '../../lib/saldo'
import type { Saldo } from '../../types/saldo'
import { BalanceRow } from '../ui/BalanceRow'
import { Button } from '../ui/Button'
import { EsperaSlot } from './EsperaSlot'

export type SaldosSlotProps = {
  /** Los saldos ya calculados por el backend (cuentas simplificadas). null mientras no llegan. */
  saldos: Saldo[] | null
  moneda: string
  onRegistrarPago?: (personaId: string) => void
  /** Mientras se avisa un pago, "Pagar" queda apagado para no mandarlo dos veces. */
  pagando?: boolean
}

/**
 * Slot de saldos. El cálculo de quién le paga a quién (tipo Splitwise) lo hace el backend:
 * acá solo se muestra el resultado, ordenado como pide la marca.
 */
export function SaldosSlot({ saldos, moneda, onRegistrarPago, pagando = false }: SaldosSlotProps) {
  if (!saldos) {
    return (
      <EsperaSlot titulo="Acá van los saldos">
        Los calcula el backend con las cuentas simplificadas, en {moneda}.
      </EsperaSlot>
    )
  }

  if (saldos.length === 0) {
    return <p className="text-tinta-suave">Cuando se sume alguien más al viaje, acá ves cómo quedás con cada uno.</p>
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {ordenarSaldos(saldos).map((saldo) => (
        <li key={saldo.persona.id}>
          <BalanceRow
            name={saldo.persona.nombre}
            pinz={saldo.persona.pinz}
            amount={saldo.monto}
            action={
              saldo.pagoEnviado ? (
                <span className="text-meta text-tinta-suave">Esperando que {saldo.persona.nombre} confirme</span>
              ) : direccionDe(saldo.monto) === 'pendiente' && onRegistrarPago ? (
                <Button variant="secundario" size="sm" disabled={pagando} onClick={() => onRegistrarPago(saldo.persona.id)}>
                  Pagar
                </Button>
              ) : null
            }
          />
        </li>
      ))}
    </ul>
  )
}
