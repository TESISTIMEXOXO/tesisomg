# Pinz · frontend

La web de Pinz: la landing pública y la app para organizar viajes en grupo (Previaje, Viaje y Post-viaje). Este README es el mapa del frontend: sirve para saber **dónde se cambia cada cosa** sin leer el código.

El frontend no tiene lógica de negocio: cada pantalla pide sus datos con un hook de React Query, el hook llama a un **servicio** y el servicio le pide a la API con `pedir()` (`lib/api.ts`). Las partes que dependen de una librería o de un cálculo del backend (mapa, saldos, login, archivos, comprobante y QR) son **slots**: componentes con un contrato de props tipado.

## 1. Cómo se levanta

Todo corre en el contenedor `web` del `docker-compose.yml` de la raíz, nunca con el Node de la máquina.

```sh
cp .env.example .env        # solo la primera vez (desde la raíz del repo)
docker compose up -d        # levanta db, api y web
```

- La web queda en **http://localhost:5173**. El contenedor hace `npm install` con el lockfile al arrancar.
- La URL de la API llega como `VITE_API_URL` (en el compose vale `http://localhost:4000`) y se lee con `import.meta.env.VITE_API_URL`.
- Build: `docker compose exec web npm run build`
- Lint: `docker compose exec web npm run lint` (configuración en `eslint.config.js`)

## 2. Stack

Solo se usa lo que está en `package.json`, en la versión del lockfile. No se suman dependencias ni se carga nada desde un CDN.

| Pieza | Paquete | Versión |
| --- | --- | --- |
| UI | `react`, `react-dom` | 19.3.1 |
| Bundler | `vite` + `@vitejs/plugin-react` | 8.3.5 / 6.1.2 |
| Lenguaje | `typescript` (con `erasableSyntaxOnly`: sin `enum` ni `namespace`) | 6.0.3 |
| Estilos | `tailwindcss` + `@tailwindcss/vite` | 4.3.3 |
| Rutas | `react-router-dom`, en modo librería | 7.18.4 |
| Datos | `@tanstack/react-query` | 5.104.5 |
| Contratos | `zod` | 4.6.7 |
| Íconos | `lucide-react`, siempre con `strokeWidth={2}` | 1.61.0 |
| Mapa | `leaflet` + `react-leaflet`, solo dentro de `MapaSlot` (se carga aparte, con su CSS) | 1.9.4 / 5.0.0 |
| QR | `qrcode.react`, solo dentro de `QrSlot` | 4.2.0 |
| Lint | `eslint` 10 con `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` y `globals` | 10.13.0 |

No hay librería de animación ni de gráficos: el movimiento es CSS.

## 3. Estructura

```
web/
  index.html            lang="es", título, descripción, theme-color, Open Graph y datos estructurados (ver SEO)
  eslint.config.js
  public/
    favicon.svg         el ícono de la pestaña: un pinz genérico coral
    apple-touch-icon.png  el ícono de "Agregar a inicio" en iPhone (180 × 180)
    icono-*.png         los íconos del manifiesto (192, 512 y la versión maskable para Android)
    manifest.webmanifest  nombre, colores e íconos para agregar Pinz a la pantalla de inicio
    fonts/              Archivo y Figtree en woff2, con sus licencias OFL
    robots.txt          qué pueden rastrear los buscadores (la app queda afuera)
    sitemap.xml         las páginas públicas que se indexan
    llms.txt            resumen de Pinz para asistentes de IA
  src/
    main.tsx            QueryClientProvider + RouterProvider. Ante cualquier 401 (sesión vencida) vacía la sesión en caché y ConSesion manda a /ingresar; los 4xx no se reintentan
    router.tsx          todas las rutas; cada pantalla se carga aparte (lazy)
    styles/
      index.css         Tailwind, @theme con los tokens, @font-face, utilidades de trazo y base
      animaciones.css   keyframes y utilidades animate-* (siempre con motion-safe:)
    components/
      ui/               el design system: Button, Chip, StageSwitch, TextField, PollOption, BalanceRow,
                        ItineraryItem, TripCard, AvatarStack, BottomNav, Ventana, VistaArchivo y Tarjeta
      marca/            Logo, BarraMarca (la barra con la marca de la landing y las pantallas públicas), Pin,
                        PinzNote, ElegirPinz, IconoInstagram, CaminosDeLaVentana, CaminosDeFondo y los estados Cargando / NoCargo
      landing/          Camino: la ruta celeste que recorre la landing
      slots/            MapaSlot (+ CapaActividades, CapaPersonas y PopupMapa), SaldosSlot, AuthSlot, ArchivosSlot, ComprobanteSlot, QrSlot, CompartirUbicacion y EsperaSlot
    pinz/
      elenco.ts         los 10 personajes: nombre, apodo, tono, sección, descripción y frase
      dibujos.ts        el dibujo de cada pinz, como datos (capas detrás, recortado y delante)
      tonos.ts          las clases de color de cada tono (fill-*, bg-*, bg-*-tinte)
      test.ts           el test "¿Qué pinz sos?": las tres preguntas y cómo se calcula el resultado
    layouts/
      ConSesion         pide sesión y perfil completo. La cuenta superadmin (`lib/admin.ts`, `esSuperadmin`) siempre termina en /admin
      PublicLayout      bienvenida e invitaciones (la superadmin no entra: vuelve a /admin)
      AppLayout         fuera de un viaje: Mis viajes y Vos
      AdminLayout       solo para la superadmin: la marca, el botón de modo oscuro (dura la sesión: esta cuenta no guarda perfil), "Cerrar sesión" y el panel. Sin viajes, sin + y sin perfil
      ViajeLayout       dentro de un viaje: encabezado de etapa, BottomNav con SOS (Emergencias), botón de gasto
      BarraSuperior     la marca (a Mis viajes), tu pin (a tu perfil) y el +, en la app y dentro de un viaje. En etapa Viaje suma, antes del pin, el botón de CompartirUbicacion
      MenuAgregar       el + naranja de la barra: despliega "Armar un viaje" y "Unirme con código" (se abre y se cierra animado: queda montado e `inert` mientras está cerrado), y cada uno se abre en una Ventana con FormularioViaje o FormularioCodigo (los mismos de /viajes/nuevo y /unirse). FormularioViaje es lazy y se empieza a bajar al tocar el +: trae el mapa y no tiene que ir en el bundle de entrada
      EncabezadoViaje   nombre, fechas, avatares (abren Grupo), "Salir del viaje" en rojo, solo en Grupo (`pages/viaje/SalirDelViaje.tsx`, confirma en una `Ventana`), "Editar viaje" (lleva a Grupo; no lo ven los lectores; ya en Grupo, en su lugar aparece "Volver al viaje", que lleva a Inicio y lo ven todos), caminos sutiles de fondo y, solo en dev, el StageSwitch
      contextoViaje.ts  useViajeActual(): el viaje y la etapa que se está mirando
    pages/              una carpeta por pantalla (ver la tabla de abajo)
    types/              esquemas zod por entidad: el contrato con el backend
    services/           una función async por operación, que llama a la API con pedir()
    hooks/              React Query sobre cada servicio; las pantallas solo usan hooks. `ahora.ts`: la hora, renovada cada minuto. `escalaMarcadores.ts`: cuánto se achican los marcadores del mapa según el zoom. `titulo.ts`: el título de la pestaña de cada pantalla
    lib/                api (pedir, ErrorApi), mensajeDeError (qué texto ver ante un error), erroresCuentas (los códigos de Cuentas y del grupo), etapa (por fechas), fechas, moneda ($ 48.200), saldos, textos, guardarArchivo, zonasHorarias, paradas (numera las actividades pendientes del mapa), pinzDelTest (guarda el resultado del test hasta Bienvenida) y el camino de la landing
```

