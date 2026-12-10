# Pinz: relevamiento del repo para verificar la documentación técnica (v1.2) y el informe de avance 2

- Fecha del relevamiento: 2026-11-06.
- Rama: `nachito-branch`, HEAD `831bbb0` ("correccion merge"), árbol limpio.
- Método: lectura del código y de los lockfiles. No se modificó código. Los tests se corrieron dentro del contenedor `api` (ver sección 8).
- Donde dice "no encontrado", no hay nada en el repo que lo confirme.

---

## 1. Versiones

Las versiones resueltas salen de `package-lock.json`. Entre paréntesis va el rango declarado en `package.json`.

### Web (`web/package.json`)

| Pieza | Paquete | Versión (lockfile) | Declarada |
| --- | --- | --- | --- |
| React | `react` / `react-dom` | 19.3.1 / 19.3.1 | ^19.3.1 |
| TypeScript (web) | `typescript` | 6.0.3 | ~6.0.3 |
| Vite | `vite` | 8.3.5 | ^8.3.4 |
| Plugin React de Vite | `@vitejs/plugin-react` | 6.1.2 | ^6.1.2 |
| Tailwind | `tailwindcss` / `@tailwindcss/vite` | 4.3.3 / 4.3.3 | ^4.3.3 |
| React Router | `react-router-dom` (y `react-router`) | 7.18.4 | ^7.18.4 |
| TanStack Query | `@tanstack/react-query` | 5.104.5 | ^5.104.5 |
| Zod (web) | `zod` | 4.6.7 | ^4.6.7 |
| Leaflet | `leaflet` | 1.9.4 | ^1.9.4 |
| React Leaflet | `react-leaflet` | 5.0.0 | ^5.0.0 |
| QR | `qrcode.react` | 4.2.0 | ^4.2.0 |
| Íconos | `lucide-react` | 1.61.0 | ^1.61.0 |
| ESLint | `eslint` | 10.13.0 | ^10.13.0 |
| ESLint JS | `@eslint/js` | 10.0.1 | ^10.0.1 |
| typescript-eslint | `typescript-eslint` | 8.72.0 | ^8.71.2 |
| Hooks de React (lint) | `eslint-plugin-react-hooks` | 7.1.1 | ^7.1.1 |
| React Refresh (lint) | `eslint-plugin-react-refresh` | 0.5.7 | ^0.5.7 |
| Globals | `globals` | 17.13.0 | ^17.13.0 |
| Tipos | `@types/react` 19.3.0, `@types/react-dom` 19.3.0, `@types/leaflet` 1.9.22, `@types/node` 24.19.2 | | |

### API (`api/package.json`)

| Pieza | Paquete | Versión (lockfile) | Declarada |
| --- | --- | --- | --- |
| Express | `express` | 5.3.0 | ^5.3.0 |
| Mongoose | `mongoose` | 9.11.3 | ^9.11.3 |
| Driver MongoDB (transitivo) | `mongodb` | 7.7.0 | (de mongoose) |
| jose | `jose` | 6.2.13 | ^6.2.13 |
| Multer | `multer` | 2.5.0 | ^2.5.0 |
| Nodemailer | `nodemailer` | 10.2.1 | ^10.2.1 |
| Zod (api) | `zod` | 4.6.7 | ^4.6.7 |
| SDK de Anthropic | `@anthropic-ai/sdk` | 1.3.0 | ^1.3.0 |
| cookie-parser | `cookie-parser` | 1.4.7 | ^1.4.7 |
| CORS | `cors` | 2.8.6 | ^2.8.6 |
| TypeScript (api) | `typescript` | 7.0.2 | ^7.0.2 |
| Ejecutor TS | `tsx` | 4.23.15 | ^4.23.15 |
| Tipos | `@types/node` 26.6.5, `@types/express` 5.0.6, `@types/multer` 2.3.0, `@types/nodemailer` 8.0.2, `@types/cookie-parser` 1.4.10, `@types/cors` 2.8.19 | | |

### Runtime e infraestructura

| Pieza | Valor | Fuente |
| --- | --- | --- |
| Node | `node:22-alpine` (solo la mayor, 22) | `api/Dockerfile` y `web/Dockerfile` |
| `engines` en package.json | no encontrado (ninguno de los dos lo declara) | |
| MongoDB | imagen `mongo:7` (solo la mayor, 7) | `docker-compose.yml` |

Observaciones:
- La API no tiene ESLint ni script de lint. ESLint, typescript-eslint y los plugins son solo de `web/`.
- La API no tiene script de build: corre con `tsx` (`npm run dev` = `tsx watch src/index.ts`).
- TypeScript tiene mayor distinta en cada proyecto: 6.0.3 en web y 7.0.2 en api.

---

## 2. Variables de entorno

### Las que lee el código

| Variable | Lado | Dónde se lee | Para qué se usa |
| --- | --- | --- | --- |
| `NODE_ENV` | servidor | `api/src/config.ts` | `production` activa el modo producción: exige `MONGODB_URI` y `SESION_SECRETO` y pone la cookie como `secure` |
| `PORT` | servidor | `api/src/config.ts` | Puerto de la API (por defecto 4000) |
| `MONGODB_URI` | servidor | `api/src/config.ts` | URI de Mongo (Atlas compartido). Si está vacía, en desarrollo arma la URI del Mongo local `db:27017` |
| `MONGO_USER` | servidor | `api/src/config.ts` | Usuario del Mongo local (por defecto `px`), solo si `MONGODB_URI` está vacía |
| `MONGO_PASSWORD` | servidor | `api/src/config.ts` | Contraseña del Mongo local (por defecto `cambiame`) |
| `MONGO_DB` | servidor | `api/src/config.ts` | Base del Mongo local (por defecto `px`) |
| `WEB_URL` | servidor | `api/src/config.ts`, `api/src/rutas/viajes.ts:292` | Origen permitido por CORS, link de invitación (`/unirse/CODIGO`) y link a la agenda dentro del `.ics` |
| `CORS_ORIGIN` | servidor | `api/src/config.ts` | Alternativa a `WEB_URL` para CORS. No figura en `.env.example` ni en docker-compose |
| `API_URL_PUBLICA` | servidor | `api/src/config.ts` | Base pública de la API para armar el link de suscripción al calendario (`/calendario/<token>.ics`). Vacía: usa el host del pedido |
| `SESION_SECRETO` | servidor | `api/src/config.ts` | Clave HS256 con la que se firma el JWT de sesión. Obligatoria en producción; en desarrollo usa `desarrollo-no-usar-en-produccion` |
| `ANTHROPIC_API_KEY` | servidor | `api/src/config.ts` | Clave para leer comprobantes con Claude. Vacía: la ruta responde 503 `lectura-no-disponible` |
| `GOOGLE_CLIENT_ID` | servidor | `api/src/config.ts` | Canje del código OAuth y `audience` al verificar el `id_token` |
| `GOOGLE_CLIENT_SECRET` | servidor | `api/src/config.ts` | Canje del código OAuth en `oauth2.googleapis.com/token` |
| `SMTP_URL` | servidor | `api/src/config.ts` | Transporte de Nodemailer. Vacía: el código de ingreso se muestra en la consola |
| `MAIL_FROM` | servidor | `api/src/config.ts` | Remitente (por defecto `Pinz <hola@pinz.app>`) |
| `CONTACTO_EQUIPO` | servidor | `api/src/config.ts` | A dónde llega el aviso de cada consulta de "Escribinos". Vacía: a `MAIL_FROM` |
| `ANTHROPIC_BASE_URL` | servidor (solo tests) | `api/src/cuentas/comprobante.test.ts` | El test la apunta a un servidor local falso para no llamar a la API real |
| `VITE_API_URL` | web | `web/src/lib/api.ts` | URL base de la API (por defecto `http://localhost:4000`) |
| `VITE_GOOGLE_CLIENT_ID` | web | `web/src/lib/google.ts` | ID de cliente para abrir la ventana de Google en el navegador |
| `import.meta.env.DEV` | web (de Vite) | `web/src/layouts/EncabezadoViaje.tsx`, `web/src/layouts/ViajeLayout.tsx` | En desarrollo muestra un selector para forzar la etapa del viaje |

La dirección del superadmin (`pinz.tesis@gmail.com`) está fija en `api/src/config.ts`; no es una variable.

### `.env.example`

`MONGODB_URI`, `MONGO_USER`, `MONGO_PASSWORD`, `MONGO_DB`, `ANTHROPIC_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SMTP_URL`, `MAIL_FROM`, `CONTACTO_EQUIPO`, `API_URL_PUBLICA`, `SESION_SECRETO`.

