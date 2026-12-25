# NOVA

NOVA es una plataforma de aprendizaje gamificado para estudiantes de primaria y secundaria. Refuerza contenidos sobre derechos de la mujer, prevención de violencia, equidad de género y dignidad por medio de misiones cortas, preguntas interactivas, niveles, rachas y retroalimentación visual adaptada a cada etapa educativa.

Busca ser una experiencia accesible y motivadora tanto para estudiantes como para docentes, que se pueda trabajar desde el aula o desde el teléfono.

El producto es **NOVA** y lo desarrolla el equipo **MindFlow** para el reto de plataforma de aprendizaje basado en juegos del Hackathon Nicaragua 2026.

---

## Qué hay hoy

El detalle de lo que funciona, lo que está a medias y las ramas abiertas está en [docs/ESTADO.md](docs/ESTADO.md). Para trabajar en el repositorio, empieza por [AGENTS.md](AGENTS.md).

| Parte | Estado | Dónde corre |
| --- | --- | --- |
| **Backend** (`backend/`) | API REST para autenticación, salas, niveles, misiones, intentos, progreso, rachas y vistas por rol. No permite todavía crear centros, salas ni códigos | Railway, con PostgreSQL |
| **App móvil** (`mobile/`) | Flujo completo del estudiante y panel del docente con los datos reales de sus salas | Android |
| **Landing** (`landing/`) | Página de presentación del producto | Cloudflare Workers |
| **CI** (`.github/workflows/`) | Pipeline para backend, móvil y landing | GitHub Actions |


En la app el estudiante puede:

- Iniciar sesión con su ID, o con Google si su correo ya está cargado en la base, y unirse a su sala con un código.
- Recorrer la ruta de aprendizaje de su nivel y jugar misiones de verdadero o falso, opción múltiple y emparejar.
- Llevar sus plumas (vidas) y su racha diaria, que se congela si deja de jugar y vuelve a encenderse al terminar una misión, aunque la pierda.
- Ver su progreso y su perfil, y cambiar entre modo claro y oscuro.

---

## Estructura del repositorio

```txt
NOVA/
├─ .github/               GitHub Actions y configuración del repositorio
│  └─ workflows/
│     ├─ ci.yml           CI para backend, móvil y landing
│     └─ mobile-release.yml  Versión firmada de la app (manual)
├─ backend/               API REST en Node.js + Express
│  ├─ .env.example        Variables de entorno base
│  ├─ nixpacks.toml       Configuración de despliegue en Railway
│  ├─ package.json        Dependencias y scripts del backend
│  ├─ pnpm-workspace.yaml Workspace del proyecto backend
│  ├─ pnpm-lock.yaml      Lockfile de dependencias
│  ├─ railway.json        Configuración de Railway
│  ├─ src/
│  │  ├─ app.js
│  │  ├─ server.js
│  │  ├─ routes/          Rutas HTTP y qué rol puede usarlas
│  │  ├─ middleware/      Validación del token y del rol
│  │  ├─ controllers/     Casos de uso por función
│  │  ├─ services/        Reglas de negocio puras
│  │  ├─ repositories/    Consultas SQL por entidad o agregado
│  │  ├─ database/        Conexión, transacciones, schema.sql, data.sql y migraciones
│  │  │  ├─ connection.js
│  │  │  ├─ transaction.js
│  │  │  ├─ redis.js
│  │  │  ├─ migrate.js
│  │  │  ├─ schema.sql
│  │  │  ├─ data.sql
│  │  │  └─ migrations/
│  │  ├─ utils/           JWT, contraseñas y validación de Google
│  │  └─ config/
│  │     └─ env.js
│  └─ tests/              Tests con Jest
├─ mobile/                App Android en Kotlin + Jetpack Compose
│  ├─ .gitignore
│  ├─ build.gradle.kts
│  ├─ gradle.properties
│  ├─ gradlew
│  ├─ gradlew.bat
│  ├─ settings.gradle.kts
│  ├─ gradle/
│  │  ├─ libs.versions.toml
│  │  └─ wrapper/
│  └─ app/
│     ├─ build.gradle.kts
│     └─ src/
│        ├─ main/
│        │  ├─ AndroidManifest.xml
│        │  ├─ java/com/mindflow/nova/
│        │  │  ├─ data/       Repositorios, cliente de la API, sesión y modelos
│        │  │  ├─ ui/         Pantallas, componentes, ViewModels y tema
│        │  │  ├─ AppServices.kt
│        │  │  ├─ MainActivity.kt
│        │  │  └─ NovaApplication.kt
│        │  └─ res/          Íconos, recursos, temas y configuración de red
│        └─ test/            Tests unitarios de lógica y UI
├─ landing/               Landing en React + Vite + Tailwind
│  ├─ README.md
│  ├─ package.json
│  ├─ package-lock.json
│  ├─ vite.config.js
│  ├─ vitest.config.js
│  ├─ wrangler.jsonc
│  ├─ design/             Assets de marca e identidad visual
│  ├─ public/             Favicons, OG image, sitemap y headers
│  ├─ scripts/            Preparación de assets y prerender
│  └─ src/
│     ├─ App.jsx
│     ├─ main.jsx
│     ├─ entry-server.jsx
│     ├─ index.css
│     ├─ assets/
│     ├─ components/
│     ├─ config/
│     ├─ sections/
│     └─ test/
├─ docs/
│  └─ ESTADO.md          Qué funciona, qué falta y qué se decidió
├─ .gitignore
├─ AGENTS.md              Guía para trabajar en el repositorio
├─ CLAUDE.md
└─ README.md
```

