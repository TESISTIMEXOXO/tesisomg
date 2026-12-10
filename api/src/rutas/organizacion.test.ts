import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { SignJWT } from "jose";
import mongoose from "mongoose";
import { app } from "../app.js";
import { COOKIE_SESION } from "../auth/sesion.js";
import { config } from "../config.js";
import { Documento } from "../modelos/Documento.js";
import { Usuario } from "../modelos/Usuario.js";
import { Viaje } from "../modelos/Viaje.js";
import { avisoDeChoques } from "./itinerario.js";

const BASE_DE_PRUEBA = "pinz_test_organizacion";

type VotacionApi = { id: string; pregunta: string; estado: string; ganadoraId: string | null; opciones: { id: string; nombre: string }[] };

let servidor: Server;
let url: string;
const ids: Record<string, string> = {};
const objeto = (nombre: string) => new mongoose.Types.ObjectId(ids[nombre]);

async function api<T = unknown>(quien: string, metodo: string, ruta: string, cuerpo?: unknown) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(ids[quien]!)
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(config.sesionSecreto));
  const respuesta = await fetch(`${url}${ruta}`, {
    method: metodo,
    headers: { cookie: `${COOKIE_SESION}=${token}`, ...(cuerpo === undefined ? {} : { "Content-Type": "application/json" }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  const texto = await respuesta.text();
  return { status: respuesta.status, cuerpo: (texto ? JSON.parse(texto) : null) as T };
}

/** Ana organiza, Beto es miembro, Caro es lectora y Dani no es del viaje. */
async function viajeNuevo() {
  const viaje = await Viaje.create({
    nombre: "Salta",
    destino: "Salta",
    creadoPor: objeto("Ana"),
    codigoInvitacion: crypto.randomUUID(),
    miembros: [
      { usuarioId: objeto("Ana"), nombre: "Ana", rol: "organizador" },
      { usuarioId: objeto("Beto"), nombre: "Beto", rol: "miembro" },
      { usuarioId: objeto("Caro"), nombre: "Caro", rol: "lector" },
    ],
  });
  return viaje.id as string;
}

async function votacionConOpciones(viajeId: string, ...nombres: string[]) {
  const { cuerpo } = await api<VotacionApi>("Ana", "POST", `/viajes/${viajeId}/votaciones`, { pregunta: "¿Dónde dormimos?", categoria: "otros" });
  let votacion = cuerpo;
  for (const nombre of nombres) {
    votacion = (await api<VotacionApi>("Ana", "POST", `/viajes/${viajeId}/votaciones/${votacion.id}/opciones`, { nombre, detalle: null })).cuerpo;
  }
  return votacion;
}

before(async () => {
  const uri = new URL(config.mongoUri);
  uri.pathname = `/${BASE_DE_PRUEBA}`;
  await mongoose.connect(uri.toString());
  assert.equal(mongoose.connection.name, BASE_DE_PRUEBA);
  await mongoose.connection.dropDatabase();
  for (const nombre of ["Ana", "Beto", "Caro", "Dani"]) {
    ids[nombre] = (await Usuario.create({ email: `${nombre}@prueba.pinz`, nombre })).id;
  }
  servidor = app.listen(0);
  url = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise((listo) => servidor.close(listo));
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test("la categoría otros se puede usar al crear una votación", async () => {
  const viajeId = await viajeNuevo();
  const { status } = await api("Ana", "POST", `/viajes/${viajeId}/votaciones`, { pregunta: "¿Algo más?", categoria: "otros" });
  assert.equal(status, 201);
});

test("quien organiza edita una votación: renombra opciones y las que no manda se borran", async () => {
  const viajeId = await viajeNuevo();
  const votacion = await votacionConOpciones(viajeId, "Cabaña", "Hostel");
  const [cabana] = votacion.opciones;
  const { status, cuerpo } = await api<VotacionApi>("Ana", "PATCH", `/viajes/${viajeId}/votaciones/${votacion.id}`, {
    pregunta: "¿Dónde dormimos en Salta?",
    opciones: [{ id: cabana!.id, nombre: "Cabaña del cerro" }],
  });
  assert.equal(status, 200);
  assert.equal(cuerpo.pregunta, "¿Dónde dormimos en Salta?");
  assert.deepEqual(cuerpo.opciones.map((opcion) => opcion.nombre), ["Cabaña del cerro"]);
});

test("editar con una opción que no existe da 400; un miembro no puede editar ni borrar (403)", async () => {
  const viajeId = await viajeNuevo();
  const votacion = await votacionConOpciones(viajeId, "Cabaña");
  const ruta = `/viajes/${viajeId}/votaciones/${votacion.id}`;
  assert.equal((await api("Ana", "PATCH", ruta, { pregunta: "¿?", opciones: [{ id: "inventada", nombre: "X" }] })).status, 400);
  assert.equal((await api("Beto", "PATCH", ruta, { pregunta: "¿?", opciones: [] })).status, 403);
  assert.equal((await api("Beto", "DELETE", ruta)).status, 403);
});

test("borrar una votación la saca de la lista", async () => {
  const viajeId = await viajeNuevo();
  const votacion = await votacionConOpciones(viajeId, "Cabaña");
  assert.equal((await api("Ana", "DELETE", `/viajes/${viajeId}/votaciones/${votacion.id}`)).status, 204);
  const { cuerpo } = await api<VotacionApi[]>("Ana", "GET", `/viajes/${viajeId}/votaciones`);
  assert.equal(cuerpo.length, 0);
});

test("con empate, quien organiza cierra con una de las más votadas; con una menos votada da 409", async () => {
  const viajeId = await viajeNuevo();
  const votacion = await votacionConOpciones(viajeId, "Cabaña", "Hostel", "Camping");
  const [cabana, hostel, camping] = votacion.opciones;
  const ruta = `/viajes/${viajeId}/votaciones/${votacion.id}`;
  await api("Ana", "POST", `${ruta}/votar`, { opcionId: cabana!.id });
  await api("Beto", "POST", `${ruta}/votar`, { opcionId: hostel!.id });

  assert.deepEqual((await api("Ana", "POST", `${ruta}/cerrar`, { opcionId: camping!.id })).cuerpo, { error: "no-es-la-mas-votada" });
  assert.equal((await api("Beto", "POST", `${ruta}/cerrar`, { opcionId: hostel!.id })).status, 403);
  const { status, cuerpo } = await api<VotacionApi>("Ana", "POST", `${ruta}/cerrar`, { opcionId: hostel!.id });
  assert.equal(status, 200);
  assert.equal(cuerpo.estado, "cerrada");
  assert.equal(cuerpo.ganadoraId, hostel!.id);
});

test("si al editar se borra la ganadora, la votación se vuelve a abrir", async () => {
  const viajeId = await viajeNuevo();
  const votacion = await votacionConOpciones(viajeId, "Cabaña", "Hostel");
  const [cabana, hostel] = votacion.opciones;
  const ruta = `/viajes/${viajeId}/votaciones/${votacion.id}`;
  await api("Ana", "POST", `${ruta}/cerrar`, { opcionId: cabana!.id });
  const { cuerpo } = await api<VotacionApi>("Ana", "PATCH", ruta, { pregunta: votacion.pregunta, opciones: [{ id: hostel!.id, nombre: "Hostel" }] });
  assert.equal(cuerpo.estado, "abierta");
  assert.equal(cuerpo.ganadoraId, null);
});

test("una actividad se edita y se borra; un lector no puede (403)", async () => {
  const viajeId = await viajeNuevo();
  const actividad = { fecha: "2027-01-10", hora: "10:00", horaFin: null, titulo: "Cafayate", lugar: null, lat: null, lng: null };
  const { cuerpo: creada } = await api<{ id: string }>("Beto", "POST", `/viajes/${viajeId}/itinerario`, actividad);
  const ruta = `/viajes/${viajeId}/itinerario/${creada.id}`;

  assert.equal((await api("Caro", "PATCH", ruta, actividad)).status, 403);
  const editada = await api<{ titulo: string; hora: string }>("Beto", "PATCH", ruta, { ...actividad, titulo: "Quebrada de las Conchas", hora: "09:00" });
  assert.equal(editada.status, 200);
  assert.deepEqual({ titulo: editada.cuerpo.titulo, hora: editada.cuerpo.hora }, { titulo: "Quebrada de las Conchas", hora: "09:00" });

  assert.equal((await api("Caro", "DELETE", ruta)).status, 403);
  assert.equal((await api("Beto", "DELETE", ruta)).status, 204);
  assert.equal((await api("Beto", "DELETE", ruta)).status, 404);
});

test("los requisitos se crean, cada uno marca el suyo y se borran; un lector no crea (403)", async () => {
  const viajeId = await viajeNuevo();
  const ruta = `/viajes/${viajeId}/tareas/requisitos`;
  assert.equal((await api("Caro", "POST", ruta, { titulo: "Pasaporte" })).status, 403);
  assert.equal((await api("Beto", "POST", ruta, { titulo: "" })).status, 400);

  const { status, cuerpo: creado } = await api<{ id: string; detalle: string }>("Beto", "POST", ruta, { titulo: "Pasaporte" });
  assert.equal(status, 201);
  assert.equal(creado.detalle, "");
  await api("Ana", "PATCH", `${ruta}/${creado.id}`, { cumplido: true });
  const deAna = await api<{ cumplido: boolean }[]>("Ana", "GET", ruta);
  const deBeto = await api<{ cumplido: boolean }[]>("Beto", "GET", ruta);
  assert.equal(deAna.cuerpo[0]?.cumplido, true);
  assert.equal(deBeto.cuerpo[0]?.cumplido, false);

  assert.equal((await api("Beto", "DELETE", `${ruta}/${creado.id}`)).status, 204);
  assert.equal((await api<unknown[]>("Ana", "GET", ruta)).cuerpo.length, 0);
});

test("un documento del viaje lo borra quien lo subió o quien organiza; uno personal, solo su dueño", async () => {
  const viajeId = await viajeNuevo();
  const archivo = { nombre: "voucher.pdf", tipo: "voucher" as const, tamano: 3, contentType: "application/pdf", contenido: Buffer.from("pdf") };
  const deBeto = await Documento.create({ ...archivo, viajeId: new mongoose.Types.ObjectId(viajeId), propietarioId: objeto("Beto") });
  const otroDeBeto = await Documento.create({ ...archivo, viajeId: new mongoose.Types.ObjectId(viajeId), propietarioId: objeto("Beto") });
  const personalDeAna = await Documento.create({ ...archivo, viajeId: null, propietarioId: objeto("Ana") });

  const lista = await api<{ id: string; puedeBorrar: boolean }[]>("Caro", "GET", `/viajes/${viajeId}/documentos`);
  assert.ok(lista.cuerpo.every((documento) => !documento.puedeBorrar));

  assert.equal((await api("Caro", "DELETE", `/documentos/${deBeto.id}`)).status, 403);
  assert.equal((await api("Dani", "DELETE", `/documentos/${deBeto.id}`)).status, 404);
  assert.equal((await api("Beto", "DELETE", `/documentos/${deBeto.id}`)).status, 204);
  assert.equal((await api("Ana", "DELETE", `/documentos/${otroDeBeto.id}`)).status, 204);
  assert.equal((await api("Beto", "DELETE", `/documentos/${personalDeAna.id}`)).status, 404);
  assert.equal((await api("Ana", "DELETE", `/documentos/${personalDeAna.id}`)).status, 204);
});

test("el aviso de Hoy nombra las actividades que se pisan; sin hora de fin cuentan una hora", () => {
  assert.equal(avisoDeChoques([{ titulo: "Bodega", hora: "18:00", horaFin: null }, { titulo: "Cena", hora: "21:00", horaFin: null }]), null);
  assert.equal(avisoDeChoques([{ titulo: "Cena", hora: "21:00" }, { titulo: "Bodega", hora: "20:30" }]), "“Bodega” y “Cena” se pisan a las 21:00.");
  assert.equal(avisoDeChoques([{ titulo: "Café", hora: "10:00", horaFin: "10:30" }, { titulo: "Museo", hora: "10:30", horaFin: null }]), null);
  assert.equal(
    avisoDeChoques([{ titulo: "A", hora: "10:00", horaFin: "13:00" }, { titulo: "B", hora: "11:00" }, { titulo: "C", hora: "12:00" }]),
    "“A” y “B” se pisan a las 11:00. Hay 1 choque más hoy.",
  );
});

test("GET /itinerario/hoy devuelve el aviso cuando dos actividades de hoy se pisan", async () => {
  const viajeId = await viajeNuevo();
  const hoy = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());
  const base = { fecha: hoy, horaFin: null, lugar: null, lat: null, lng: null };
  await api("Ana", "POST", `/viajes/${viajeId}/itinerario`, { ...base, hora: "23:00", titulo: "Cena" });
  assert.equal((await api<{ aviso: string | null }>("Ana", "GET", `/viajes/${viajeId}/itinerario/hoy`)).cuerpo.aviso, null);
  await api("Ana", "POST", `/viajes/${viajeId}/itinerario`, { ...base, hora: "23:30", titulo: "Show" });
  assert.equal((await api<{ aviso: string | null }>("Ana", "GET", `/viajes/${viajeId}/itinerario/hoy`)).cuerpo.aviso, "“Cena” y “Show” se pisan a las 23:30.");
});
