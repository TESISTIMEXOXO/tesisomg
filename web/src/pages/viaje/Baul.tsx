import { Cargando, NoCargo } from '../../components/marca/Estados'
import { TituloPantalla } from '../../components/marca/TituloPantalla'
import { ArchivosSlot } from '../../components/slots/ArchivosSlot'
import { Tarjeta } from '../../components/ui/Tarjeta'
import { VistaArchivo } from '../../components/ui/VistaArchivo'
import { useBorrarDocumento, useDocumentos, useSubirDocumento, useVistaDocumento } from '../../hooks/baul'
import { useViajeActual } from '../../layouts/contextoViaje'

/** Baúl: lo que el grupo guarda para tener a mano. */
export function Baul() {
  const { viaje } = useViajeActual()
  const documentos = useDocumentos(viaje.id)
  const subir = useSubirDocumento(viaje.id)
  const borrar = useBorrarDocumento(viaje.id)
  const { abrir, vista } = useVistaDocumento()

  if (documentos.isPending) return <Cargando pinz="postal" />
  if (documentos.error) return <NoCargo error={documentos.error} onReintentar={() => documentos.refetch()} />

  const papeles = documentos.data.filter((documento) => !documento.personal)

  return (
    <>
      <TituloPantalla titulo={papeles.length ? 'Todo guardado' : 'Los papeles del viaje'} pinz="postal" />
      <Tarjeta titulo="Papeles">
        {papeles.length === 0 && (
          <p className="text-tinta-suave">
            Pasajes, vouchers, reservas y seguros: subilos una vez y los tiene todo el grupo, sin buscarlos en el chat.
          </p>
        )}
        <ArchivosSlot
          archivos={papeles}
          onSubir={(archivo) => subir.mutate(archivo)}
          onAbrir={abrir}
          onBorrar={(archivo) => borrar.mutate(archivo.id)}
          borrando={borrar.isPending}
        />
        {borrar.isError && <p role="alert" className="font-semibold text-negativo">No pudimos borrar el documento. Probá de nuevo.</p>}
      </Tarjeta>
      <VistaArchivo {...vista} />
    </>
  )
}