## 4. Pantallas

| Ruta | Archivo | Qué usa |
| --- | --- | --- |
| `/` | `pages/landing/Landing.tsx` (una sección por archivo en la misma carpeta; ver "La landing") | `Camino`, `Pin`, `Logo`, `Button`, `PollOption`, `BalanceRow`, `ItineraryItem`, `AvatarStack` |
| `/ingresar` | `pages/ingresar/Ingresar.tsx`, una `Ventana` sobre la landing: es ruta hija de `Landing` y al cerrarla vuelve a `/`. Con `?paso=ingreso` abre directo en "Iniciá sesión", que también ofrece "Iniciar con Google". La API responde lo mismo (`credenciales-invalidas`) si el mail no tiene cuenta, si es solo de Google o si la contraseña no coincide, y a los 5 fallos en 15 minutos frena ese mail (`demasiados-intentos`, 429); la pantalla tiene un texto para cada caso | `AuthSlot`, `CampoContrasena`, `useIngresar` |
| `/test` | `pages/test/TestPinz.tsx`, otra `Ventana` sobre la landing y sin cuenta: tres preguntas y el pinz que salió. "Quiero ser …" guarda el resultado en la pestaña (`lib/pinzDelTest.ts`) y lleva a `/ingresar`. Las preguntas y el puntaje están en `pinz/test.ts`; en un empate gana la última respuesta | `Pin`, `Button`, `CaminosDeLaVentana` |
| `/bienvenida` | `pages/bienvenida/Bienvenida.tsx`. Si la persona hizo el test, llega con ese pinz elegido | `TextField`, `Chip`, `ElegirPinz`, `useGuardarPerfil` |
| `/unirse` | `pages/unirse/Unirse.tsx`, con `FormularioCodigo.tsx` (el mismo formulario que abre el + de la barra en una ventana) | `TextField`, `Button` |
| `/unirse/:codigo` | `pages/unirse/VistaInvitacion.tsx` | `Tarjeta`, `AvatarStack`, `useInvitacion`, `useUnirse` |
| `/admin` | `pages/admin/Admin.tsx`, dentro de `AdminLayout`. Es la única pantalla de la cuenta superadmin: al iniciar sesión llega acá y cualquier otra ruta de la cuenta la trae de vuelta. Consultas, respuestas enviadas (`useAdminRespuestas`, `GET /admin/respuestas`: cada respuesta con la consulta que contesta), usuarios y viajes son secciones plegables (`SeccionPlegable`, con `Despliegue`). Abiertas, cada una muestra al lado del título un `Buscador` (consultas por mail o asunto, usuarios por nombre o mail, viajes por nombre o destino) y un `MenuOrden` (más nuevos, más antiguos, alfabético). Cada lista scrollea adentro de su sección (`ListaConScroll`) y la paginación queda abajo, fuera del scroll | `Tarjeta`, `Buscador`, `MenuOrden`, `useAdminResumen`, `useAdminConsultas`, `useAdminRespuestas`, `useAdminUsuarios`, `useAdminViajes` |
| `/viajes` | `pages/viajes/MisViajes.tsx` | `TripCard`, `PinzNote` (vacío), `useViajes`, `usePerfil` |
| `/viajes/nuevo` | `pages/viajes/NuevoViaje.tsx`, con `FormularioViaje.tsx` (el mismo formulario que abre el + de la barra en una ventana, sin la vista previa). Al crear el viaje, lleva a él | `TextField`, `TripCard` (vista previa en desktop), `useCrearViaje` |
| `/vos` | `pages/vos/Vos.tsx`. Arriba, de ancho completo, `TuPinz.tsx`: tu nombre y tu pinz en su tinte, con su descripción y la sección que acompaña. "Cambiar tu pinz" abre una `Ventana` con `ElegirPinz` y guarda ahí mismo. Debajo, cuatro tarjetas en 2×2: preferencias, documentos, lugares y apariencia. `datosDelPerfil.ts` arma el perfil completo para guardar un solo cambio | `Pin`, `ElegirPinz`, `Ventana`, `Tarjeta`, `ArchivosSlot`, `VistaArchivo`, `usePerfil`, `useGuardarPerfil`, `useDocumentosPersonales` |
| `/viajes/:id` | `pages/viaje/resumen/Resumen.tsx` → `ResumenPrevaje`, `Hoy` o `ResumenPostViaje` según la etapa. En Previaje, `PorDecidir.tsx` muestra todas las votaciones abiertas: completas las que te faltan votar y, en una lista corta ("También abiertas"), las que ya votaste, con quién falta | `PorDecidir`, `TarjetaVotacion`, `PinzNote` (tip), `MapaSlot`, `ItineraryItem`, `SaldosSlot` |
| `/viajes/:id/agenda` | `pages/viaje/Agenda.tsx`. Abre en el próximo día con actividades; en semana y mes se pintan los días que tienen actividades y el elegido lleva un anillo. En el día, lo que viene va de lo más próximo a lo más lejano y lo que ya pasó se tilda solo (`useAhora`, cada minuto) y baja al final. Las horas son las del destino de ese día: el último destino que ya empezó según sus fechas, con su zona horaria (`useZonasHorarias` + `lib/zonasHorarias.ts`: país por `/lugares/pais` y, en países con varias zonas, la ciudad de referencia más cercana). Sin zona conocida, vale la hora del dispositivo. Tocar una actividad abre su detalle: "Ver el día" y, para quien edita, "Editar" (abre `FormularioActividad` con sus datos) y "Borrar actividad" (pide un segundo clic). Si una actividad se pisa con otra del mismo día (`seCruzaCon` en `components/calendario/utilidades.ts`; sin hora de fin cuenta una hora), lo avisan el formulario antes de guardar y el detalle, sin bloquear. En Hoy, el aviso del día lo arma la API con la misma regla | `ItineraryItem`, `MapaSlot`, `useItinerario`, `useAgregarActividad`, `useEditarActividad`, `useBorrarActividad`, `useAhora`, `useZonasHorarias` |
| `/viajes/:id/listas` | `pages/viaje/Listas.tsx`, sin título de pantalla: arranca en "Votaciones grupales" (abiertas y, plegadas, las cerradas), sigue "Checklist" (`Checklists.tsx`: al borrar un ítem queda "Deshacer" 5 segundos antes de mandarlo a la API) y "Requisitos" (quien edita los agrega y los borra; cada persona marca el suyo; los lectores no ven la tarjeta vacía). Quien organiza ve un lápiz en cada votación abierta (salvo en Post-viaje) que abre `EditarVotacion.tsx`: cambia la pregunta y las opciones, saca opciones, la cierra a mano eligiendo entre las más votadas (desempate) o la borra | `TarjetaVotacion`, `useVotaciones`, `useEditarVotacion`, `useEliminarVotacion`, `useCerrarVotacion`, `useRequisitos`, `useCrearRequisito`, `useBorrarRequisito` |
| `/viajes/:id/cuentas` | `pages/viaje/Cuentas.tsx`. "Simplificar cuentas" (`SimplificarCuentas.tsx`, también en el Resumen post-viaje) pide un segundo clic porque no se puede deshacer | `SaldosSlot`, `ComprobanteSlot`, `Chip`, `useGastos`, `useSaldos`, `useAgregarGasto` |
| `/viajes/:id/baul` | `pages/viaje/Baul.tsx`. Vacío, el título es "Los papeles del viaje" y explica para qué sirve; con archivos, "Todo guardado". Cada documento se puede borrar si la API dice `puedeBorrar` (quien lo subió o quien organiza) | `ArchivosSlot`, `VistaArchivo`, `useDocumentos`, `useSubirDocumento`, `useBorrarDocumento` |
| `/viajes/:id/grupo` | `pages/viaje/Grupo.tsx`: se abre desde los avatares o desde "Editar viaje" del encabezado. Arriba, "Destinos y fechas" (`DestinosYFechas.tsx`, el mismo bloque que en Agenda). "Quiénes van" y "Últimos movimientos" bajan con scroll: en mobile con un tope, en desktop repartiéndose mitad y mitad el alto de "Invitar al grupo" y "Repetir el viaje" | `AvatarStack`, `QrSlot`, `useInvitacionGrupo`, `useMovimientos` |
| `/viajes/:id/emergencias` | `pages/viaje/Emergencias.tsx` (sin pinz, nunca). Los números por país están en `lib/paises.ts`, así que `PantallaEmergencias` anda aunque el viaje no cargue: `ViajeLayout` la muestra sin destino mientras carga o si falla. En desktop va en dos columnas: a la izquierda ubicación y teléfonos, a la derecha embajada, precauciones y Cancillería (abiertas; en el celular, plegadas) | `useEmergencias`, `usePaisEn`, `useUbicacionActual` |
| `*` | `pages/NoEncontrada.tsx`: con sesión vuelve a Mis viajes; sin sesión, al inicio | `PinzNote` (error, genérico), `useSesion` |

