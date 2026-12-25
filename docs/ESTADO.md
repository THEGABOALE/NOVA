# Estado de NOVA

Foto del proyecto al **24 de diciembre de 2026**, comprobada contra el código de `main` (`3432ca5`) y de todas las ramas. Si algo de aquí no coincide con el código, manda el código: corrige este archivo en el mismo PR.

## Qué es

NOVA es una app para que estudiantes de primaria alta y secundaria refuercen la asignatura Derechos y Dignidad de la Mujer con misiones cortas y minijuegos. La hace el equipo MindFlow. El centro educativo crea las cuentas, el docente da el código de su sala y el estudiante juega con o sin conexión.

| Parte | Tecnología | Dónde corre | Estado |
| --- | --- | --- | --- |
| `backend/` | Node 22, Express 5, PostgreSQL, Redis opcional | Railway | **Fuera de servicio** (ver abajo) |
| `mobile/` | Kotlin, Jetpack Compose, Room | Android 7.0 o superior | Sin versión publicada: se instala desde Android Studio |
| `landing/` | React 19, Vite, Tailwind 4 | Cloudflare Workers | En línea en [novamindflow.com](https://novamindflow.com) |

**Backend caído.** La URL que usa la app en release responde `404 Application not found`, y GitHub marca inactivos los dos despliegues de Railway desde el 6 y el 16 de diciembre. Hasta reactivarlo, la app solo funciona contra un backend local.

## Qué funciona

**Funciona de verdad**

- Inicio de sesión con ID, unirse a una sala con código, ruta de misiones, progreso, perfil y modo oscuro.
- Jugar sin conexión: el resultado se guarda en el teléfono y se sube al volver la red. El servidor lo vuelve a calificar y no lo duplica.
- Semillas, plumas (vidas), racha diaria, pausa del reloj y potenciador de "+30 s".
- Migraciones automáticas de la base antes de cada despliegue.
- La landing completa, con página 404 propia.

**A medias**

- **Inicio de sesión con Google:** está programado, pero ninguna parte del sistema registra el correo de una cuenta. Hoy hay que escribirlo a mano en la base.
- **Contenido:** solo primaria alta se puede jugar (3 misiones). Las 2 misiones de secundaria existen, pero no tienen preguntas.
- **Base nueva:** las migraciones crean las tablas vacías, sin roles, niveles ni un primer administrador. Los datos iniciales solo están en `data.sql`, que es para desarrollo.
- **Alta de un centro:** no hay forma de crear centros, salas ni códigos sin entrar a la base. Tampoco de cambiar una contraseña, desactivar una cuenta o trasladar a un estudiante.
- **Zafiro:** la app muestra un recuadro con su nombre; falta el dibujo.
- **Pie de la landing:** Privacidad, Términos, Accesibilidad, FAQ, Soporte y las páginas por público aparecen sin enlace.

**Usa datos de ejemplo**

- El panel docente de `main` es ficticio (`TeacherMockData.kt`). En `frontend/mobile` ya usa los datos reales.
- La vista previa de la portada de la landing muestra misiones que no existen en la app.

## Minijuegos

| Minijuego | Estado |
| --- | --- |
| Opción múltiple | Hecho |
| Verdadero o falso | Hecho |
| Relacionar conceptos, con reloj | Hecho |
| Sopa de letras | En la rama `feature/sopa-de-letras`, sin terminar |

No hay otros empezados.

## Roles

| Rol | En el backend | En la app |
| --- | --- | --- |
| Estudiante | Completo | Completo |
| Docente | Ve sus salas, estudiantes y promedios. Una sala por año | En `main`, datos de ejemplo; en `frontend/mobile`, datos reales |
| Coordinador | Resumen de su centro; crea estudiantes y docentes | Sin pantalla: solo puede cerrar sesión |
| Administrador | Resumen global, lista de usuarios; crea cuentas de cualquier rol | Sin pantalla: solo puede cerrar sesión |

También existe el rol `validator` en la base, sin ninguna función.

## Ramas sin mergear

En este orden:

1. **`frontend/mobile`** ([PR #88](https://github.com/THEGABOALE/NOVA/pull/88), en borrador, 8 commits). No perder una misión si Android cierra la app, panel docente real, firma de release y pruebas en emulador. No tiene conflictos con `main` y su CI está en verde. Antes de mergear: actualizarla con `main` y probarla en un teléfono real.
2. **`feature/sopa-de-letras`** (2 commits, sin PR). El juego se ve y compila, pero **no se debe mergear todavía**:
   - Su migración termina con una línea `git add ...` que no es SQL. Falla siempre y detendría el despliegue del backend.
   - La migración da por hecho que existe la misión 4. En una base sin datos demo falla, y con ellos esa misión es de opción múltiple.
   - Al terminar no guarda el resultado: ni semillas, ni progreso, ni racha.
   - Las palabras están fijas en la app, no se piden al servidor.
   - No tiene pruebas y choca con `frontend/mobile` en `LessonContent.kt`.

`railway/fix-deploy-e746e9` no aporta nada: su cambio ya está en `main`. `backend`, `docs/readme` y `frontend/landing` están mergeadas por completo.

## Decisiones tomadas

- **Primero sin conexión.** Todo intento se guarda en el teléfono y se sube con `POST /api/sync/attempts`. El servidor decide la nota y las semillas.
- **Es práctica formativa.** El contenido descargado incluye las respuestas, así que los resultados no sirven como examen ni calificación.
- **Las cuentas las crea la institución.** El código de sala matricula, no registra.
- **Una sala por docente y año** (`UNIQUE (teacher_id, school_year)`). Si cambia, el panel docente ya sabe mostrar varias.
- **La racha premia practicar:** cuenta terminar una misión, aunque se pierda.
- **App Android nativa.** No hay versión web o PWA empezada.
- **La base solo cambia con migraciones** nuevas en `backend/src/database/migrations/`. Una ya aplicada no se edita.
- **Agenor Neue no va al repositorio.** Es una fuente con licencia y se descarga solo en el build de producción de la landing.

## Cómo publicar

- **Backend:** Railway publica al mergear a `main`. Antes corre `npm run db:migrate`; si una migración falla, no despliega. Necesita `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` y `GOOGLE_CLIENT_ID`. Hoy hay que reactivar el servicio primero.
- **Landing:** Cloudflare publica al mergear a `main`. Las demás ramas generan una vista previa. Detalles en [landing/README.md](../landing/README.md).
- **App:** en `main`, el build release se firma con la clave de debug y solo sirve para pruebas. El PR #88 agrega el flujo "Mobile signed release", que necesita la clave de firma del equipo; los pasos están en `mobile/docs/PRODUCTION_READINESS.md` de esa rama. Todavía no se publicó en Play Store.

## Pendiente

Todo está en los [issues](https://github.com/THEGABOALE/NOVA/issues), con prioridad, tipo y área.
