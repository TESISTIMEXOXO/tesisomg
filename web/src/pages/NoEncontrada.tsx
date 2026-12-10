import { CaminosDeFondo } from '../components/marca/CaminosDeFondo'
import { Logo } from '../components/marca/Logo'
import { PinzNote } from '../components/marca/PinzNote'
import { useSesion } from '../hooks/auth'

export function NoEncontrada() {
  const { data: sesion } = useSesion()
  return (
    <div className="relative isolate">
      <CaminosDeFondo />
      <main className="mx-auto flex min-h-dvh max-w-120 flex-col items-center justify-center gap-4 px-4">
        <Logo size={30} />
        <PinzNote
          tipo="error"
          title="Esta página se perdió"
          action={sesion ? 'Volver a Mis viajes' : 'Volver al inicio'}
          actionTo={sesion ? '/viajes' : '/'}
        >
          El link no existe o se movió.
        </PinzNote>
      </main>
    </div>
  )
}