Cada pantalla resuelve sus estados de carga, vacío y error con `Cargando`, `NoCargo` y `PinzNote`, usando el pinz de su sección (Brújula en Agenda, Valija en Listas, Vuelto en Cuentas, Postal en el Baúl, Siesta en Hoy, Postal en Post-viaje). Los errores van con el genérico. `NoCargo` nunca muestra el mensaje técnico: el texto sale de `mensajeDeError` (`lib/mensajeDeError.ts`) según el status, y si reintentar no sirve (403, 404, 410) ofrece volver a Mis viajes.

**Agregar gasto:** `pages/viaje/IrAAgregarGasto.tsx` está en la tarjeta de saldos de los resúmenes (Previaje y Post-viaje) y lleva a `cuentas#nuevo-gasto` (en Cuentas no va: el formulario ya está en la pantalla); el formulario baja solo y enfoca el primer campo. En etapa Viaje hay además un atajo fijo: en desktop flota abajo a la derecha (`ViajeLayout`) y en mobile es un botón redondo debajo de "Editar viaje" en el encabezado (`EncabezadoViaje`, no lo ven los lectores).

**La etapa** se calcula en `lib/etapa.ts` (`etapaDelViaje`): antes de la ida es Previaje, entre la ida y la vuelta es Viaje y después es Post-viaje. La etapa cambia sola con las fechas. El `StageSwitch` del encabezado, que deja mirar otra etapa, aparece solo en desarrollo (`import.meta.env.DEV`). Al lado de su etiqueta abajo a la derecha del encabezado hay un ojo casi transparente que lo oculta y lo vuelve a mostrar, para ver el encabezado como lo ve el público.

