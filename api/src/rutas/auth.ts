import { Router, type Response } from "express";
import { z } from "zod";
import { ContrasenaSchema, contrasenaCoincide, hashearContrasena } from "../auth/contrasena.js";
import { mandarCodigo, verificarCodigo, type ResultadoVerificacion } from "../auth/mail.js";
import { googleConfigurado, identidadDesdeCodigo } from "../auth/oauth.js";
import { abrirSesion, cerrarSesion, requiereSesion } from "../auth/sesion.js";
import { IntentoIngreso, VENTANA_INTENTOS_MS } from "../modelos/IntentoIngreso.js";
import { Usuario, usuarioPorEmail, usuarioPublico } from "../modelos/Usuario.js";

export const rutasAuth = Router();

const RegistroSchema = z.object({ email: z.email(), contrasena: ContrasenaSchema });
const VerificacionSchema = z.object({ email: z.email(), codigo: z.string().regex(/^\d{6}$/) });
const IngresoSchema = z.object({ email: z.email(), contrasena: z.string().min(1).max(128) });
const GoogleSchema = z.object({ code: z.string().min(1) });
const PedidoRecuperarSchema = z.object({ email: z.email() });
const RecuperarSchema = z.object({ email: z.email(), codigo: z.string().regex(/^\d{6}$/), contrasena: ContrasenaSchema });

/** Responde el rechazo de un código: vencido, sin intentos o incorrecto (con los intentos que quedan). */
function rechazarCodigo(res: Response, resultado: Extract<ResultadoVerificacion, { ok: false }>) {
  const { ok: _ok, motivo, ...resto } = resultado;
  res.status(400).json({ error: motivo, ...resto });
}

/* ---------- Crear cuenta con mail y contraseña ---------- */

/** Paso 1: guarda la contraseña elegida y manda un código al mail. Pedirlo de nuevo reemplaza el código anterior. */
rutasAuth.post("/registro", async (req, res) => {
  const pedido = RegistroSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ error: "datos-invalidos" });
    return;
  }
  const existente = await Usuario.exists({ email: pedido.data.email.toLowerCase(), contrasenaHash: { $ne: null } });
  if (existente) {
    res.status(409).json({ error: "ya-registrado" });
    return;
  }
  await mandarCodigo(pedido.data.email, "registro", await hashearContrasena(pedido.data.contrasena));
  res.status(204).end();
});

/** Paso 2: con el código correcto se crea la cuenta (o se le suma la contraseña a una que entró con Google). */
rutasAuth.post("/registro/verificar", async (req, res) => {
  const pedido = VerificacionSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ error: "codigo-invalido" });
    return;
  }
  const resultado = await verificarCodigo(pedido.data.email, "registro", pedido.data.codigo);
  if (!resultado.ok) {
    rechazarCodigo(res, resultado);
    return;
  }
  const usuario = await usuarioPorEmail(resultado.email);
  if (usuario.baneado) {
    res.status(403).json({ error: "usuario-baneado" });
    return;
  }
  usuario.contrasenaHash = resultado.contrasenaHash;
  await usuario.save();
  await abrirSesion(res, usuario.id);
  res.json(usuarioPublico(usuario));
});

/* ---------- Entrar con mail y contraseña ---------- */

const MAX_FALLOS_POR_EMAIL = 5;
const MAX_FALLOS_POR_IP = 20;

/*
 * Sin cuenta, sin contraseña o contraseña equivocada responden lo mismo y tardan lo mismo
 * (se compara igual contra un hash de relleno): así nadie averigua qué mails tienen cuenta.
 */
const hashDeRelleno = hashearContrasena("relleno-para-igualar-tiempos-A");