### docker-compose

| Servicio | Variables |
| --- | --- |
| `db` | `MONGO_INITDB_ROOT_USERNAME` (de `MONGO_USER`), `MONGO_INITDB_ROOT_PASSWORD` (de `MONGO_PASSWORD`), `MONGO_INITDB_DATABASE` (de `MONGO_DB`) |
| `api` | `NODE_ENV=development`, `PORT=4000`, `MONGODB_URI`, `MONGO_USER`, `MONGO_PASSWORD`, `MONGO_DB`, `WEB_URL=http://localhost:5173`, `SESION_SECRETO`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ANTHROPIC_API_KEY`, `SMTP_URL`, `MAIL_FROM`, `CONTACTO_EQUIPO`, `API_URL_PUBLICA`, `CHOKIDAR_USEPOLLING=true` |
| `web` | `VITE_API_URL=http://localhost:4000`, `VITE_GOOGLE_CLIENT_ID` (toma el valor de `GOOGLE_CLIENT_ID`), `CHOKIDAR_USEPOLLING=true` |

`CHOKIDAR_USEPOLLING` no la lee el código: sirve para que el watcher detecte cambios dentro de Docker en Windows.

---

## 3. API

### Sesión

- **Cookie:** `pinz_sesion`, con `httpOnly: true`, `sameSite: "lax"`, `secure` solo en producción y `path: "/"` (`api/src/auth/sesion.ts`).
- **JWT:** se firma con `jose` (`SignJWT`) en **HS256**, con la clave `SESION_SECRETO`. El `sub` es el id del usuario y lleva `iat` y `exp`. Al verificarlo se exige `algorithms: ["HS256"]`.
- **Duración:** 30 días (`30 * 24 * 60 * 60` s, igual en `exp` y en `maxAge`). No hay renovación ni refresh token.
- **Middleware `requiereSesion`:** verifica el JWT, busca el usuario y corta con 401 `sin-sesion` si no existe, o con 401 `usuario-baneado` si está baneado (en ambos casos borra la cookie). Si pasa, deja el id en `res.locals.usuarioId`.
- **CORS:** `origin: WEB_URL` y `credentials: true`.
- **Contraseñas:** scrypt con sal aleatoria de 16 bytes y hash de 64 bytes, guardado como `sal:hash` (`api/src/auth/contrasena.ts`). Mínimo 6 caracteres y al menos una mayúscula.
- **Códigos por mail (registro y recuperación):** 6 dígitos, válidos 10 minutos, máximo 5 intentos. Se guarda el hash y Mongo los borra al vencer (`CodigoVerificacion`, índice TTL).
- **Superadmin:** `/admin/*` exige sesión y que el mail sea `pinz.tesis@gmail.com`.

### Endpoints

"Sesión" indica si la ruta pasa por `requiereSesion`. En las rutas de un viaje, además, hay que ser miembro (`viajeDelMiembro`; si no, 404). "No lector" significa rol `organizador` o `miembro`.

**Generales y auth**

| Método | Ruta | Sesión | Qué hace |
| --- | --- | --- | --- |
| GET | `/health` | No | Estado de la conexión a Mongo (200 o 503) |
| POST | `/auth/registro` | No | Guarda la contraseña elegida y manda un código de 6 dígitos al mail |
| POST | `/auth/registro/verificar` | No | Con el código correcto crea la cuenta (o le suma contraseña a una de Google) y abre la sesión |
| POST | `/auth/ingresar` | No | Ingreso con mail y contraseña. Abre la sesión |
| POST | `/auth/recuperar` | No | Manda un código para cambiar la contraseña |
| POST | `/auth/recuperar/verificar` | No | Código y contraseña nueva: cambia la contraseña y abre la sesión |
| POST | `/auth/google` | No | Canjea el `code` de Google, verifica el `id_token` y abre la sesión |
| GET | `/auth/yo` | Sí | Usuario de la sesión |
| POST | `/auth/salir` | No | Borra la cookie |
| POST | `/contacto` | No | Consulta de "Escribinos": la guarda y manda mail de confirmación y aviso al equipo. Tope: 3 por mail y 10 por IP por hora (429) |
| GET | `/calendario/:token.ics` | No (token en el link) | Feed `.ics` del itinerario para suscribirse desde Google o el iPhone |

**Perfil, lugares y documentos**

| Método | Ruta | Sesión | Qué hace |
| --- | --- | --- | --- |
| GET | `/perfil` | Sí | Perfil: nombre, pinz, moneda, tema, preferencias, aeropuertos e historial de viajes pasados |
| PUT | `/perfil` | Sí | Guarda el perfil y actualiza nombre y pinz en todos sus viajes |
| GET | `/lugares?q=` | Sí | Busca lugares (Nominatim; si falla, Photon) |
| GET | `/lugares/pais?lat=&lng=` | Sí | País de unas coordenadas (código ISO y nombre) |
| GET | `/documentos-personales` | Sí | Documentos personales de quien pregunta |
| POST | `/documentos-personales` | Sí | Sube un documento personal (multipart `archivo`) |
| GET | `/documentos/:id` | Sí | Devuelve el archivo (si es del viaje, hay que ser miembro; si es personal, dueño) |

**Viajes** (todo `/viajes` pasa por `requiereSesion`)

| Método | Ruta | Sesión | Qué hace |
| --- | --- | --- | --- |
| GET | `/viajes` | Sí | Mis viajes (sin los ocultos, salvo que estén en curso) |
| POST | `/viajes` | Sí | Crea un viaje con etapas. Quien lo crea queda como organizador; se copia su moneda y se cargan los teléfonos 911, 107 y 100 |
| GET | `/viajes/sacados` | Sí | Viajes de los que me sacaron y todavía no oculté |
| GET | `/viajes/invitacion/:codigo` | Sí | Vista previa de una invitación (403 si estoy baneado de ese viaje) |
| POST | `/viajes/unirse` | Sí | Unirse con el código de 6 caracteres |
| GET | `/viajes/:id` | Sí | Un viaje. Si me sacaron, responde 410 `te-sacaron` |
| POST | `/viajes/:id/ocultar` | Sí | Lo saca de mi lista (no se puede si está en curso: 409) |
| GET | `/viajes/:id/emergencias` | Sí | Contactos y alojamiento de emergencia guardados en el viaje |
| GET | `/viajes/:id/invitacion` | Sí | Código y link de invitación |
| GET | `/viajes/:id/movimientos` | Sí | Últimos 20 movimientos del grupo |
| POST | `/viajes/:id/invitar` | Sí, no lector | Manda la invitación por mail |
| PUT | `/viajes/:id/etapas` | Sí, no lector | Reemplaza destinos y fechas (etapas consecutivas) |
| PATCH | `/viajes/:id/miembros/:personaId` | Sí, organizador | Cambia el rol (`organizador`, `miembro`, `lector`). Siempre tiene que quedar un organizador |
| DELETE | `/viajes/:id/miembros/yo` | Sí | Salir del viaje. Con saldo distinto de 0, 409 `saldo-pendiente`. Si soy el único organizador, tengo que elegir sucesor. Si soy el último, se borra el viaje |
| DELETE | `/viajes/:id/miembros/:personaId` | Sí, organizador | Sacar a alguien (no con saldo pendiente). A la tercera vez queda baneado |
| POST | `/viajes/:id/repetir` | Sí | Crea un viaje nuevo con `mismas-personas` o `mismo-destino`, sin fechas |
| GET | `/viajes/:id/resumen` | Sí | Avance de la checklist (`hechas` / `total`). `pendientes` siempre vuelve `[]` |

**Votaciones** (`/viajes/:id/votaciones`)

| Método | Ruta | Sesión | Qué hace |
| --- | --- | --- | --- |
| GET | `/` | Sí | Votaciones con opciones, votantes, voto propio y quiénes faltan |
| POST | `/` | Sí, no lector | Crea una votación (`pregunta`, `categoria`) |
| POST | `/:votacionId/opciones` | Sí, no lector | Propone una opción (solo si está abierta) |
| POST | `/:votacionId/votar` | Sí, no lector | Vota o cambia el voto. Si la opción llega a mayoría (`floor(miembros / 2) + 1`), la cierra con esa ganadora |

**Itinerario** (`/viajes/:id/itinerario`)