## 5. Design system

| Componente | Archivo | Props principales | Para qué |
| --- | --- | --- | --- |
| `Button` / `ButtonLink` | `components/ui/Button.tsx` | `variant` (`primario` · `secundario` · `fantasma` · `emergencia`), `size` (`md` 50px · `sm` 44px · `icono` círculo de 44px, solo con un ícono y su `aria-label`), `icon`, `iconRight`, `full`; `ButtonLink` suma `to` | Toda acción. Un solo primario por pantalla. Las clases están en `estilosBoton.ts` por si un `<a>` o un `<label>` tiene que verse como botón |
| `Chip` | `components/ui/Chip.tsx` | `selected`, `tone` (`neutro` o la etapa), `icon` | Filtros y opciones; seleccionado queda hundido y con check |
| `StageSwitch` | `components/ui/StageSwitch.tsx` | `value`, `defaultValue`, `onChange` | Elegir qué etapa mirar |
| `TextField` | `components/ui/TextField.tsx` | `label`, `hint`, `error`, `accion` (un botón adentro, a la derecha) + props de `<input>` | Campos con label siempre visible |
| `Buscador` | `components/ui/Buscador.tsx` | `aria-label` (obligatorio) + props de `<input>` | Barra de búsqueda chica, con la lupa adentro y sin label visible. Para filtrar una lista desde su encabezado |
| `MenuOrden` | `components/ui/MenuOrden.tsx` | `opciones` (`{ id, texto }[]`), `valor`, `onCambiar` | La flecha que despliega cómo ordenar una lista; se abre y se cierra animada |
| `CampoContrasena` | `components/ui/CampoContrasena.tsx` | las de `TextField`, sin `type` | Contraseña con el ojo para mostrarla u ocultarla. La usan el ingreso, el registro y el cambio de contraseña |
| `PollOption` | `components/ui/PollOption.tsx` | `label`, `detail`, `votes`, `total`, `voted`, `onVote` | Una opción de votación con barra punteada |
| `BalanceRow` | `components/ui/BalanceRow.tsx` | `name`, `amount`, `direction`, `pinz`, `action` | Cómo quedás con alguien: signo, palabra y color |
| `ItineraryItem` | `components/ui/ItineraryItem.tsx` | `time`, `title`, `place`, `done`, `current`, `last`, `ubicacion` | Un momento del día; es un `<li>`, va dentro de un `<ol>`. Si tiene `ubicacion`, muestra a la derecha "Cómo llegar", que abre la ruta en Google Maps en otra pestaña. En una tarjeta angosta (container query) queda solo el ícono |
| `TripCard` | `components/ui/TripCard.tsx` | `title`, `place`, `dates`, `stage`, `people`, `image`, `pending`, `to` | La card de un viaje en Mis viajes |
| `AvatarStack` | `components/ui/AvatarStack.tsx` | `people` (nombres o `{ name, pinz }`), `max` | Siluetas de pin con inicial, en el tono del pinz |
| `BottomNav` | `components/ui/BottomNav.tsx` | `items` (`{ id, label, icon, to, end }`, hasta 5), `sosTo` | La navegación de la app: barra flotante abajo, en todos los tamaños. Dentro de un viaje suma "SOS" en rojo, siempre al final: es el único acceso a Emergencias |
| `Ventana` | `components/ui/Ventana.tsx` | `ventanaRef`, `idTitulo`, `onClose`, `ancho` (`normal` · `amplia` · `pantalla`) | La ventana emergente con el fondo oscurecido (`dialog` nativo): el ingreso, el formulario de contacto y, en Listas, "Crear votación", "Proponer una opción" y "Editar votación". Con `ancho="amplia"` (800px) entra la grilla de pinz en Vos; con `ancho="pantalla"` ocupa toda la pantalla, para `VistaArchivo` |
| `VistaArchivo` | `components/ui/VistaArchivo.tsx` | `nombre` (null = cerrada), `archivo`, `error`, `onReintentar`, `onClose` | Muestra un PDF o una foto en una `Ventana` de pantalla completa, con "Descargar" y "Compartir" (menú de compartir del dispositivo, solo si el navegador puede mandar archivos). Si el navegador no muestra PDFs adentro de la página (Chrome en Android), ofrece descargarlo. Se usa con `useVistaDocumento()` |
| `Despliegue` | `components/ui/Despliegue.tsx` | `abierta`, `id` (para el `aria-controls` del botón) | El contenido de un menú desplegable: crece y se achica animando el alto (utilidad `despliegue`, en `animaciones.css`) y, cerrado, queda fuera del foco. Lo usan las votaciones cerradas, cada lista de Checklist, los plegables de Emergencias y las secciones del panel admin |
| `Tarjeta` / `Etiqueta` | `components/ui/Tarjeta.tsx` | `titulo`, `extra`, `fondo` | El bloque de contenido de la app y su badge |
| `Logo` | `components/marca/Logo.tsx` | `variant` (`marca` · `simbolo` · `icono`), `size` (en `marca`, el alto de la palabra), `ink`, `label` | La marca: el pinz genérico coral pegado a "pinz" en Archivo 900. El pin es siempre coral. Las versiones en curvas (`pinz-logo.svg`) son para documentos y Open Graph; en la interfaz se usa el componente |
| `Pin` | `components/marca/Pin.tsx` | `pinz` (elenco o `generico`), `color`, `size`, `label` | El pinz ilustrado |
| `PinzNote` | `components/marca/PinzNote.tsx` | `tipo` (`tip` · `vacio` · `error` · `festejo`), `pinz`, `title`, `action` + `onAction` o `actionTo`, `onClose` | El único lugar con pinz dentro de la app |
| `ElegirPinz` | `components/marca/ElegirPinz.tsx` | `valor`, `onElegir`, `leyenda` | La grilla para elegir personalidad. Usa una container query: cinco por fila si su caja mide 672px o más (la `Ventana` amplia de Vos), si no dos (Bienvenida). Así las filas siempre quedan parejas |
| `Cargando` / `NoCargo` | `components/marca/Estados.tsx` | `pinz` / `error`, `onReintentar` | Estados de carga y error de las pantallas |
| `CaminosDeLaVentana` | `components/marca/CaminosDeLaVentana.tsx` | — | Dos tramos del camino celeste en las esquinas de una `Ventana`, detrás del contenido: el ingreso y los popups de Listas. El contenido va en un bloque `relative` y el título con `pr-24` |
| `CaminosDeFondo` | `components/marca/CaminosDeFondo.tsx` | — | El fondo de la app: bandas de camino en `papel-hundido` (apenas más oscuras que el fondo) que bajan con la página: bandas de lado a lado, una vuelta por costado y dos caminos que empalman un dibujo con el siguiente, sin cruzarse. El dibujo es la utilidad `fondo-caminos` (`index.css`), una máscara SVG que se repite hacia abajo. Lo ponen `AppLayout`, `ViajeLayout` (Emergencias incluida), `PublicLayout`, `AdminLayout` y `NoEncontrada` dentro de un bloque `relative isolate` |