---

## Arquitectura

El backend y la app siguen la misma separación por capas del análisis y diseño orientado a objetos: **Presentación → Negocio → Persistencia**. Cada capa solo conoce a la de abajo, así que no hay ciclos, y ninguna pantalla ni ruta habla directamente con la base de datos o con la API.

| Estereotipo | Backend | App móvil |
| --- | --- | --- |
| «Frontera» | `routes/`, `middleware/` | Pantallas y componentes de `ui/` |
| «Control» | `controllers/`, con las reglas puras en `services/` | ViewModels (`*ViewModel.kt`) |
| «Entidad» | Tablas de `schema.sql`, leídas y escritas desde `repositories/` | `data/model/` |
| «Servicio» | `utils/` (JWT, contraseñas, token de Google), `database/transaction.js` | Repositorios de `data/`, `data/remote/` (Retrofit) y `data/session/` |

En el backend, cada función de un repositorio recibe la conexión (`db`) como parámetro. Así la misma consulta sirve sola o dentro de una transacción de `withTransaction`.

En la app, las pantallas leen el estado de su ViewModel con `StateFlow`, y el ViewModel pide los datos a una interfaz de repositorio. En los tests esa interfaz se reemplaza por una falsa, sin red.

---

## Tecnologías

| Parte | Tecnologías |
| --- | --- |
| Backend | Node.js 22+, Express 5, PostgreSQL (`pg`), Redis opcional como caché, JWT (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, Jest |
| App móvil | Kotlin, Jetpack Compose, Material 3, ViewModel + StateFlow, Retrofit, JUnit, `kotlinx-coroutines-test` |
| Landing | React 19, Vite, Tailwind CSS 4, Vitest, Cloudflare Workers |
| Infraestructura | Railway (backend), PostgreSQL gestionado, GitHub Actions |

---

## Backend

### Instalación

```bash
git clone https://github.com/THEGABOALE/NOVA.git
cd NOVA/backend
pnpm install
```

### Variables de entorno

Copiar `.env.example` como `.env` y completar los valores:

```env
PORT=3000
NODE_ENV=development

# En producción basta con DATABASE_URL y se ignoran las variables DB_* de abajo
DATABASE_URL=

DB_HOST=localhost
DB_PORT=5432
DB_NAME=mindflow_db
DB_USER=postgres
DB_PASSWORD=your_password_here

GOOGLE_CLIENT_ID=your_google_oauth_client_id_here

JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d

CORS_ORIGINS=

REDIS_ENABLED=false
REDIS_URL=redis://127.0.0.1:6379
```

`JWT_SECRET` es obligatoria en producción: sin ella, el servidor no arranca. En desarrollo, si falta, se usa un secreto de prueba y aparece un aviso en la consola. `CORS_ORIGINS` lista, separados por coma, los sitios web que pueden llamar a la API desde un navegador. La app móvil no lo necesita, así que vacío no permite ninguno. Redis es opcional: apagado o caído, el backend lee directo de PostgreSQL. El archivo `.env` nunca se sube al repositorio.

### Base de datos

Crear la base y cargar primero la estructura y después los datos de prueba:

```bash
psql -U postgres -d mindflow_db -f src/database/schema.sql
psql -U postgres -d mindflow_db -f src/database/data.sql
```

También se pueden ejecutar abriendo los archivos en SQLTools, desde VS Code.

`schema.sql` borra y vuelve a crear todas las tablas, así que es solo para empezar de cero. Una base que ya tiene datos, como la de producción, se actualiza con las migraciones de `src/database/migrations/`:

```bash
pnpm run db:migrate
```

El comando aplica en orden las que falten y las anota en la tabla `schema_migrations`, así que no repite ninguna. También sirve para una base vacía, pero solo crea las tablas: los roles, los niveles y las misiones están en `data.sql`.

### Ejecución

```bash
pnpm run dev     # con recarga automática (nodemon)
pnpm start       # modo normal
pnpm test        # tests con Jest
```

La API queda en `http://localhost:3000`, o en el puerto definido en `.env`.

### Despliegue

El backend se publica en Railway según `railway.json`. Railway aplica primero las migraciones pendientes (`npm run db:migrate`) y, si una falla, no publica. Después arranca el servidor con `npm start`, revisa que esté vivo con `/api/health` y lo reinicia si falla. En producción la conexión a la base llega por `DATABASE_URL` y va cifrada: con TLS, o por la red privada de Railway.

La instancia puede tardar en responder la primera petición después de un rato sin uso. Por eso la app la despierta al abrirse y espera hasta 30 segundos por respuesta.

### Endpoints

Las rutas protegidas piden el header `Authorization: Bearer <token>`. El token se obtiene al iniciar sesión.

| Método | Ruta | Acceso | Qué hace |
| --- | --- | --- | --- |
| GET | `/api/health` | Público | Confirma que el servidor está vivo |
| GET | `/api/health/db` | Público | Confirma la conexión con PostgreSQL |
| POST | `/api/auth/login/id` | Público | Inicia sesión con `loginId` y `password` |
| POST | `/api/auth/login/google` | Público | Inicia sesión con el `idToken` de Google |
| GET | `/api/auth/me` | Con sesión | Devuelve el usuario de la sesión |
| POST | `/api/auth/students` | Coordinador, admin | Crea una cuenta con ID y contraseña |
| GET | `/api/levels` | Con sesión | Niveles educativos con sus misiones |
| POST | `/api/groups/join` | Estudiante | Une al estudiante a una sala con un `code` |
| GET | `/api/students/:studentId/context` | Ver nota | Sala, nivel y centro del estudiante |
| GET | `/api/students/:studentId/progress` | Ver nota | Puntos, misiones completadas y racha |
| GET | `/api/missions/:missionId` | Con sesión | Misión con sus preguntas |
| POST | `/api/missions/:missionId/attempts` | Estudiante | Abre un intento, si la misión es de su nivel y ya completó la anterior |
| POST | `/api/missions/attempts/:attemptId/finish` | Estudiante | Califica las respuestas y actualiza progreso y racha |
| POST | `/api/sync/attempts` | Estudiante | Sube los intentos jugados en el teléfono (hasta 50 por lote); repetir el lote no duplica nada |
| GET | `/api/teacher/me/students` | Docente | Estudiantes de sus salas |
| GET | `/api/coordinator/me/overview` | Coordinador | Resumen de su centro |
| GET | `/api/admin/overview` | Admin | Resumen global |
| GET | `/api/admin/users` | Admin | Lista de usuarios |
| GET | `/api/admin/centers/:centerId/overview` | Admin | Resumen de un centro |

**Nota:** los datos de un estudiante los puede ver él mismo, el docente de su sala, el coordinador de su centro y el admin.

La calificación, el límite de tiempo y las semillas los decide siempre el servidor. Un repaso paga la mitad de la misión, y cada repaso siguiente de la misma misión dentro de 24 horas paga la mitad del anterior, hasta un mínimo de 1 semilla (50, 25, 13, 6…). En las misiones con reloj, el tiempo se pausa mientras la app está en segundo plano (hasta 5 minutos por intento) y hay un potenciador "+30 s" que cuesta 500 semillas de la cuenta. Tienen que alcanzarle al empezar el intento y también al subirlo; si no, no se cobra y se califica con el tiempo normal. Las semillas del estudiante son lo ganado menos lo gastado. El login y los códigos de sala aceptan 10 intentos fallidos cada 15 minutos (el login los cuenta por cuenta y origen, y suma un tope más alto por cuenta); después responden `429`.

Al crear cuentas, el coordinador las crea en su propio centro. El admin indica `centerId`, que es obligatorio para docentes y coordinadores. Las contraseñas de estudiantes piden al menos 4 caracteres y las demás al menos 8.

Ejemplo de inicio de sesión:

```json
POST /api/auth/login/id
{
  "loginId": "docente.demo",
  "password": "profe2026"
}
```

```json
{
  "message": "Sesión iniciada correctamente",
  "status": "OK",
  "token": "<JWT_TOKEN>",
  "user": {
    "id": 4,
    "fullName": "Docente Demo",
    "email": null,
    "loginId": "docente.demo",
    "role": "teacher",
    "centerId": 1,
    "group": null
  }
}
```

### Roles

| Rol | Puede |
| --- | --- |
| `student` | Unirse a una sala, jugar misiones y ver su propio progreso |
| `teacher` | Ver a los estudiantes de sus salas |
| `coordinator` | Ver su centro educativo y crear cuentas de estudiantes y docentes |
| `admin` | Ver todo el sistema y crear cuentas de cualquier rol (equipo MindFlow) |

---

## App móvil

Se abre la carpeta `mobile/` en Android Studio, que usa JDK 21. La app pide Android 7.0 (API 24) o superior.

La URL de la API depende del tipo de build:

- **debug:** `http://10.0.2.2:3000/`, que desde el emulador apunta al backend local de la computadora.
- **release:** el backend desplegado en Railway.

Para probar contra el backend local basta con levantarlo con `pnpm run dev` y correr la app en el emulador.

El build release necesita la clave de firma del equipo: sin ella no compila, y nunca usa la de debug. Se genera con el flujo manual "Mobile signed release" de GitHub Actions; los pasos están en [mobile/docs/PRODUCTION_READINESS.md](mobile/docs/PRODUCTION_READINESS.md).


```md
La app incluye además estructura de persistencia y sincronización offline con:
- `data/local/`: base de datos local, DAO y almacenamiento de sesión.
- `data/offline/`: grabación de intentos pendientes y sincronización con el backend.
- `data/remote/`: cliente Retrofit, interceptores y manejo de errores.
- `data/session/`: token, tema y persistencia de sesión.

```

Tests unitarios, desde `mobile/`:

```bash
./gradlew testDebugUnitTest
```

---

## Landing

Está en `landing/`. Cómo correrla, publicarla y los detalles de marca están en [landing/README.md](landing/README.md).

La landing incluye además:

- `design/`: activos de marca, logotipos e identidad visual.
- `public/`: SEO, `robots.txt`, `sitemap.xml`, `og-image.png` y headers para Cloudflare.
- `scripts/`: preparación de assets y prerender.
- `src/test/`: pruebas de componentes y navegación.
- `wrangler.jsonc`: configuración de despliegue para Cloudflare Workers.

---

## Datos de prueba

`data.sql` crea un centro, una sala de Primaria alta con el código `NOVA123`, cinco misiones de prueba (tres de Primaria alta y una en cada nivel de secundaria, estas dos todavía sin preguntas) y estas cuentas:

| Rol | loginId | Contraseña |
| --- | --- | --- |
| Estudiante | `alumno.demo` | `1234` |
| Docente | `docente.demo` | `profe2026` |
| Coordinador | `coordinador.demo` | `coord2026` |
| Admin | `admin.demo` | `admin2026` |

El código `NOVA123` vence 30 días después de cargar los datos.

Estas credenciales son solo para desarrollo local.

---

## CI

GitHub Actions corre tres trabajos en cada push y en cada PR hacia `main`:

- **Backend:** `pnpm test`.
- **Móvil:** `./gradlew testDebugUnitTest`.
- **Landing:** que no haya fuentes con licencia en Git, `npm run test`, `npm run lint` y `npm run build`.

Un PR solo debería mergearse con los tres en verde.

---

## Flujo de trabajo

Hay una rama por área, y todos los PRs van hacia `main`:

| Rama | Para |
| --- | --- |
| `main` | Lo que está integrado y funcionando |
| `backend` | API y base de datos |
| `frontend/mobile` | App Android |
| `frontend/landing` | Landing |
| `docs/readme` | Documentación |

Antes de empezar, se actualiza la rama con `main`. Cuando el cambio está listo, se abre el PR hacia `main`. No se trabaja directamente sobre `main` ni se abren PRs de una rama hacia otra.

### Commits

```txt
tipo(alcance): descripción breve
```

```bash
git commit -m "feat(mobile): agregar racha en el inicio"
git commit -m "fix(backend): calcular la racha en la zona horaria del estudiante"
git commit -m "docs(readme): actualizar estructura del proyecto"
```

| Tipo | Uso |
| --- | --- |
| `feat` | Funcionalidad nueva |
| `fix` | Corrección de un error |
| `refactor` | Cambio interno sin cambiar el comportamiento |
| `docs` | Documentación |
| `test` | Tests |
| `style` | Formato |
| `perf` | Rendimiento |
| `ci` | GitHub Actions |
| `chore` | Mantenimiento |

### Qué no se sube

`node_modules/`, `.env`, `dist/`, `mobile/.gradle/`, `mobile/build/`, `mobile/app/build/`, `mobile/local.properties`, `.idea/` y `.vscode/`. Solo se sube `.env.example`.

---

## Próximos pasos

Lo pendiente está en los [issues](https://github.com/THEGABOALE/NOVA/issues), con prioridad y tipo.

Más adelante está prevista una versión web/PWA con uso sin conexión y la generación de material imprimible.

---

## Equipo

**NOVA** es desarrollado por el equipo **MindFlow** para el Hackathon Nicaragua 2026.
