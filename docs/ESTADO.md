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

Hay tres PR abiertos. Se mergean en este orden:

1. **`docs/estado`** ([PR #126](https://github.com/THEGABOALE/NOVA/pull/126)). Este archivo, la guía de trabajo y el README corregido.
2. **`fix/backend-dependencias-y-reglas`** ([PR #127](https://github.com/THEGABOALE/NOVA/pull/127)). Dependencias del backend al día, y reglas de misiones incompletas y de inicio de sesión. Conviene mergearlo antes de reactivar Railway.
3. **`frontend/mobile`** ([PR #88](https://github.com/THEGABOALE/NOVA/pull/88)). No perder una misión si Android cierra la app, panel docente real, firma de release y pruebas en emulador. Ya incluye `main` y se recorrió en un emulador; falta un teléfono real. Al mergearla hay que actualizar lo que este archivo y el README dicen del panel docente y de la firma.

**`feature/sopa-de-letras`** (2 commits, sin PR) viene después. El juego se ve y compila, pero **no se debe mergear todavía**:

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

Cada issue tiene una prioridad (crítica, alta, media o baja) y un tipo (error, mejora, documentación o contenido); el área va al inicio del título. Están repartidos en dos milestones: [Próxima versión y Más adelante](https://github.com/THEGABOALE/NOVA/milestones).

**Empezar por estos tres**

- [#105](https://github.com/THEGABOALE/NOVA/issues/105) Volver a poner en línea el backend
- [#106](https://github.com/THEGABOALE/NOVA/issues/106) Preparar una base nueva con roles, niveles y un primer administrador
- [#104](https://github.com/THEGABOALE/NOVA/issues/104) No perder una misión si se cierra la app o falla el guardado (lo resuelve el PR #88)

**Próxima versión**

- [#107](https://github.com/THEGABOALE/NOVA/issues/107) Crear centros, salas y códigos sin entrar a la base
- [#108](https://github.com/THEGABOALE/NOVA/issues/108) Cambiar contraseñas, desactivar cuentas y trasladar estudiantes
- [#109](https://github.com/THEGABOALE/NOVA/issues/109) Registrar el correo de cada cuenta para entrar con Google
- [#110](https://github.com/THEGABOALE/NOVA/issues/110) Agregar preguntas a las misiones de secundaria
- [#39](https://github.com/THEGABOALE/NOVA/issues/39) Mostrar al docente los datos reales de su sala (lo resuelve el PR #88)
- [#111](https://github.com/THEGABOALE/NOVA/issues/111) Generar una versión firmada para instalar
- [#112](https://github.com/THEGABOALE/NOVA/issues/112) Publicar privacidad, términos y ayuda
- [#113](https://github.com/THEGABOALE/NOVA/issues/113) Terminar la sopa de letras
- [#114](https://github.com/THEGABOALE/NOVA/issues/114) Probar en teléfono y tablet reales, con lector de pantalla y letra grande
- [#115](https://github.com/THEGABOALE/NOVA/issues/115) Corregir los promedios que ven docentes y coordinadores
- [#116](https://github.com/THEGABOALE/NOVA/issues/116) Probar las migraciones con una base real en cada PR
- [#117](https://github.com/THEGABOALE/NOVA/issues/117) Exigir PR y pruebas en verde para cambiar main
- [#118](https://github.com/THEGABOALE/NOVA/issues/118) Mostrar misiones reales en la portada de la landing

**Más adelante**

- [#40](https://github.com/THEGABOALE/NOVA/issues/40) Dar una pantalla propia al coordinador y al administrador
- [#119](https://github.com/THEGABOALE/NOVA/issues/119) Impedir que se publique una misión incompleta
- [#120](https://github.com/THEGABOALE/NOVA/issues/120) Dar a docentes e instituciones una forma clara de pedir NOVA
- [#121](https://github.com/THEGABOALE/NOVA/issues/121) Reemplazar el recuadro de Zafiro por su dibujo
- [#122](https://github.com/THEGABOALE/NOVA/issues/122) Recibir un aviso cuando la app falla
- [#123](https://github.com/THEGABOALE/NOVA/issues/123) Unificar la letra y la forma de hablar
- [#124](https://github.com/THEGABOALE/NOVA/issues/124) Mantener la racha cuando el estudiante cambia de zona horaria
- [#125](https://github.com/THEGABOALE/NOVA/issues/125) Quitar lo que ya no se usa
