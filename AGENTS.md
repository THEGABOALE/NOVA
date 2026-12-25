# Guía para trabajar en NOVA

Lee primero [docs/ESTADO.md](docs/ESTADO.md): qué funciona, qué está a medias, qué ramas hay y qué se decidió. Lo pendiente está en los [issues](https://github.com/THEGABOALE/NOVA/issues).

## Estructura

```txt
backend/   API en Node + Express + PostgreSQL
           routes → controllers → services (reglas puras) → repositories (SQL)
           src/database/migrations/   cambios de la base, en orden de fecha
mobile/    App Android en Kotlin + Compose
           app/src/main/java/com/mindflow/nova/ui     pantallas y ViewModels
           app/src/main/java/com/mindflow/nova/data   API, Room, sesión y modo sin conexión
landing/   Página pública en React + Vite + Tailwind (ver landing/README.md)
docs/      ESTADO.md
```

## Correr y probar

**Backend** (Node 22 o superior, pnpm y PostgreSQL). Desde `backend/`, con `.env` copiado de `.env.example`:

```bash
pnpm install
psql -U postgres -d mindflow_db -f src/database/schema.sql   # borra y recrea todo: solo en local
psql -U postgres -d mindflow_db -f src/database/data.sql     # datos de prueba
pnpm run dev                                                 # http://localhost:3000
pnpm test
```

**App** (JDK 21 y SDK de Android). Desde `mobile/`; en Windows, `.\gradlew.bat`:

```bash
./gradlew testDebugUnitTest
./gradlew assembleDebug        # en el emulador usa el backend local
```

**Landing.** Desde `landing/`:

```bash
npm install
npm run dev                    # http://localhost:5173
npm run test && npm run lint && npm run build
```

Los tests del backend usan una base simulada: una migración nueva se prueba a mano contra un PostgreSQL local, con datos y sin datos.

## Reglas

- **Ramas:** `backend`, `frontend/mobile`, `frontend/landing`, `docs/...` o `feature/...`. Se actualizan con `main` antes de empezar.
- **PR:** siempre hacia `main`, nunca de una rama a otra, y con la CI en verde. Mergea una persona del equipo.
- **Capturas de los PR:** van en la rama `capturas-pr`, que nunca se mergea, y se enlazan por commit.
- **Nadie hace push a `main`.** Nunca `git push --force`.
- **No toques la rama de otra persona** sin su permiso: ni commits, ni rebase, ni borrarla.
- **Commits:** `tipo(alcance): descripción` en español y en minúscula, como `fix(mobile): conservar la sesión al girar`. Tipos: `feat`, `fix`, `refactor`, `docs`, `test`, `style`, `perf`, `ci`, `chore`.
- **Sin firmas de IA** ni `Co-Authored-By` en commits y PR.
- **Ninguna clave en el código**, los issues ni los PR: ni contraseñas, ni `.env`, ni claves de firma. El repositorio es público y la app la usan menores: tampoco datos personales.
- **Vulnerabilidades:** se avisan en privado al dueño del repositorio, no en un issue.
- **Migraciones:** archivo nuevo con fecha. Nunca se edita una ya aplicada.
- **No agregues fuentes** a `landing/public/fonts/`: Agenor Neue tiene licencia y no puede estar en Git.
- Si un cambio modifica lo que dice `docs/ESTADO.md`, actualízalo en el mismo PR.