| Método | Ruta | Sesión | Qué hace |
| --- | --- | --- | --- |
| GET | `/` | Sí | Actividades con estado `hecho`, `ahora` o `pendiente` (con hora de Buenos Aires) |
| POST | `/` | Sí, no lector | Agrega una actividad (fecha, hora, hora de fin opcional, lugar y coordenadas opcionales) |
| GET | `/hoy` | Sí | El día: número de día, actividades, puntos del mapa. `ubicaciones` vuelve `[]` y `aviso` vuelve `null` siempre |
| GET | `/calendario` | Sí | Descarga el `.ics` |
| POST | `/calendario/enlace` | Sí | Crea (una vez) el token personal y devuelve el link de suscripción |

**Gastos y cuentas** (`/viajes/:id/gastos`)

| Método | Ruta | Sesión | Qué hace |
| --- | --- | --- | --- |
| GET | `/` | Sí | Gastos, del más nuevo al más viejo |
| POST | `/` | Sí, no lector | Carga un gasto `iguales` o `consumo` (con propina en %) |
| PATCH | `/:gastoId` | Sí, quien lo cargó u organizador | Edita un gasto |
| DELETE | `/:gastoId` | Sí, quien lo cargó u organizador | Borra un gasto |
| POST | `/comprobante` | Sí, no lector | Lee un comprobante con Claude y devuelve una sugerencia. No guarda nada |
| GET | `/saldos` | Sí | Cómo está cada persona conmigo (directo o simplificado) y si hay un pago enviado |
| POST | `/simplificar` | Sí, no lector | Activa las cuentas simplificadas del viaje (no se puede desactivar por API) |
| GET | `/pagos` | Sí | Pagos del viaje |
| POST | `/pagos` | Sí | Registra que le pagué a alguien (por lo que le debo). Queda pendiente |
| POST | `/pagos/:pagoId/confirmar` | Sí, solo quien recibe | Confirma el pago |
| POST | `/pagos/:pagoId/rechazar` | Sí, solo quien recibe | Rechaza el pago |

**Listas, requisitos, documentos y ubicaciones del viaje**

| Método | Ruta | Sesión | Qué hace |
| --- | --- | --- | --- |
| GET | `/viajes/:id/listas` | Sí | Listas que integro (pasa a listas las tareas viejas la primera vez) |
| POST | `/viajes/:id/listas` | Sí, no lector | Crea una lista grupal o personal, con color e ítems |
| PATCH | `/viajes/:id/listas/:listaId` | Sí, no lector y participante | Edita nombre, color y personas. Volverla personal solo puede quien la creó |
| DELETE | `/viajes/:id/listas/:listaId` | Sí, quien la creó u organizador | Borra la lista |
| POST | `/viajes/:id/listas/:listaId/items` | Sí, no lector | Agrega un ítem |
| PATCH | `/viajes/:id/listas/:listaId/items/:itemId` | Sí, no lector | Tacha o destacha un ítem |
| DELETE | `/viajes/:id/listas/:listaId/items/:itemId` | Sí, no lector | Borra un ítem |
| GET | `/viajes/:id/tareas/requisitos` | Sí | Requisitos del viaje y si yo los cumplí |
| PATCH | `/viajes/:id/tareas/requisitos/:requisitoId` | Sí, no lector | Marca un requisito como cumplido o pendiente |
| GET | `/viajes/:id/documentos` | Sí | Documentos del viaje |
| POST | `/viajes/:id/documentos` | Sí, no lector | Sube un documento del viaje |
| GET | `/viajes/:id/ubicaciones` | Sí | Ubicaciones en vivo del grupo (solo con el viaje en curso) |
| PUT | `/viajes/:id/ubicaciones` | Sí | Comparte mi ubicación (vence a los 2 minutos; 409 fuera de fechas) |
| DELETE | `/viajes/:id/ubicaciones` | Sí | Deja de compartir |

