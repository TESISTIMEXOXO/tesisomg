import { z } from 'zod'
import { bajarArchivo, pedir } from '../lib/api'
import { EnlaceCalendarioSchema, HoySchema, ItemItinerarioSchema, type NuevoItemItinerario } from '../types/itinerario'

export async function listar(viajeId: string) {
  return pedir(`/viajes/${encodeURIComponent(viajeId)}/itinerario`, { schema: z.array(ItemItinerarioSchema) })
}

/** Qué pasa hoy en el viaje: el itinerario del día, el mapa y dónde está el grupo. */
export async function hoy(viajeId: string) {
  return pedir(`/viajes/${encodeURIComponent(viajeId)}/itinerario/hoy`, { schema: HoySchema })
}

export function agregar(viajeId: string, datos: NuevoItemItinerario) {
  return pedir(`/viajes/${encodeURIComponent(viajeId)}/itinerario`, {
    method: 'POST',
    body: datos,
    schema: ItemItinerarioSchema,
  })
}

export function editar(viajeId: string, actividadId: string, datos: NuevoItemItinerario) {
  return pedir(`/viajes/${encodeURIComponent(viajeId)}/itinerario/${encodeURIComponent(actividadId)}`, {
    method: 'PATCH',
    body: datos,
    schema: ItemItinerarioSchema,
  })
}

export function borrar(viajeId: string, actividadId: string) {
  return pedir(`/viajes/${encodeURIComponent(viajeId)}/itinerario/${encodeURIComponent(actividadId)}`, { method: 'DELETE' })
}

/** Devuelve el archivo .ics del itinerario para sumarlo al calendario. */
export function exportarCalendario(viajeId: string) {
  return bajarArchivo(`/viajes/${encodeURIComponent(viajeId)}/itinerario/calendario`)
}

/** El link de suscripción al calendario del viaje: el mismo cada vez que se pide. */
export async function enlaceCalendario(viajeId: string) {
  const { url } = await pedir(`/viajes/${encodeURIComponent(viajeId)}/itinerario/calendario/enlace`, {
    method: 'POST',
    schema: EnlaceCalendarioSchema,
  })
  return url
}
