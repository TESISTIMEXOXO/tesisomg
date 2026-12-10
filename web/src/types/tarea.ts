import { z } from 'zod'

export const RequisitoSchema = z.object({
  id: z.string(),
  viajeId: z.string(),
  titulo: z.string(),
  detalle: z.string(),
  /** Si quien usa la app ya lo tiene resuelto. */
  cumplido: z.boolean(),
})

/** Las mismas reglas que la API. */
export const NuevoRequisitoSchema = z.object({
  titulo: z.string().trim().min(1, 'Escribí qué hace falta.').max(120, 'Que entre en 120 caracteres.'),
  detalle: z.string().trim().max(250, 'Que entre en 250 caracteres.'),
})

export type Requisito = z.infer<typeof RequisitoSchema>
export type NuevoRequisito = z.infer<typeof NuevoRequisitoSchema>