**Panel de superadmin** (`/admin`, sesión + superadmin)

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/admin/resumen` | Totales de usuarios, viajes y consultas |
| GET | `/admin/consultas` | Consultas paginadas, con búsqueda y orden |
| PATCH | `/admin/consultas/:id` | Marca una consulta como atendida o no |
| POST | `/admin/consultas/:id/responder` | Responde por mail y guarda la respuesta |
| GET | `/admin/respuestas` | Respuestas enviadas |
| DELETE | `/admin/consultas/:id` | Borra una consulta |
| GET | `/admin/usuarios` | Usuarios paginados |
| PATCH | `/admin/usuarios/:id/baneo` | Banea o desbanea a un usuario |
| GET | `/admin/viajes` | Viajes paginados con su creador |

**Lo que llama el front y no existe en la API:** `web/src/services/votaciones.ts` llama a `PATCH /viajes/:id/votaciones/:votacionId` (editar) y `DELETE /viajes/:id/votaciones/:votacionId` (eliminar). En `api/src/rutas/votaciones.ts` no hay ninguna de las dos, así que responden 404.

**Endpoints que no existen:** editar o borrar una actividad del itinerario, crear requisitos, borrar documentos, cerrar una votación a mano y asignar responsable a un ítem de lista.

---

## 4. Modelos de Mongoose

Hay **6 modelos** (colecciones) en `api/src/modelos/`. Todo lo del viaje vive como subdocumentos dentro de `Viaje`. Las relaciones entre colecciones son referencias por `ObjectId`, sin `populate`.

### Respuesta a los nombres pedidos

| Nombre pedido | ¿Existe? | Cómo |
| --- | --- | --- |
| Usuario | Sí | Modelo `Usuario` |
| Viaje | Sí | Modelo `Viaje` |
| Miembro | Sí, como subdocumento | `miembroSchema` dentro de `Viaje.miembros` (no es modelo) |
| Votación | Sí, como subdocumento | `votacionSchema` dentro de `Viaje.votaciones` |
| Opción | Sí, como subdocumento | `opcionSchema` dentro de `Votacion.opciones` |
| Actividad | Sí, como subdocumento | `actividadSchema` dentro de `Viaje.itinerario` |
| Gasto | Sí, como subdocumento | `gastoSchema` dentro de `Viaje.gastos` |
| Pago | Sí, como subdocumento | `pagoSchema` dentro de `Viaje.pagos` |
| Documento | Sí | Modelo `Documento` (colección propia) |

Otros modelos: `CodigoVerificacion`, `Consulta`, `RespuestaConsulta` y `UbicacionCompartida`.
Otros subdocumentos de `Viaje`: `ubicacion`, `etapas`, `expulsados`, `partes` y `consumos` (de cada gasto), `tareas` (heredado), `listas` con `items`, `requisitos`, `movimientos` y `emergencias` (con `contactos` y `alojamiento`).

### Modelos

**Usuario** (`timestamps`)
| Campo | Tipo |
| --- | --- |
| `email` | String, requerido, único, minúsculas |
| `nombre` | String (vacío hasta completar la bienvenida) |
| `baneado` | Boolean |
| `pinz` | String enum de 10 ids o null |
| `moneda` | String enum `ARS`, `USD`, `UYU`, `CLP`, `BRL` (por defecto `ARS`) |
| `tema` | String enum `claro`, `oscuro`, `sistema` |
| `contrasenaHash` | String o null |
| `proveedores.google` | String o null (id de la cuenta de Google) |
| `preferencias` | `presupuestoPorNoche` Number, `ritmo` enum (`tranqui`, `intermedio`, `a full`), `comida` String, `alergias` String |
| `aeropuertos` | [String] |

**Viaje** (`timestamps`)
| Campo | Tipo / relación |
| --- | --- |
| `nombre`, `destino` | String, requeridos |
| `fechaIda`, `fechaVuelta` | String `AAAA-MM-DD` o null |
| `ubicacion` | Subdoc `{ nombre, lat, lng }` o null |
| `etapas` | [Subdoc] `{ id, destino, fechaIda, fechaVuelta, ubicacion }` |
| `creadoPor` | ObjectId → `Usuario` |
| `miembros` | [Subdoc **Miembro**] |
| `expulsados` | [Subdoc] `{ usuarioId → Usuario, por, en: Date, veces, avisar, oculto }` |
| `moneda` | enum de monedas |
| `cuentasSimplificadas` | Boolean |
| `codigoInvitacion` | String, único, indexado |
| `votaciones` | [Subdoc **Votación**] |
| `itinerario` | [Subdoc **Actividad**] |
| `gastos` | [Subdoc **Gasto**] |
| `pagos` | [Subdoc **Pago**] |
| `tareas` | [Subdoc] `{ id, titulo, lista: compartida o personal, responsableId → Usuario, creadaPor → Usuario, hecha }` (formato viejo: se migra a `listas` al pedirlas) |
| `listas` | [Subdoc] `{ id, nombre, color (8 colores), grupal, creadaPor → Usuario, participantes: [→ Usuario], items: [{ id, titulo, hecha, responsableId → Usuario }] }` |
| `requisitos` | [Subdoc] `{ id, titulo, detalle, cumplidoPor: [→ Usuario] }` |
| `movimientos` | [Subdoc] `{ id, texto, creadoEn: Date }` |
| `emergencias` | `{ contactos: [{ id, nombre, detalle, telefono }], alojamiento: { nombre, direccion, direccionLocal } }` |

Índice: `miembros.calendarioToken` (sparse).

**Subdocumentos principales del Viaje** (todos con `_id: false` y un `id` String propio, salvo Miembro)

| Subdoc | Campos |
| --- | --- |
| Miembro | `usuarioId` ObjectId → Usuario, `nombre`, `pinz`, `rol` (`organizador`, `miembro`, `lector`), `calendarioToken` (String opcional), `oculto` (Boolean) |
| Votación | `id`, `pregunta`, `categoria` (`destino`, `fechas`, `alojamiento`, `actividad`, `comida`), `estado` (`abierta`, `cerrada`), `cierre` (String o null), `opciones` [Opción], `ganadoraId` (String o null) |
| Opción | `id`, `nombre`, `detalle` (String o null), `votantes` [ObjectId → Usuario] |
| Actividad | `id`, `fecha`, `hora`, `horaFin`, `titulo`, `lugar`, `lat`, `lng`, `hecha` |
| Gasto | `id`, `descripcion`, `monto` (Number, pesos enteros), `pagoId` ObjectId → Usuario (quién pagó), `fecha`, `division` (`iguales`, `consumo`), `participantes` [→ Usuario], `partes` [{ personaId → Usuario, monto }], `consumos` [{ personaId, monto }], `propina` (pesos), `propinaPorcentaje`, `creadoPorId` → Usuario |
| Pago | `id` (UUID), `deudorId` → Usuario, `acreedorId` → Usuario, `monto`, `fecha`, `estado` (`pendiente`, `confirmado`, `rechazado`; por defecto `confirmado` para los datos viejos), `resueltoEn` Date |

**Documento** (`timestamps`)
| Campo | Tipo |
| --- | --- |
| `viajeId` | ObjectId → Viaje, o null si es personal |
| `propietarioId` | ObjectId → Usuario, requerido |
| `nombre` | String |
| `tipo` | enum `pasaje`, `voucher`, `seguro`, `identidad`, `otro` |
| `tamano` | Number |
| `contentType` | String |
| `contenido` | **Buffer** (el archivo se guarda dentro de Mongo) |
| `vence` | String o null |

**UbicacionCompartida** (`timestamps`): `viajeId` → Viaje, `usuarioId` → Usuario, `lat`, `lng`, `expiraEn` (TTL). Índice único `{ viajeId, usuarioId }`.

**CodigoVerificacion**: `email`, `proposito` (`registro`, `recuperar`), `codigoHash`, `contrasenaHash`, `intentos`, `venceEn` (TTL). Índice único `{ email, proposito }`.

**Consulta** (`timestamps`): `email`, `asunto`, `descripcion`, `atendida`, `ip`, `confirmacionEnviada`, `avisoEnviado`.

**RespuestaConsulta** (`timestamps`): `consultaId` → Consulta, `email`, `asunto`, `descripcion`, `texto`.

---

## 5. Servicios externos

| Servicio | Desde dónde | Archivo | Detalle |
| --- | --- | --- | --- |
| Google OAuth (ventana) | Navegador | `web/src/lib/google.ts` | Carga `https://accounts.google.com/gsi/client` y usa `initCodeClient` para obtener un `code` |
| Google OAuth (canje y verificación) | Servidor | `api/src/auth/oauth.ts` | `POST https://oauth2.googleapis.com/token` con `redirect_uri: "postmessage"`. Verifica el `id_token` con las claves de `https://www.googleapis.com/oauth2/v3/certs` (`jose`), emisor `accounts.google.com` y `email_verified` |
| Nominatim | Servidor | `api/src/rutas/lugares.ts` | `/search` (buscar lugares) y `/reverse` (país). Cola de 1 pedido cada 1,1 s, timeout de 8 s y User-Agent `PinzTravelPlanner/1.0` |
| Photon | Servidor | `api/src/rutas/lugares.ts` | `photon.komoot.io/api/` (solo capas city, state y country) y `/reverse`. Se usa 10 minutos cada vez que Nominatim falla. El país se cachea en memoria (hasta 5000 coordenadas redondeadas) |
| Claude API | Servidor | `api/src/cuentas/comprobante.ts` | SDK `@anthropic-ai/sdk` 1.3.0, modelo **`claude-opus-5-5`**, `max_tokens: 16000`, `effort: "low"` y salida estructurada con un esquema zod. **Para qué:** leer fotos o PDF de tickets y sugerir descripción, monto total, fecha y moneda al cargar un gasto. Timeout de 60 s y 1 reintento. No guarda el archivo |
| SMTP / mail | Servidor | `api/src/auth/mail.ts` | Nodemailer con `SMTP_URL` (el `.env.example` sugiere Gmail SMTP). Manda códigos de registro y recuperación, invitaciones a viajes, confirmación y aviso de consultas, y respuestas del superadmin. Encabezados PNG adjuntos por `cid` |
| Tiles del mapa | Navegador | `web/src/components/slots/MapaSlot.tsx` | `react-leaflet` con `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` y atribución de OpenStreetMap |
| Google Maps (link) | Navegador (enlace externo) | `web/src/components/ui/ItineraryItem.tsx`, `web/src/pages/viaje/Emergencias.tsx` | `google.com/maps/dir/?api=1&destination=lat,lng` y `google.com/maps/search/`. No es una API: abre Maps |
| Google Calendar (link) | Navegador (enlace externo) | `web/src/pages/viaje/Agenda.tsx` | `calendar.google.com/calendar/render` para suscribirse al feed |
| WhatsApp (link) | Navegador (enlace externo) | `web/src/pages/viaje/CompartirInvitacion.tsx` | `wa.me/?text=` con la invitación |

El link de Instagram del pie (`web/src/pages/landing/Pie.tsx`) y los sitios de Cancillería (`web/src/lib/paises.ts`) son solo enlaces.

---

## 6. Historias de usuario HU-01 a HU-25

Criterio: **Implementada** = hay pantalla conectada y endpoint que funcionan. **Parcial** = falta una parte de lo que nombra la historia. **No implementada** = no hay código. No se probó en el navegador: la clasificación sale de leer front y back.