## 6. Tokens

Los tokens viven en `src/styles/index.css`, dentro de `@theme`, y salen de `tokens.css` del design system. Tailwind los convierte en utilidades y en variables CSS (`var(--color-coral)`).

| Grupo | Ejemplos de uso |
| --- | --- |
| Colores (con tintes y tonos del elenco) | `bg-coral`, `text-tinta`, `bg-sol-tinte`, `fill-durazno`, `text-positivo` |
| Radios | `rounded-sm` (12), `rounded-md` (18), `rounded-lg` (26), `rounded-xl` (40, el celular de la landing), `rounded-full` (pill) |
| Sombras duras | `shadow-chica`, `shadow-dura`, `shadow-grande`; `shadow-cinta` (solo hacia abajo, las cintas de la landing) |
| Tipografías | `font-display` (Archivo), `font-texto` (Figtree, la base) |
| Escala de texto | `text-display-xl`, `text-display`, `text-titulo-1`, `text-titulo-2`, `text-monto`, `text-cuerpo-lg`, `text-cuerpo`, `text-etiqueta`, `text-meta`, `text-sobretitulo` |
| Titulares de la landing | `text-portada` / `lg:text-portada-lg` (el hero), `text-titular` (cada sección), `text-cierre`, `text-frase` y `text-frase-etiqueta` ("Para quiénes"), `text-bajada` (21px). Crecen con la pantalla (`clamp`) hasta el tamaño del diseño en 1440px. `tracking-marca` (−0,045em) es la interletra del logo y de los titulares; `contorno-texto` pone el contorno tinta a letras de color ("Organícenlo") |
| Espaciado (grilla de 4px) | `p-4` = `espacio-4`, `gap-8` = `espacio-8`; medidas: `min-h-toque` (44), `min-h-control` (50), `h-nav` (68) |
| Contornos | `trazo-fino` (2px), `trazo` (2,5px), `trazo-grueso` (3,5px) y por lado: `trazo-b`, `trazo-t`, `trazo-r`, `trazo-grueso-b`… El color es siempre tinta |
| Breakpoints | `md` (768), `lg` (1024), `xl` (1280); contenido con `max-w-contenido` (1200) |
| Movimiento | `motion-safe:animate-bob`, `animate-jump`, `animate-cinta`, `animate-asoma`; en la landing también `animate-repisa` (la repisa del cierre y Vuelto en Gastos) y `barras-se-llenan` (las barras de votación); `ease-rebote` |

**Regla:** nunca se escriben valores a mano (`bg-[#ff8a66]`, `p-[13px]`, hex sueltos). Si falta algo, se suma como token en `@theme` o como `@utility`. Las paletas de Tailwind están vaciadas, así que `bg-red-500` ni siquiera existe. La única excepción son los colores de accesorios de los pinz que no son de la paleta, que viven solo en `pinz/dibujos.ts`.

Las clases que dependen de un dato (el tono de un pinz, el color de una etapa) se toman de los mapas de `pinz/tonos.ts`, escritas enteras para que Tailwind las encuentre.

## 7. Los pinz

- **El elenco** son 10 personalidades, en `pinz/elenco.ts`: Chispa, Brújula, Vuelto, Siesta, Valija, Postal, Nono, Trasnoche, Morfi y Cumbre. Cada una tiene un tono y una sección que acompaña. Sus dibujos están en `pinz/dibujos.ts`, en capas: lo que va detrás del cuerpo, lo recortado dentro de la silueta y la cara con sus accesorios.
- **El genérico** es el pin de la cara feliz y solo cambia de color: `<Pin color="mar" />`. Es el de los errores y el 404.
- **Uso:** `<Pin pinz="vuelto" size={64} />`. Con `label=""` es decorativo.
- **Reglas en la app:**
  - Como mucho un pinz por pantalla, y solo a través de `PinzNote` (64px en fila, 112px en bloque).
  - Nunca en listas, formularios ni montos, y nunca en Emergencias.
  - En avatares va siempre la silueta con la inicial (`AvatarStack`).
  - Los grandes son solo de la landing y de la grilla para elegir personalidad.

## 8. La landing

Es la única página donde los pinz son protagonistas. El fondo es `papel` de punta a punta y las secciones no llevan color propio: las separan las cintas de destinos y el camino. Mobile primero; desde `lg` (1024) cada sección pasa a su versión desktop.