rutasAuth.post("/ingresar", async (req, res) => {
  const pedido = IngresoSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ error: "datos-invalidos" });
    return;
  }
  const email = pedido.data.email.toLowerCase();
  const ip = req.ip ?? null;

  const [delEmail, deLaIp] = await Promise.all([
    IntentoIngreso.countDocuments({ email }),
    ip ? IntentoIngreso.countDocuments({ ip }) : 0,
  ]);
  if (delEmail >= MAX_FALLOS_POR_EMAIL || deLaIp >= MAX_FALLOS_POR_IP) {
    res.status(429).json({ error: "demasiados-intentos" });
    return;
  }

  const usuario = await Usuario.findOne({ email });
  const coincide = await contrasenaCoincide(pedido.data.contrasena, usuario?.contrasenaHash ?? (await hashDeRelleno));
  if (!usuario?.contrasenaHash || !coincide) {
    await IntentoIngreso.create({ email, ip, venceEn: new Date(Date.now() + VENTANA_INTENTOS_MS) });
    res.status(401).json({ error: "credenciales-invalidas" });
    return;
  }
  // El baneo se dice recién con la contraseña correcta: antes revelaría que la cuenta existe.
  if (usuario.baneado) {
    res.status(403).json({ error: "usuario-baneado" });
    return;
  }
  await IntentoIngreso.deleteMany({ email });
  await abrirSesion(res, usuario.id);
  res.json(usuarioPublico(usuario));
});

/* ---------- Olvidé mi contraseña ---------- */

/** Paso 1: manda un código al mail de una cuenta que ya existe. */
rutasAuth.post("/recuperar", async (req, res) => {
  const pedido = PedidoRecuperarSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ error: "datos-invalidos" });
    return;
  }
  if (!(await Usuario.exists({ email: pedido.data.email.toLowerCase() }))) {
    res.status(404).json({ error: "sin-cuenta" });
    return;
  }
  await mandarCodigo(pedido.data.email, "recuperar");
  res.status(204).end();
});

/** Paso 2: código y contraseña nueva juntos. Con el código correcto se cambia la contraseña y se abre la sesión. */
rutasAuth.post("/recuperar/verificar", async (req, res) => {
  // La contraseña se valida antes que el código, así una contraseña inválida no gasta un intento.
  const pedido = RecuperarSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ error: "datos-invalidos" });
    return;
  }
  const resultado = await verificarCodigo(pedido.data.email, "recuperar", pedido.data.codigo);
  if (!resultado.ok) {
    rechazarCodigo(res, resultado);
    return;
  }
  const usuario = await Usuario.findOneAndUpdate(
    { email: resultado.email },
    { $set: { contrasenaHash: await hashearContrasena(pedido.data.contrasena) } },
    { new: true },
  );
  if (!usuario) {
    res.status(404).json({ error: "sin-cuenta" });
    return;
  }
  if (usuario.baneado) {
    res.status(403).json({ error: "usuario-baneado" });
    return;
  }
  // Con la contraseña nueva vuelve a tener todos sus intentos.
  await IntentoIngreso.deleteMany({ email: resultado.email });
  await abrirSesion(res, usuario.id);
  res.json(usuarioPublico(usuario));
});

/* ---------- Google ---------- */

rutasAuth.post("/google", async (req, res) => {
  if (!googleConfigurado()) {
    res.status(503).json({ error: "proveedor-no-disponible" });
    return;
  }
  const pedido = GoogleSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ error: "datos-invalidos" });
    return;
  }
  try {
    const identidad = await identidadDesdeCodigo(pedido.data.code);
    const existente = await Usuario.findOne({ email: identidad.email.toLowerCase() }).select("baneado").exec();
    if (existente?.baneado) {
      res.status(403).json({ error: "usuario-baneado" });
      return;
    }
    const usuario = await usuarioPorEmail(identidad.email, { nombre: "google", id: identidad.id }, identidad.nombre);
    await abrirSesion(res, usuario.id);
    res.json(usuarioPublico(usuario));
  } catch (error) {
    console.error("Falló el ingreso con Google", error);
    res.status(401).json({ error: "google-rechazado" });
  }
});

/* ---------- Sesión ---------- */

rutasAuth.get("/yo", requiereSesion, async (_req, res) => {
  const usuario = await Usuario.findById(res.locals.usuarioId);
  if (!usuario) {
    cerrarSesion(res);
    res.status(401).json({ error: "sin-sesion" });
    return;
  }
  res.json(usuarioPublico(usuario));
});

rutasAuth.post("/salir", (_req, res) => {
  cerrarSesion(res);
  res.status(204).end();
});