| HU | Estado | Qué falta / notas | Frontend | Backend |
| --- | --- | --- | --- | --- |
| HU-01 Ingresar | Implementada | Google y mail con contraseña (registro con código por mail) | `pages/ingresar/Ingresar.tsx`, `components/slots/AuthSlot.tsx`, `lib/google.ts`, `services/auth.ts`, `layouts/ConSesion.tsx` | `rutas/auth.ts`, `auth/sesion.ts`, `auth/oauth.ts`, `auth/contrasena.ts`, `auth/mail.ts` |
| HU-02 Completar perfil | Implementada | Nombre, pinz y moneda en la bienvenida | `pages/bienvenida/Bienvenida.tsx`, `services/perfil.ts` | `rutas/perfil.ts` (`PUT /perfil`), `usuarioPublico().perfilCompleto` en `modelos/Usuario.ts` |
| HU-03 Recuperar acceso | Implementada | Código por mail y contraseña nueva | `pages/ingresar/Ingresar.tsx` (paso `recuperar`) | `rutas/auth.ts` (`/recuperar`, `/recuperar/verificar`), `modelos/CodigoVerificacion.ts` |
| HU-04 Crear viaje | Implementada | Con etapas, fechas y buscador de lugares | `pages/viajes/NuevoViaje.tsx`, `pages/viajes/FormularioViaje.tsx`, `components/ui/SelectorLugar.tsx` | `rutas/viajes.ts` (`POST /viajes`, `PUT /:id/etapas`), `rutas/lugares.ts` |
| HU-05 Invitar al grupo (link, código, QR, mail) | Implementada | Los cuatro canales existen; además, WhatsApp y compartir nativo | `pages/viaje/Grupo.tsx`, `pages/viaje/CompartirInvitacion.tsx`, `components/slots/QrSlot.tsx` (`qrcode.react`) | `rutas/viajes.ts` (`GET /:id/invitacion`, `POST /:id/invitar`), `auth/mail.ts` (`mandarInvitacion`) |
| HU-06 Unirse a un viaje | Implementada | Por link o por código. Bloquea a quien fue sacado 3 veces | `pages/unirse/Unirse.tsx`, `pages/unirse/FormularioCodigo.tsx`, `pages/unirse/VistaInvitacion.tsx`, `lib/invitacionPendiente.ts` | `rutas/viajes.ts` (`GET /invitacion/:codigo`, `POST /unirse`), `expulsiones.ts` |
| HU-07 Ver mis viajes | Implementada | Con ocultar y la lista de viajes de los que te sacaron | `pages/viajes/MisViajes.tsx`, `components/ui/TripCard.tsx` | `rutas/viajes.ts` (`GET /`, `GET /sacados`, `POST /:id/ocultar`) |
| HU-08 Gestionar roles | Implementada | Organizador, miembro y lector; sacar gente y elegir sucesor | `pages/viaje/Grupo.tsx`, `pages/viaje/SacarDelViaje.tsx` | `rutas/viajes.ts` (`PATCH /:id/miembros/:personaId`, `DELETE /:id/miembros/:personaId`), `viajePublico.ts` |
| HU-09 Proponer opciones y votar | Implementada (con un desfasaje) | Crear, proponer y votar funcionan. **Editar y eliminar votaciones** están en el front, pero la API no tiene esas rutas (404) | `pages/viaje/Listas.tsx`, `pages/viaje/TarjetaVotacion.tsx`, `pages/viaje/EditarVotacion.tsx`, `components/ui/PollOption.tsx`, `services/votaciones.ts` | `rutas/votaciones.ts` |
| HU-10 Cerrar votación (mayoría y desempate) | Parcial | Cierra sola al llegar a mayoría (`floor(n/2)+1`). **No hay desempate** ni cierre manual: con empate o sin mayoría queda abierta | `pages/viaje/TarjetaVotacion.tsx`, `pages/viaje/resumen/PorDecidir.tsx` | `rutas/votaciones.ts` (`POST /:votacionId/votar`) |
| HU-11 Armar itinerario (aviso de choque y cambio de huso) | Parcial | Se agregan actividades y la agenda muestra día, semana y mes en hora local del destino ("Horarios en hora local de…"). Las que se pisan se ven en columnas, pero **no hay aviso de choque** ni **aviso de cambio de huso**: `aviso` llega siempre `null`. **No se pueden editar ni borrar actividades** (no hay rutas) | `pages/viaje/Agenda.tsx`, `components/calendario/*`, `lib/zonasHorarias.ts`, `hooks/viajes.ts` (`useZonasHorarias`) | `rutas/itinerario.ts` (`GET /`, `POST /`), `calendario/zonas.ts`, `zonasHorarias.ts` |
| HU-12 Sincronizar con el calendario (.ics) | Implementada | Descarga del `.ics` y feed por persona con token, con zona horaria de cada destino | `pages/viaje/Agenda.tsx`, `services/itinerario.ts` | `rutas/itinerario.ts` (`/calendario`, `/calendario/enlace`, `/calendario/:token.ics`), `calendario/ics.ts`, `calendario/ics.test.ts` |
| HU-13 Checklist y tareas (borrar con deshacer) | Parcial | Listas grupales y personales con ítems para tachar y borrar. **No hay deshacer:** el ítem se borra en el acto (la lista pide confirmación). Los ítems tienen `responsableId`, pero no hay ruta para asignarlo | `pages/viaje/Checklists.tsx`, `services/listas.ts` | `rutas/listas.ts`, `listasDelViaje.ts`, `listas.test.ts` |
| HU-14 Requisitos y documentos del viaje | Parcial | Documentos: se suben, se listan y se ven (sin borrar). Requisitos: se listan y se marcan, pero **no hay forma de crearlos** (no hay POST), así que un viaje nuevo siempre muestra "Todavía no hay requisitos" | `pages/viaje/Baul.tsx`, `pages/viaje/Listas.tsx` (`Requisitos`), `components/slots/ArchivosSlot.tsx`, `components/ui/VistaArchivo.tsx` | `rutas/documentos.ts`, `rutas/tareas.ts`, `modelos/Documento.ts` |
| HU-15 Agregar gasto (partes iguales, por consumo, propina) | Implementada | Iguales, consumo y propina (0, 10 o 15 % en el front; 0 a 100 en la API). Con editar y borrar | `pages/viaje/FormularioGasto.tsx`, `pages/viaje/Cuentas.tsx`, `services/gastos.ts` | `rutas/gastos.ts`, `cuentas/calculo.ts`, `cuentas/calculo.test.ts`, `cuentas/rutas.test.ts` |
| HU-16 Ver el día (Hoy) | Implementada | Día X de N, actividades, mapa y ubicaciones del grupo. El `aviso` del día no se calcula (siempre `null`) | `pages/viaje/resumen/Hoy.tsx`, `components/slots/MapaSlot.tsx`, `lib/paradas.ts` | `rutas/itinerario.ts` (`GET /hoy`), `rutas/ubicaciones.ts` |
| HU-17 Emergencias | Implementada | Datos de 90 países (teléfonos, embajada, precauciones) según la ubicación del dispositivo o el país elegido, guardia de Cancillería y alojamiento | `pages/viaje/Emergencias.tsx`, `lib/paises.ts`, `hooks/ubicacion.ts` | `rutas/viajes.ts` (`GET /:id/emergencias`), `rutas/lugares.ts` (`/pais`) |
| HU-18 Quedar a mano (saldos simplificados, alias/CBU, confirmar pago) | Parcial | Saldos directos y simplificados y pagos con confirmación o rechazo: sí. **Alias/CBU: no encontrado** (`docs/cuentas.md` lo deja "para más adelante") | `pages/viaje/Cuentas.tsx`, `components/slots/SaldosSlot.tsx`, `pages/viaje/resumen/ResumenPostViaje.tsx` | `rutas/gastos.ts` (`/saldos`, `/simplificar`, `/pagos*`), `cuentas/calculo.ts` |
| HU-19 Salir del grupo con pendientes | Implementada | Con saldo pendiente no deja salir (409 `saldo-pendiente`) y el front lo explica. Si sos el único organizador, elegís sucesor | `pages/viaje/SalirDelViaje.tsx`, `lib/erroresCuentas.ts` | `rutas/viajes.ts` (`DELETE /:id/miembros/yo`), test en `cuentas/rutas.test.ts` |
| HU-20 Repetir viaje | Implementada | Mismas personas o mismo destino, sin fechas | `pages/viaje/Grupo.tsx` (`useRepetirViaje`) | `rutas/viajes.ts` (`POST /:id/repetir`) |
| HU-21 Perfil Vos | Implementada | Pinz, tema, preferencias, aeropuertos, documentos personales y cerrar sesión | `pages/vos/Vos.tsx`, `pages/vos/TuPinz.tsx`, `pages/vos/datosDelPerfil.ts` | `rutas/perfil.ts`, `rutas/documentos.ts` (personales) |
| HU-22 Leer comprobante | Implementada | Necesita `ANTHROPIC_API_KEY`; sin ella responde 503 y el front avisa | `components/slots/ComprobanteSlot.tsx`, `pages/viaje/FormularioGasto.tsx`, `lib/achicarImagen.ts` | `rutas/gastos.ts` (`POST /comprobante`), `cuentas/comprobante.ts`, `cuentas/comprobante.test.ts` |
| HU-23 Ver cómo llegar | Implementada | Botón "Cómo llegar" que abre Google Maps con el destino (en actividades con coordenadas y en el alojamiento de Emergencias). No hay ruteo dentro de la app | `components/ui/ItineraryItem.tsx`, `pages/viaje/Emergencias.tsx` | no aplica (enlace externo) |
| HU-24 Ubicación en vivo | Implementada | `watchPosition` y envío a la API. Solo durante las fechas del viaje; cada posición vence a los 2 minutos y la lista se refresca cada 30 s | `components/slots/CompartirUbicacion.tsx`, `layouts/ViajeLayout.tsx`, `hooks/ubicacion.ts`, `hooks/ubicaciones.ts`, `components/slots/CapaPersonas.tsx` | `rutas/ubicaciones.ts`, `modelos/UbicacionCompartida.ts` |
| HU-25 Historial de lugares | Implementada | Lista de viajes terminados (destino y fecha) en el perfil. Sin mapa | `pages/vos/Vos.tsx` | `rutas/perfil.ts` (`historial`) |

Resumen: 20 implementadas y 5 parciales (HU-10, HU-11, HU-13, HU-14 y HU-18). Ninguna queda sin implementar. Dos de las implementadas tienen salvedades: en HU-09, editar y eliminar votaciones no funcionan; en HU-16, el aviso del día no se calcula.

