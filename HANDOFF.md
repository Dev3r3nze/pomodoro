# HANDOFF — rediseño (rama `feat/rediseno-react`)

## Hecho
- Fase 0: copia de la versión anterior en `legacy/` (sin `.env.local`). `legacy/index.html` abre y el timer corre (servido por HTTP).
- Fase 1: React + TS + Vite (`base: '/pomodoro/'`); fuera Supabase, Bootstrap, `.env.local` y docs obsoletas (copiadas en `legacy/`). `PRODUCT.md` y README nuevos.
- Fase 2: lógica pura en `src/lib/` (timer por timestamps, tareas, migración v1, historial, copias). 21 tests. Si el tramo venció hace más de 30 min sin que nadie mirara, se pausa en vez de encadenar.
- Fase 3: vista pomodoro (timer, tareas de hoy, resumen, fondo en IndexedDB). Probado en navegador a 1440x900 y 375x812: migración v1, iniciar/pausar/espacio, completar tramo (forzando `endsAt`), recargar, terminar.
- Fase 4: panel plegable con calendario, tareas por día, traer a hoy, exportar/importar y aviso opcional. Probado en navegador (descarga y permiso de notificación simulados).
- Fase 5: botón de Spotify (iframe montado al plegar), animaciones con `motion` y CSS, reduced-motion, móvil a 375 px. 22 tests.

## Siguiente
- Fase 6: verificación final y workflow de Pages.

## Migraciones / pasos manuales
- Ninguna migración de BD. Nada publicado.