| Sección | Archivo |
| --- | --- |
| Barra superior | `BarraLanding.tsx` (fija al hacer scroll; en mobile, solo Ingresar) |
| Hero: titular, botones, navegador y celular con Hoy | `Hero.tsx` (en mobile, solo el celular) |
| Cintas de destinos cruzadas | `CintaDestinos.tsx` |
| Del caos del chat a un solo lugar | `ElProblema.tsx` |
| Todo el viaje, ordenado (bento) | `Funciones.tsx` (en mobile, sin la card de Hoy) |
| Pinz cambia con el viaje | `TresEtapas.tsx` |
| Cada uno, su pinz | `ElegiTuPinz.tsx` (en mobile, nueve pinz en tres columnas). "Hacé el test" abre `/test` |
| Para quiénes | `ParaQuienes.tsx` |
| ¿Dudas? | `Preguntas.tsx` (en mobile, el bloque de contacto va al final) |
| Cierre y repisa | `Cierre.tsx` |
| Pie | `Pie.tsx`: logo, links en dos grupos ("Pinz" y "Sumate", donde "Escribinos" abre el mismo `FormularioContacto` de Preguntas) y, abajo, "Hecho en Argentina · © año Pinz" con los botones redondos de mail (`BotonMail.tsx`: en el celu abre `mailto:pinz.tesis@gmail.com`; en la compu, donde el mailto suele no hacer nada, copia la dirección y muestra "¡Mail copiado!" con `animate-copiado`) e Instagram (`@pinz.app`, con `IconoInstagram` porque lucide ya no trae marcas) |

Los links de la barra bajan con scroll suave: `scroll-behavior: smooth` se aplica solo mientras la landing está montada (`Landing` pone `data-landing` en `<html>`) y no con movimiento reducido. La regla está al final de `animaciones.css`. **En la landing no se usa `:has()`:** con cada pinz que entra, el navegador recalculaba los estilos de toda la página.

`Seccion.tsx` tiene las piezas comunes: `Seccion` (ancho de contenido y por encima del camino), `Pausa`, `Titular`, `Bajada`, `Sobretitulo` y la clase `TARJETA`.

### El camino

La ruta celeste que recorre la página por detrás del contenido y termina en una plataforma bajo el botón "Organizá tu viaje".

- **Componente:** `components/landing/Camino.tsx`. Mide la landing, arma el `path` y lo dibuja en dos trazos (borde y relleno `cielo`) intercalados con la plataforma. No lleva sombra corrida: así el borde tiene el mismo grosor en toda la curva. Se recalcula con un `ResizeObserver` sobre la landing; desde 1024px usa los datos de desktop y por debajo los de mobile.
- **Cálculo:** `lib/camino.ts` (`armarCamino`), una función pura: guía → remuestreo → suavizado gaussiano → nodos → Catmull-Rom. Las x se escalan del ancho del diseño al de la pantalla.
- **Datos:** `lib/caminoDatos.ts`, los puntos guía del diseño, los grosores y quiénes caminan.
- **Anclas:** cada tramo sigue a un elemento con `data-camino`: las pausas `banda1`…`banda5` (los espacios vacíos entre secciones, `Pausa` en `Seccion.tsx`), las cards `b-iti` y `b-hoy` del bento y el botón `cta`. Si una sección cambia de alto, el camino se acomoda solo. En mobile no hay `banda4` (entre el elenco y "Para quiénes") y la pausa del cierre es `banda5`, igual que en desktop.
- **Rodeo de la barra:** un segundo camino, corto y con sus propios pinz (`rodeo.caminantes`), es un solo arco que baja desde el borde superior, pasa por debajo de los botones de acceso (`data-camino="acceso"` en `BarraLanding.tsx`) y sale horizontal por la derecha. Lo arma `armarRodeo` desde el borde real de los botones, con los valores de `rodeo` en `lib/caminoDatos.ts`. En desktop baja menos si el título le queda debajo; la entrada se achica si el menú está cerca y, si aun así no rodea los botones, no se dibuja.
- **Al cargar:** el camino se mide antes del primer cuadro y se dibuja solo (`animate-trazar`). Los pinz que abren la marcha entran enseguida y el resto de a un grupo, con el dibujo terminado: montarlos juntos traba la página. Cada caminante es un `Caminante` con `memo`, y `useCaminantesEnPantalla` lee las animaciones solo de los nuevos: si no, cada grupo que entra tarda más que el anterior. Las fuentes latinas se precargan en `index.html` para que el texto no cambie de tipografía a la vista.
- **Pinz que caminan:** siguen el mismo `path` con una animación de `transform` que arma `Camino` (`cuadrosDelRecorrido`), punto por punto desde `recorrido` (las mismas cúbicas del `d`, cada `PASO_RECORRIDO` px). Así los anima el navegador fuera del hilo principal; con `offset-path` se trababan cuando la página tenía otra tarea. Van en grupos de uno, dos o tres, dando pasitos (`animate-paso`). La lista de `caminantes` se repite a lo largo del camino según `separacionGrupos` (`repartirGrupos` en `lib/camino.ts`), para que siempre haya alguno a la vista. Al llegar al botón final estallan en una nube de humo (`animate-llegada` y `animate-humo`). Los que quedan fuera de pantalla se pausan y retoman donde corresponde (`useCaminantesEnPantalla`), porque sus animaciones corren aunque no se vean. Con una ventana abierta (ingresar, contacto, el test) todo el fondo se queda quieto: el hook pone `data-pausa` en la landing y `animaciones.css` pausa todo menos el `dialog`; si no, escribir se traba en el celu. En mobile, `separacionGrupos` es 1,5 para que caminen menos pinz. Con `prefers-reduced-motion` el camino queda dibujado y cada grupo, quieto en su tramo.

### SEO

El sitio está en `https://pinz.com.ar`. Todo lo de buscadores es estático o sale de React, sin dependencias.