Observaciones:
- Los "slots" de `CLAUDE.md` hoy ya están conectados: `MapaSlot` usa `react-leaflet`, `QrSlot` usa `qrcode.react` y `SaldosSlot` muestra los saldos que calcula la API.
- `web/src/mocks/` no existe: todos los servicios llaman a la API con `pedir()` (`web/src/lib/api.ts`).

---

## 7. Funciones retiradas del alcance

| Función | ¿Hay código? | Qué hay exactamente |
| --- | --- | --- |
| Cierre de votación por fecha | No hay lógica | Queda el campo `cierre` (String, siempre `null` al crear) en `Viaje.votaciones` (`api/src/modelos/Viaje.ts`), en `VotacionSchema` del front (`web/src/types/votacion.ts`) y una etiqueta que lo mostraría si tuviera valor (`TarjetaVotacion.tsx`, `PorDecidir.tsx`). Ninguna ruta lo escribe ni cierra por fecha |
| Documentos disponibles sin conexión | No | No hay service worker, manifest, `caches` ni `navigator.onLine`. Solo un comentario en `web/src/components/slots/ArchivosSlot.tsx` que dice que "dejarlo disponible sin conexión lo resuelve el backend" |
| Ruta ordenada por cercanía | No | No hay cálculo de distancias para ordenar paradas. `web/src/lib/paradas.ts` numera las actividades del mapa por **horario** (la más próxima en el tiempo), no por cercanía |

---

## 8. Calidad

### `strict` en cada tsconfig

| Archivo | `strict` | Otras opciones de chequeo |
| --- | --- | --- |
| `api/tsconfig.json` | **Sí** (`"strict": true`) | `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `isolatedModules` |
| `web/tsconfig.json` | no aplica (solo referencia a los otros dos) | |
| `web/tsconfig.app.json` | **No** (no está declarado) | `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `noFallthroughCasesInSwitch` |
| `web/tsconfig.node.json` | **No** (no está declarado) | Las mismas cuatro de arriba |

### `any` explícitos

**0** en `api/src` y `web/src` (búsqueda de `: any`, `as any`, `<any>` y `any[]`). Tampoco hay `eslint-disable`, `@ts-ignore` ni `@ts-expect-error`.

### ESLint (`web/eslint.config.js`, flat config)

- Ignora `dist`.
- Aplica a `**/*.{ts,tsx}`: `@eslint/js` recommended, `typescript-eslint` recommended, `react-hooks` recommended (flat) y `react-refresh` (config `vite`).
- `ecmaVersion: 2023` y globals de navegador.
- Regla extra: `@typescript-eslint/no-explicit-any: "error"`.
- `docker compose exec web npm run lint` termina **sin errores ni advertencias**.
- La API no tiene configuración de ESLint.

### Tests

- **Framework:** el runner nativo de Node (`node:test` + `node:assert/strict`), ejecutado con `tsx --test "src/**/*.test.ts"` (`npm test` en `api/`).
- **Archivos y qué cubren:**

| Archivo | Tests | Qué cubre | ¿Necesita Mongo? |
| --- | --- | --- | --- |
| `api/src/cuentas/calculo.test.ts` | 12 | División en iguales y por consumo con propina, redondeos, netos, transferencias directas y simplificadas, pagos confirmados, pendientes y rechazados | No |
| `api/src/cuentas/comprobante.test.ts` | 3 | Armado del pedido a Claude (imagen y PDF) y negativa del modelo como ilegible, contra un servidor falso local | No |
| `api/src/calendario/ics.test.ts` | 7 | Formato `.ics` (CRLF, plegado a 75 octetos, DTEND, UID, escape) y zonas horarias con horario de verano | No |
| `api/src/cuentas/rutas.test.ts` | 41 | Rutas de saldos, pagos, gastos, permisos por rol, migración, simplificar, moneda, salir con saldo, sucesor, sacar gente, tres strikes, ocultar viajes y lectura de comprobantes | Sí (base `pinz_test`, la borra al empezar y al terminar) |
| `api/src/listas.test.ts` | 10 | Listas grupales y personales, participantes, ítems, permisos y migración de tareas viejas | Sí (base `pinz_test_listas`) |

- **Corrida:** el `.env` local tiene `MONGODB_URI` apuntando a la base compartida. Para no crear ni borrar bases en ese cluster, los tests se corrieron con la URI vacía, o sea contra el Mongo local del contenedor `db`:

```
docker compose exec -T -e MONGODB_URI= api npm test
```

Resumen de la salida:

```
1..73
# tests 73
# suites 0
# pass 22
# fail 51
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6610.844021
```

- **Resultado:** pasan los 22 tests que no usan base (`calculo`, `comprobante` e `ics`). Los 51 que fallan son todos de `rutas.test.ts` y `listas.test.ts` (sus tests y los hooks `before`/`after`), con `MongoServerError: Authentication failed.` (código 18) al conectarse al Mongo local. Las credenciales del `.env` no coinciden con las que tiene el volumen `pinz-mongo-data`. Es un problema del entorno local, no de los tests. **No se pudo confirmar si esos 51 pasan:** hay que correrlos con un Mongo al que se pueda entrar (arreglando las credenciales locales o aceptando que creen y borren `pinz_test` y `pinz_test_listas` en la base compartida).
- **Tests en el frontend:** no hay. No hay archivos `*.test.*` ni `*.spec.*` en `web/` ni framework de tests en `web/package.json`.

---

## 9. Estructura e infraestructura

### `api/src` (2 niveles)

```
api/src
├── app.ts, index.ts, config.ts
├── expulsiones.ts, listasDelViaje.ts, viajePublico.ts, zonasHorarias.ts, listas.test.ts
├── auth/          contrasena.ts, mail.ts, oauth.ts, sesion.ts
├── calendario/    ics.ts, ics.test.ts, zonas.ts
├── correo/        encabezado-consulta.png, encabezado-invitacion.png
│   └── encabezados/   encabezado-{cielo,lavanda,mar,rosa,sol}.png
├── cuentas/       calculo.ts, comprobante.ts, delViaje.ts, migracion.ts, migrar.ts (+ 3 tests)
├── modelos/       CodigoVerificacion, Consulta, Documento, RespuestaConsulta, UbicacionCompartida, Usuario, Viaje
└── rutas/         admin, auth, contacto, documentos, gastos, itinerario, listas, lugares, perfil, tareas, ubicaciones, viajes, votaciones
```

### `web/src` (2 niveles)

```
web/src
├── main.tsx, router.tsx
├── components/
│   ├── calendario/   Calendario, VistaHoras, VistaMes, ListaSemana, BarraCalendario, Cinta, Menu, tipos, utilidades
│   ├── landing/      Camino, useCaminantesEnPantalla
│   ├── marca/        Logo, Pin, PinzNote, ElegirPinz, Estados, TituloPantalla, BarraMarca, CaminosDeFondo, CaminosDeLaVentana, IconoInstagram
│   ├── slots/        MapaSlot, QrSlot, SaldosSlot, ComprobanteSlot, ArchivosSlot, AuthSlot, CompartirUbicacion, CapaActividades, CapaPersonas, PopupMapa, EsperaSlot
│   └── ui/           Button, Chip, TextField, TripCard, PollOption, ItineraryItem, BalanceRow, BottomNav, StageSwitch, Ventana, … (20 componentes)
├── hooks/            admin, ahora, auth, baul, contacto, escalaMarcadores, gastos, grupo, itinerario, listas, perfil, tema, ubicacion, ubicaciones, viajes, votaciones
├── layouts/          RaizLayout, PublicLayout, AppLayout, ViajeLayout, AdminLayout, ConSesion, BarraSuperior, EncabezadoViaje, MenuAgregar, AvisoExpulsion, contextoViaje
├── lib/              api, google, paises, zonasHorarias, fechas, moneda, saldo, etapa, camino, … (21 archivos)
├── pages/
│   ├── admin/        Admin
│   ├── bienvenida/   Bienvenida
│   ├── ingresar/     Ingresar
│   ├── landing/      Landing y sus secciones (Hero, ElProblema, TresEtapas, Funciones, ElegiTuPinz, ParaQuienes, Preguntas, Cierre, Pie, …)
│   ├── test/         TestPinz
│   ├── unirse/       Unirse, FormularioCodigo, VistaInvitacion
│   ├── viaje/        Agenda, Listas, Checklists, Cuentas, FormularioGasto, Baul, Grupo, Emergencias, … (+ resumen/: Resumen, ResumenPrevaje, Hoy, ResumenPostViaje, PorDecidir)
│   ├── viajes/       MisViajes, NuevoViaje, FormularioViaje
│   ├── vos/          Vos, TuPinz, datosDelPerfil
│   └── NoEncontrada.tsx
├── pinz/             elenco, dibujos, tonos, test
├── services/         admin, auth, baul, contacto, gastos, grupo, itinerario, listas, perfil, ubicaciones, viajes, votaciones
├── styles/           index.css, animaciones.css
└── types/            admin, auth, contacto, documento, gasto, grupo, itinerario, lista, pago, perfil, persona, saldo, tarea, viaje, votacion
```

