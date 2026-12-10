import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { app } from "../app.js";
import { config } from "../config.js";
import { IntentoIngreso } from "../modelos/IntentoIngreso.js";
import { Usuario } from "../modelos/Usuario.js";
import { hashearContrasena } from "./contrasena.js";

const BASE_DE_PRUEBA = "pinz_test_ingreso";
const CONTRASENA = "Valija123";

let servidor: Server;
let url: string;

async function ingresar(email: string, contrasena: string) {
  const respuesta = await fetch(`${url}/auth/ingresar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, contrasena }),
  });
  return { status: respuesta.status, cuerpo: (await respuesta.json()) as { error?: string } };
}

before(async () => {
  const uri = new URL(config.mongoUri);
  uri.pathname = `/${BASE_DE_PRUEBA}`;
  await mongoose.connect(uri.toString());
  assert.equal(mongoose.connection.name, BASE_DE_PRUEBA);
  await mongoose.connection.dropDatabase();
  const contrasenaHash = await hashearContrasena(CONTRASENA);
  await Usuario.create([
    { email: "con-clave@prueba.pinz", nombre: "Con clave", contrasenaHash },
    { email: "solo-google@prueba.pinz", nombre: "Solo Google" },
    { email: "baneada@prueba.pinz", nombre: "Baneada", contrasenaHash, baneado: true },
    { email: "insistente@prueba.pinz", nombre: "Insistente", contrasenaHash },
  ]);
  servidor = app.listen(0);
  url = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise((listo) => servidor.close(listo));
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test("sin cuenta, sin contraseña o con la contraseña equivocada responde lo mismo", async () => {
  const respuestas = await Promise.all([
    ingresar("nadie@prueba.pinz", CONTRASENA),
    ingresar("solo-google@prueba.pinz", CONTRASENA),
    ingresar("con-clave@prueba.pinz", "Otra123"),
  ]);
  for (const respuesta of respuestas) assert.deepEqual(respuesta, { status: 401, cuerpo: { error: "credenciales-invalidas" } });
});

test("el baneo se dice solo con la contraseña correcta", async () => {
  assert.equal((await ingresar("baneada@prueba.pinz", "Otra123")).cuerpo.error, "credenciales-invalidas");
  assert.deepEqual(await ingresar("baneada@prueba.pinz", CONTRASENA), { status: 403, cuerpo: { error: "usuario-baneado" } });
});

test("a los cinco fallos el mail queda frenado aunque después acierte, y entrar bien borra los fallos", async () => {
  await IntentoIngreso.deleteMany({});
  assert.equal((await ingresar("con-clave@prueba.pinz", "Otra123")).status, 401);
  assert.equal((await ingresar("con-clave@prueba.pinz", CONTRASENA)).status, 200);
  assert.equal(await IntentoIngreso.countDocuments({ email: "con-clave@prueba.pinz" }), 0);

  for (let intento = 0; intento < 5; intento++) await ingresar("insistente@prueba.pinz", "Otra123");
  assert.deepEqual(await ingresar("insistente@prueba.pinz", CONTRASENA), { status: 429, cuerpo: { error: "demasiados-intentos" } });
});
