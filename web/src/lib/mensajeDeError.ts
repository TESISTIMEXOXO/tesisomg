import { ZodError } from 'zod'
import { ErrorApi } from './api'

/** Lo que se le dice a la persona cuando algo no cargó. Nunca el mensaje técnico del error. */
export function mensajeDeError(error: unknown) {
  if (error instanceof ErrorApi) {
    if (error.status === 401) return 'Tu sesión venció. Volvé a iniciar sesión.'
    if (error.status === 403) return 'No tenés acceso a esto.'
    if (error.status === 404 || error.status === 410) return 'No existe o ya no sos parte.'
  }
  if (error instanceof ZodError) return 'Llegaron datos que no esperábamos. Probá de nuevo en un rato.'
  return 'Revisá la conexión y probá de nuevo.'
}

/** Reintentar no cambia nada: el recurso no está o no es para esta persona. */
export function esDefinitivo(error: unknown) {
  return error instanceof ErrorApi && [403, 404, 410].includes(error.status)
}