Otros datos del repo:
- `docs/` tiene `cuentas.md` (especificación de Cuentas, 2/11) e imágenes del README.
- En la raíz hay un archivo `type` vacío, versionado.

### Servicios de docker-compose (proyecto `pinz`)

| Servicio | Imagen / build | Puerto | Detalle |
| --- | --- | --- | --- |
| `db` | `mongo:7` | 27017 | Volumen `pinz-mongo-data` y healthcheck con `mongosh` |
| `api` | `./api` (`node:22-alpine`) | 4000 | `npm install && npm run dev` (`tsx watch`). Monta `./api` y un volumen para `node_modules`. **No tiene `depends_on: db`**: reintenta la conexión cada 5 s |
| `web` | `./web` (`node:22-alpine`) | 5173 | `npm install && npm run dev -- --host 0.0.0.0`. `depends_on: api` |

Al momento del relevamiento los tres contenedores estaban levantados.

### Deploy y CI

| Plataforma | Estado |
| --- | --- |
| GitHub Actions (`.github/`) | no encontrado |
| Vercel (`vercel.json`) | no encontrado |
| Render (`render.yaml`) | no encontrado |
| Railway | no encontrado |
| Netlify, Fly.io, Procfile | no encontrado |
| MongoDB Atlas | Mencionado como base compartida del equipo en `README.md` y `.env.example`, vía `MONGODB_URI`. No hay configuración de Atlas en el repo (la URI está en el `.env` de cada uno) |
| Producción | `config.ts` contempla `NODE_ENV=production` y el `.env.example` menciona `https://api.pinz.app` como ejemplo, pero no hay Dockerfile de producción, build de la API ni configuración de hosting |

---

## 10. Historial desde el 29/10/2026

### `git log --since=2026-10-29 --pretty="%h %ad %an %s" --date=short` (60 commits)

```
831bbb0 2026-11-05 ignaciolede correccion merge
c6169de 2026-11-05 Tobiasmb7 yo soy pinz
87b54a7 2026-11-05 Tobiasmb7 Remove admin panel details from README
6592cca 2026-11-05 mirapxoxo ew figuraba mi nombre de gobierno
310ac4b 2026-11-05 mirapxoxo Actualización de nombres
354fe2a 2026-11-05 mirapxoxo agrego licencia que no hice antes loooool
73eca00 2026-11-05 mirapxoxo intento de readme?
f943b4d 2026-11-05 mirapxoxo basta de commits!
001bd1d 2026-11-05 Ignacio Lederhos Merge pull request #14 from TESISTIMEXOXO/main
cfd4f9e 2026-11-05 ignaciolede ARREGLAR TODO
a33e7a3 2026-11-05 mirapxoxo arreglo del ban anashe
52d2f95 2026-11-05 ignaciolede Mapa irl
d77b846 2026-11-05 mirapxoxo Merge branch 'feature/calendario'
bdc8029 2026-11-05 mirapxoxo UUUUU HABEMUS CALENDARIOOO
3ae335a 2026-11-05 ignaciolede SUPERADMIN
a71b918 2026-11-04 ignaciolede Ver contraseña y mensaje ambiguo de error
eb0df5f 2026-11-04 mirapxoxo mergeando la mierda que nacho decidió pushear después de mi merge
0c95161 2026-11-04 ignaciolede Merge remote-tracking branch 'origin/nachito-branch' into nachito-branch
d96d4d6 2026-11-04 Ignacio Lederhos Merge pull request #12 from TESISTIMEXOXO/main
76ace6d 2026-11-04 mirapxoxo Sigo farmeando commits
9ec55e3 2026-11-04 mirapxoxo Encabezados de Pinz en los mails
f9fbb03 2026-11-04 ignaciolede Boton volver en editar viaje
db23fd7 2026-11-04 ignaciolede Correccion fondo
ef07fa1 2026-11-04 ignaciolede Boton mail en footer
36d6986 2026-11-04 ignaciolede Merge remote-tracking branch 'origin/main' into nachito-branch
053e1e5 2026-11-04 ignaciolede Resumen de Previaje: todas las votaciones abiertas en PorDecidir
16c8ee4 2026-11-04 Tobiasmb7 super admin con la cuenta de pinz
9e0e480 2026-11-04 ignaciolede Merge branch 'nachito-branch' of https://github.com/TESISTIMEXOXO/tesisomg into nachito-branch # Please enter a commit message to explain why this merge is necessary, # especially if it merges an updated upstream into a topic branch. # # Lines starting with '#' will be ignored, and an empty message aborts # the commit.
cb8e969 2026-11-04 ignaciolede Test de pinz sin login, pie con Instagram y perfil con cambio de pinz en ventana
00d837c 2026-11-04 Ignacio Lederhos Delete Captura de pantalla 2026-11-04 011545.png
e8af571 2026-11-04 ignaciolede CAMBIO FONDO(No me gusta pero tengo sueño)
743e9e1 2026-11-03 ignaciolede Cambios en seccion edicion de viaje
7807776 2026-11-03 ignaciolede Diseño tarjetas, Boton editar viaje
bcd0d72 2026-11-03 ignaciolede despliegue de votaciones cerradas
0868384 2026-11-03 ignaciolede Editar votaciones (Front), Cambio pregunta land
83cd904 2026-11-03 ignaciolede Correccion mobile Gastos
d03f16c 2026-11-03 ignaciolede Cambios visuales pestaña listas, Popup para votaciones
942a015 2026-11-03 ignaciolede Horario de actividad x Zona horaria local del destino
cbca1fd 2026-11-03 ignaciolede Cambio checklist actividades
718e735 2026-11-03 ignaciolede Correxion de bugs visuales mobile
47e0a7c 2026-11-02 ignaciolede Visualizer de archivos
a5d4769 2026-11-02 ignaciolede Cambio boton cookies y optimizacion Landing
c4f06ab 2026-11-02 Ignacio Lederhos Merge pull request #10 from TESISTIMEXOXO/main
162db9a 2026-11-02 Ignacio Lederhos Merge pull request #9 from TESISTIMEXOXO/nachito-branch
eb1ef38 2026-11-02 mirapxoxo Checklists por viaje, aviso de cookies y SOS mas corto
1635d37 2026-11-02 mirapxoxo Merge branch 'nav/viaje' into nachito-branch
e98f393 2026-11-02 mirapxoxo Emergencias por pais con ubicacion y lista de 90 paises
75b89f7 2026-11-02 mirapxoxo Barra del viaje: Inicio, Agenda, Listas, Cuentas, Baul y SOS
d693729 2026-11-02 mirapxoxo Integra main y ajusta la lectura de comprobantes
18b7353 2026-11-02 mirapxoxo Cuentas paso 6: lectura de comprobantes
f157304 2026-11-02 mirapxoxo Cuentas paso 5: cierre del viaje
109fc9f 2026-11-02 mirapxoxo Cuentas paso 4: cuentas simplificadas y moneda del viaje
6747380 2026-11-02 Tobiasmb7 creo que finish algunas cosas
b24f1ff 2026-11-02 mirapxoxo Cuentas paso 3: gastos completos
47616d1 2026-11-02 mirapxoxo Cuentas paso 2: pagos con confirmación
3e9993a 2026-11-02 mirapxoxo Cuentas paso 1: calculo aparte y saldos con vos
6156605 2026-11-02 Tobiasmb7 Merge pull request #8 from TESISTIMEXOXO/nachito-branch
a4c0ed7 2026-11-02 ignaciolede Cambios Nav bar, Detalles front, Pantalla login
a869d27 2026-11-01 ignaciolede Restauro .env.example original y actualizo .gitignore
172b9af 2026-11-01 Ignacio Lederhos Merge pull request #7 from TESISTIMEXOXO/main
```

Observación: `editar votaciones` (`0868384`, "Editar votaciones (Front)") solo tocó el front. Eso explica las rutas `PATCH` y `DELETE` de votaciones que la API no tiene (sección 3).

