# HANDOFF — rediseño (rama `feat/rediseno-react`)

## Hecho
- Fase 0: copia de la versión anterior en `legacy/` (sin `.env.local`). `legacy/index.html` abre y el timer corre (servido por HTTP).
- Fase 1: React + TS + Vite (`base: '/pomodoro/'`); fuera Supabase, Bootstrap, `.env.local` y docs obsoletas (copiadas en `legacy/`). `PRODUCT.md` y README nuevos.
- Fase 2: lógica pura en `src/lib/` (timer por timestamps, tareas, migración v1, historial, copias). 21 tests. Si el tramo venció hace más de 30 min sin que nadie mirara, se pausa en vez de encadenar.

## Siguiente
- Fase 3: vista pomodoro.

## Migraciones / pasos manuales
- Ninguna migración de BD. Nada publicado.
