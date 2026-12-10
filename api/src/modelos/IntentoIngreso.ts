import mongoose from "mongoose";

/** Cuánto pesa un intento fallido para el tope de /auth/ingresar. Mongo lo borra al vencer. */
export const VENTANA_INTENTOS_MS = 15 * 60 * 1000;

/**
 * Un intento de ingreso fallido. Se cuentan por mail y por IP para frenar a quien prueba
 * contraseñas; al entrar bien se borran los del mail.
 */
const intentoIngresoSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  ip: { type: String, default: null },
  venceEn: { type: Date, required: true, expires: 0 },
});
intentoIngresoSchema.index({ email: 1 });
intentoIngresoSchema.index({ ip: 1 });

export const IntentoIngreso = mongoose.model("IntentoIngreso", intentoIngresoSchema);