### `git shortlog -sn --all`

```
    37	mirapxoxo
    32	ignaciolede
    10	Tobiasmb7
     8	Ignacio Lederhos
```

"Ignacio Lederhos" figura como autor distinto de "ignaciolede". Sus 8 commits son merges de pull requests hechos desde GitHub y el borrado de un archivo (`00d837c`). El repo no dice si son la misma persona.

### Commits por tema

**Errores en saldos de cuentas**
- **Qué pasó:** según `docs/cuentas.md` (2/11), la primera versión de Cuentas (mergeada el 28/10) tenía tres errores:
  1. Los saldos se leían al revés: la API mandaba la posición de cada persona con todo el grupo, pero la pantalla esperaba cómo está con vos. En el ejemplo, Nacho veía "Fede te tiene que devolver $ 79.167" cuando era Nacho quien le debía a Fede.
  2. "Pagar" iba al revés: guardaba como pagador a quien había que pagarle.
  3. "Simplificar cuentas" no cambiaba nada.
  
  Además, el cálculo viejo (`calcularNetos` dentro de `rutas/gastos.ts`) siempre repartía entre todos los miembros.
- **Cómo se resolvió:** en seis commits de mirapxoxo del 2/11:
  - `3e9993a` (paso 1): pasa el cálculo a funciones puras en `cuentas/calculo.ts`, con tests, y hace que `/saldos` diga cómo está cada uno con vos.
  - `47616d1` (paso 2): pagos con confirmación de quien recibe.
  - `b24f1ff` (paso 3): gastos completos con partes, consumo, propina, editar y borrar, más la migración `npm run migrar:cuentas`.
  - `109fc9f` (paso 4): cuentas simplificadas guardadas en el viaje y moneda por viaje.
  - `f157304` (paso 5): "todos a mano" y no salir con saldo pendiente.
  - `18b7353` (paso 6): lectura de comprobantes.
  - `d693729` integra todo con `main`.

**MONGODB_URI y base compartida**
- `f25f6af` (28/10, mirapxoxo) suma `MONGODB_URI` al `.env.example` y al docker-compose para usar otra base (Atlas). `b166f62` lo revierte el mismo día. El mensaje no explica el motivo.
- `6747380` (2/11, Tobiasmb7, "ya hay url de mongo") lo deja como está hoy:
  - `config.ts` usa `MONGODB_URI` si viene. Si no, en desarrollo arma la URI del Mongo local y en producción la exige.
  - El `.env.example` explica que todo el equipo usa la URI del mismo cluster de Atlas para compartir los viajes.
- `73eca00` (5/11, mirapxoxo) lo documenta en el `README.md`.
- Antes, en `954f574` y en los commits iniciales de Tobiasmb7 (`1072366`, `174c3f6`), la API exigía `MONGODB_URI` siempre.

**Conflictos de merge**
- Merges del período con resolución manual (archivos que difieren de los dos padres):
  - `cfd4f9e` "ARREGLAR TODO" (5/11, ignaciolede): trae `feature/calendario` desde `main` a `nachito-branch`. Resuelve `web/src/pages/ingresar/Ingresar.tsx` y `web/src/pages/viaje/Agenda.tsx`.
  - `831bbb0` "correccion merge" (5/11, ignaciolede): trae `main` a `nachito-branch`. Resuelve `.gitignore`, `api/src/rutas/admin.ts`, `web/src/hooks/admin.ts`, `web/src/pages/admin/Admin.tsx` y `web/src/services/admin.ts` (el panel de superadmin, que hicieron Tobiasmb7 en `16c8ee4` e ignaciolede en `3ae335a`).
- Otros merges entre ramas que se pisaron:
  - `eb0df5f` (4/11, mirapxoxo): integra lo que se había pusheado después de su merge (toca `EncabezadoViaje.tsx`, `Hoy.tsx` y `web/README.md`).
  - `0c95161`, `36d6986` y `9e0e480` (4/11, ignaciolede) son merges de `origin` sobre `nachito-branch`. `9e0e480` quedó con el texto de la plantilla de Git como mensaje.
- No quedan marcadores de conflicto (`<<<<<<<`, `>>>>>>>`) en el código.
- Los mensajes no dicen qué chocó ni por qué. Lo de arriba sale de `git show --cc`.

**Zonas horarias**
- `942a015` (3/11, ignaciolede): agrega `web/src/lib/zonasHorarias.ts`, una tabla país → zona IANA, con la ciudad más cercana en los países con varias zonas. La Agenda pasa a mostrar las actividades en la hora local del destino (con `useZonasHorarias` en `hooks/viajes.ts`).
- `bdc8029` (5/11, mirapxoxo): copia la tabla a la API (`api/src/zonasHorarias.ts`, con un comentario que avisa que se mantiene a mano en los dos lados) y suma `calendario/zonas.ts`. Así, el feed `.ics` manda cada actividad en UTC según la zona del destino de ese día, con tests de horario de verano.
- Queda pendiente: la API calcula "hoy" y "ahora" siempre con `America/Argentina/Buenos_Aires` (`rutas/itinerario.ts`, `rutas/gastos.ts`, `rutas/perfil.ts`, `rutas/ubicaciones.ts`), no con la zona del destino. La única excepción es `viajeEnCurso` en `viajePublico.ts`, que usa una ventana de UTC−12 a UTC+14.

**Nominatim / Photon**
- `9aeee3f` (28/10, mirapxoxo, antes del período): desde algunas redes no se llegaba a Nominatim y la lista de destinos quedaba vacía. Se resolvió usando Photon (también de OpenStreetMap) durante 10 minutos cada vez que Nominatim falla.
- `e98f393` (2/11, mirapxoxo): suma `/lugares/pais` (geocodificación inversa con el mismo respaldo en Photon) para Emergencias.
- `bdc8029` (5/11): cachea el país por coordenadas en memoria, para que el feed del calendario no consulte a Nominatim en cada pedido.

### Qué áreas tocó cada autor

Archivos tocados en commits que no son merges (todas las ramas):

| Autor | `web/` | `api/` | Otros | Área |
| --- | --- | --- | --- | --- |
| mirapxoxo | 121 | 92 | `.env.example`, `docker-compose.yml`, `README.md`, `docs/`, `LICENSE` | Ambos: cuentas, comprobantes, auth, mails, calendario, emergencias, listas, documentación |
| ignaciolede | 341 | 2 (`rutas/admin.ts` y `modelos/RespuestaConsulta.ts`, en `3ae335a` "SUPERADMIN") | `.gitignore`, `.env.example` | Frontend casi exclusivo |
| Tobiasmb7 | 79 | 44 | Docker, `docker-compose.yml`, `.env.example`, `README.md` | Ambos: stack Docker inicial, conexión a Mongo, mapa, ubicaciones, superadmin |
| Ignacio Lederhos | 0 | 0 | Borrado de una captura | Merges de PR desde GitHub |

Desde el 29/10: mirapxoxo tocó 101 archivos en `web` y 74 en `api`; ignaciolede, 188 en `web` y 2 en `api`; Tobiasmb7, 27 en `web` y 19 en `api` (4 commits: `6747380`, `16c8ee4`, `87b54a7` y `c6169de`).

---

## 11. Datos sueltos

| Dato | Valor | Fuente |
| --- | --- | --- |
| Países con números de emergencia | **90** (claves de `PAISES`, con teléfonos, embajada y precauciones) | `web/src/lib/paises.ts` |
| Pinz (personalidades) | **10**: chispa, brujula, vuelto, siesta, valija, postal, nono, trasnoche, morfi, cumbre | `web/src/pinz/elenco.ts` y `PINZ_IDS` en `api/src/modelos/Usuario.ts` |
| Monedas soportadas | **5**: ARS, USD, UYU, CLP, BRL. Una moneda por viaje; no hay conversión | `MONEDAS` en `api/src/modelos/Usuario.ts`, `MonedaSchema` en `web/src/types/perfil.ts` |
| Tamaño máximo de archivo subido | **8 MB** por archivo (Multer, `fileSize: 8 * 1024 * 1024`). Tipos aceptados: PDF, JPEG, PNG y WebP. En comprobantes, las **imágenes** tienen un tope de **3,75 MB** (límite de la API de Claude: 5 MB en base64); los PDF, 8 MB. El front achica las fotos a 2000 px de lado antes de subirlas | `api/src/rutas/documentos.ts`, `api/src/rutas/gastos.ts`, `web/src/lib/achicarImagen.ts` |