- **`index.html`:** el título y la descripción de la portada, Open Graph (la vista previa al compartir un link) y dos bloques JSON-LD: la marca y la app (`Organization`, `WebSite`, `WebApplication`) y las preguntas frecuentes (`FAQPage`). **Las preguntas del JSON-LD son las mismas de `Preguntas.tsx`: si cambia una, se cambia en los dos lados.**
- **Canonical:** lo pone `Landing.tsx` según la ruta (`CANONICAS`), solo en `/` y `/test`. No va fijo en `index.html` porque haría que `/test` cuente como copia de la portada.
- **Título por pantalla:** `useTitulo()` (`hooks/titulo.ts`) en `/test`, `/ingresar` y `/unirse`. Al salir vuelve el título anterior.
- **noindex:** `/ingresar` y `/unirse` renderizan `<meta name="robots" content="noindex" />`, que React 19 sube al `<head>`.
- **`public/`:** `robots.txt` deja afuera la app (`/viajes`, `/vos`, `/bienvenida`, `/admin`), `sitemap.xml` lista `/` y `/test`, y `llms.txt` resume Pinz para asistentes de IA. Si se suma una página pública, va en el sitemap, en `llms.txt` y en `CANONICAS`.
- **Pantalla de inicio:** `apple-touch-icon.png` (iPhone) y `manifest.webmanifest` (Android). El ícono es `pinz-icono.svg` de la marca, pero con el lavanda de borde a borde y sin sombra ni esquinas propias, porque iOS y Android le ponen su forma. La versión maskable deja más aire para que Android pueda recortarlo en círculo. Se instala como app web: `display: standalone` en el manifiesto (Android y iPhone desde iOS 16.4) y `apple-mobile-web-app-capable` para los iPhone anteriores. Abre en `/viajes`: con sesión es Mis viajes, sin sesión `ConSesion` lleva a ingresar. Como app no hay botón de atrás del navegador, así que cada pantalla tiene que tener su forma de volver. La app del iPhone guarda su propia sesión, aparte de la de Safari: la primera vez hay que ingresar de nuevo. **Ingreso con Google en el iPhone:** es un popup, y en el modo app hay que probarlo en un teléfono real.
- **Falta:** la imagen `public/og.png` (1200 × 630) para la vista previa; cuando esté, se suman `og:image` y `twitter:card` `summary_large_image` en `index.html`. Y el contenido de la landing todavía se arma con JavaScript: los buscadores que no lo ejecutan la ven vacía.

## 9. Cómo conectar el backend

### Servicios

Cada archivo de `src/services/` es un dominio y cada función es una operación. Todas llaman a `pedir(ruta, { method, body, schema })` de `lib/api.ts`, que manda la cookie de sesión, valida la respuesta con el esquema zod y, si la API responde con error, tira un `ErrorApi` con el `status` y el cuerpo (`{ error: 'codigo' }`). La URL base es `VITE_API_URL`.

| Servicio | Funciones |
| --- | --- |
| `auth` | `obtenerSesion`, `entrarConGoogle`, `registrar`, `verificarRegistro`, `ingresarConContrasena`, `pedirRecuperar`, `recuperar`, `cerrarSesion` |
| `perfil` | `obtener`, `guardar` |
| `viajes` | `listar`, `obtener`, `resumen`, `crear`, `actualizarEtapas`, `buscarLugares`, `paisEn`, `verInvitacion`, `unirse`, `emergencias`, `listarSacados`, `ocultar` |
| `votaciones` | `listar`, `crear`, `proponer`, `votar`, `editar`, `eliminar`, `cerrar` |
| `itinerario` | `listar`, `hoy`, `agregar`, `editar`, `borrar`, `exportarCalendario`, `enlaceCalendario` |
| `gastos` | `listar`, `agregar`, `editar`, `borrar`, `saldos`, `simplificar`, `pagos`, `registrarPago`, `confirmarPago`, `rechazarPago`, `leerComprobante` |
| `listas` | `listas`, `crearLista`, `editarLista`, `borrarLista`, `agregarItem`, `marcarItem`, `borrarItem` |
| `baul` | `requisitos`, `crearRequisito`, `marcarRequisito`, `borrarRequisito`, `documentos`, `documentosPersonales`, `subirDocumento`, `subirDocumentoPersonal`, `archivoDocumento`, `borrarDocumento` |
| `grupo` | `invitacion`, `movimientos`, `invitarPorMail`, `cambiarRol`, `salir`, `echar`, `repetir` |
| `ubicaciones` | `listar`, `actualizar`, `dejarDeCompartir` |
| `contacto` | `enviarConsulta` |
| `admin` | `resumen`, `consultas`, `cambiarEstadoConsulta`, `responderConsulta`, `respuestas`, `eliminarConsulta`, `usuarios`, `cambiarBaneoUsuario`, `viajes` |

Los esquemas están en `src/types/` con el mismo nombre que el tipo (`ViajeSchema`, `SaldosSchema`…). La `api` también usa zod 4.

**Errores:** el mensaje de `ErrorApi` es técnico (`GET /viajes/abc respondió 404`) y nunca se muestra. Para cargar, `NoCargo` usa `mensajeDeError`. Para las acciones, cada pantalla traduce el código del cuerpo (`mensajeDeCuentas`, `mensajeAlSalir`, `mensajeAlEchar` en `lib/erroresCuentas.ts`) o muestra un texto propio con voseo.

### Slots

