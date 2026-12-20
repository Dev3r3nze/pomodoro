# HANDOFF — rediseño (rama `feat/rediseno-react`)

**Estado: fases 0-6 completas. Sin push, sin merge, NO publicado.** Producción sigue sirviendo la versión anterior desde `main`.

## Hecho
- Fase 0: copia de la versión anterior en `legacy/` (sin `.env.local`). Abre y el timer corre (servido por HTTP).
- Fase 1: React + TS + Vite (`base: '/pomodoro/'`); fuera Supabase, Bootstrap, `.env.local` y docs obsoletas. `PRODUCT.md` y README.
- Fase 2: lógica en `src/lib/` con tests. Si un tramo venció hace más de 30 min sin que nadie mirara, se pausa en vez de encadenar.
- Fase 3: vista pomodoro, resumen, fondo en IndexedDB.
- Fase 4: panel con calendario, tareas por día, traer a hoy, exportar/importar, aviso opcional.
- Fase 5: Spotify plegable, animaciones, reduced-motion, móvil 375 px.
- Fase 6: flujos probados en navegador (dev y `vite preview`) y workflow `.github/workflows/deploy.yml`.

- Ajustes tras la revisión de Hugo: tarjeta centrada sin oscurecer el fondo, planificador como hoja inferior en vertical, jerarquía de tareas, borde del editor sin recortar, microinteracciones y partículas (`src/lib/particles.ts`).

## No probado
- Fluidez real de las animaciones: el navegador de pruebas va a pocos fps.
- Que el sonido y la música se oigan; que la música siga al plegar (solo se comprobó que el iframe sigue montado).
- Notificación real del sistema (permiso simulado) y pantalla completa.
- Firefox, Safari y móvil físico (375 px solo emulado).
- El workflow: nunca se ha ejecutado en GitHub.

## Para publicar (Hugo)
1. Revisar la rama.
2. En GitHub con la cuenta `Dev3r3nze`: repo → Settings → Pages → Build and deployment → Source → **GitHub Actions**.
3. Push de la rama y merge a `main` con una cuenta con permisos de escritura. Si se hace el merge antes del paso 2, Pages serviría el código sin compilar (página en blanco).
4. Comprobar https://dev3r3nze.github.io/pomodoro/ tras el workflow.

## Notas
- Migraciones de BD: ninguna. Los datos del navegador (`pomodoro.tasks.v1`, `customBackground`) se migran solos; la sesión en curso de la versión anterior no se recupera.
- `.env.local` sigue en el historial de git (claves de un proyecto Supabase ya eliminado).