| Slot | Archivo | Recibe | Emite | Dónde se monta |
| --- | --- | --- | --- | --- |
| Mapa | `components/slots/MapaSlot.tsx` (las actividades que faltan se dibujan con `CapaActividades.tsx` como pins numerados por inmediatez, el 1 en coral; las que ya pasaron no van. La pantalla las numera con `numerarParadas` de `lib/paradas.ts`. Cada persona se dibuja con `CapaPersonas.tsx`: su pinz, o el genérico si no eligió, con su nombre abajo. Todos los marcadores se achican al alejar el mapa. Los globitos que se abren al tocar un marcador usan `PopupMapa.tsx`, con la tipografía de la app. Arriba a la derecha, un botón por persona centra el mapa en ella) | `puntos: { id, nombre, lat, lng, tipo, orden? }[]`, `personas: { id, nombre, pinz, lat, lng }[]`, `contenedorRef`, `alto` | `onSeleccionarPunto(id)` | `pages/viaje/resumen/Hoy.tsx`, `pages/viaje/Agenda.tsx` |
| Saldos | `components/slots/SaldosSlot.tsx` | `saldos: { persona, monto }[]` ya calculados (o `null`), `moneda`, `pagando` (apaga "Pagar" mientras se avisa un pago) | `onRegistrarPago(personaId)` | `pages/viaje/Cuentas.tsx`, `pages/viaje/resumen/ResumenPostViaje.tsx` |
| Auth | `components/slots/AuthSlot.tsx` | `estado` (`listo` · `cargando` · `error`) | `onElegirProveedor('google' \| 'mail')` | `pages/ingresar/Ingresar.tsx` |
| Archivos | `components/slots/ArchivosSlot.tsx` | `archivos: { id, nombre, tipo, tamano, puedeBorrar }[]`, `ayuda`, `borrando` | `onSubir(archivo)`, `onAbrir(archivo)`, `onBorrar(archivo)` (opcional; pide un segundo clic) | `pages/viaje/Baul.tsx`, `pages/vos/Vos.tsx` |
| Comprobante | `components/slots/ComprobanteSlot.tsx` | — | `onEscanear(archivo)` | `pages/viaje/Cuentas.tsx` |
| QR | `components/slots/QrSlot.tsx` | `valor` (link de invitación), `className` (tamaño; en Grupo, `max-w-72`) | — | `pages/viaje/Grupo.tsx` |
| Compartir ubicación | `components/slots/CompartirUbicacion.tsx` | `viajeId` | manda tu posición cada 30 s con `useEnviarUbicacion` hasta que se apaga (`useDejarDeCompartir`) | `layouts/ViajeLayout.tsx` (en la `BarraSuperior`, solo en etapa Viaje) |

Cuando les falta el dato (el mapa sin destino, los saldos sin respuesta) muestran `EsperaSlot`: un recuadro punteado que dice qué va ahí. Nunca simulan el contenido real. Los marcadores del mapa toman los colores de los tokens con clases (`fill-coral stroke-contorno`) y el QR es siempre tinta sobre blanco (`tema-claro`), también en modo oscuro. El cálculo de saldos lo hace siempre el backend; el front solo los ordena (primero lo que tenés que poner, después lo que te deben, al final con quién estás a mano).

## 10. Convenciones

- **Nombres:** los del dominio van en español (`viaje`, `gasto`, `saldo`, `votacion`). Los componentes del design system conservan su nombre y sus props (`Button`, `variant`).
- **Tipos:** sin `any`. Los datos de dominio se tipan con `z.infer` de sus esquemas.
- **Pantallas:** solo usan hooks, nunca servicios directo. Los botones que disparan algo del backend llaman a un hook de mutación.
- **Comentarios:** solo cuando explican un porqué que el código no dice.
- **Accesibilidad:**
  - HTML semántico y foco visible: `outline` de 3px en tinta, ya en la base.
  - Áreas táctiles de 44px.
  - Estados nunca solo con color: los saldos van con signo y palabra, los votos con check.
  - Todo movimiento va con `motion-safe:`.
  - Se puede hacer zoom con dos dedos: el viewport no lo bloquea y `html` usa `touch-action: manipulation`, que solo saca el zoom por doble toque.
- **Textos:** con voseo rioplatense, cortos y sin emoji ("Agregar gasto", "Te falta poner con Fede").
  - Los botones dicen qué pasa; nada de "OK" ni "Enviar".
  - La plata, sin culpa: "te falta poner" y "te tiene que devolver", nunca "debe".
  - Mayúscula solo al inicio.

## 11. Pendientes

- **Aviso de cambio de huso (HU-11):** el aviso de choques ya está; el de cambio de zona horaria entre destinos, no.
- **Pagar con alias o CBU (HU-18):** sin definir.
- **Privacidad y Términos:** el diseño los pone en el pie de la landing, pero todavía no hay páginas. Se suman a `Pie.tsx` cuando existan.

## Modo oscuro (en prueba)

- Se elige en **Vos → Apariencia** (claro, oscuro o como el dispositivo). Se guarda en el perfil y en `localStorage` (`pinz-tema`), para aplicarlo antes de que llegue el perfil; `ConSesion` lo toma del perfil al entrar. Lógica en `src/lib/tema.ts`, hooks en `src/hooks/tema.ts`, y un script en `index.html` lo aplica antes de pintar.
- Los tokens que cambian con el tema están en `@theme inline` y leen variables crudas (`--papel`, `--tinta`, `--contorno`, `--sombra`…) definidas en `:root` y en `[data-tema="oscuro"]`. Los pastel no cambian.
- En oscuro la app es negra (`papel` #000), con superficies en gris muy oscuro y trazo y sombra en gris. Los colores de la marca son los mismos que en claro: todo lo que tiene una clase `*-tinte` es automáticamente una isla clara, con su texto oscuro (la regla está en `index.css`). `FONDO_DESTACADO` usa el color puro con `tema-claro`.
- `tinta` es el texto, `contorno` el trazo y `--sombra` la sombra dura (`shadow-chica`, `shadow-dura`, `shadow-grande`). Para bordes se usa `contorno`, nunca `tinta`.
- `tema-claro` marca una isla que vuelve a la paleta clara: los dibujos (`Pin`, `AvatarStack`, logo) y todo lo que tiene relleno pastel, para que su texto siga oscuro.
- La variante `oscuro:` es para lo que un token no resuelve, como `FONDO_DESTACADO` en `pinz/tonos.ts` para bloques grandes.
- La landing siempre se ve en claro (`useSoloClaro`).
