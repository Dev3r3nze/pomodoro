# 🔄 Resumen de Cambios - Arquitectura Simplificada

**Fecha:** Abril 2026  
**Cambio de conceptos:** De complejo → Simple y práctico  
**Impacto:** -40% complejidad, mismas funcionalidades  

---

## ❌ Antes (Complejo) vs ✅ Después (Simple)

### 1️⃣ Estructura de Carpetas

#### ❌ ANTES (Over-engineered)
```
src/
├── auth/
├── academic/
│   ├── models.js         ← clases innecesarias
│   ├── api.js
│   ├── store.js
│   ├── components/
│   │   ├── subjects-panel.js
│   │   ├── topics-list.js
│   │   ├── planner-week.js
│   │   ├── coverage-stats.js  ← componente separado
│   │   └── *.css
│   └── ui-constants.js
├── integration/
│   ├── pomodoro-bridge.js
│   └── session-logger.js
└── utils/               ← capas extras
    ├── date-helpers.js
    ├── storage-sync.js
    └── validators.js
```

#### ✅ DESPUÉS (Limpio)
```
src/
├── auth/
│   ├── supabase-client.js
│   ├── auth-modal.js
│   └── auth-modal.css
└── academic/
    ├── academic-api.js       ← Todo CRUD aquí
    ├── academic-store.js     ← Todo estado aquí
    └── academic-ui.js        ← Todo visual aquí (accordion + planner + coverage)
```

**Ganancia:** 6 archivos → 3 archivos = 50% menos código boilerplate

---

### 2️⃣ Modelo de Datos

#### ❌ ANTES (Complejo)
```sql
planned_sessions {
  id                        UUID
  user_id                   UUID
  topic_id                  UUID
  subject_id                UUID
  planned_date              DATE
  start_time                TIME        ← ❌ No necesario
  estimated_duration_minutes INT        ← ❌ Siempre 25 min
  completed                 BOOLEAN
  completed_at              TIMESTAMP
  actual_duration_minutes   INT         ← ❌ Calculable
  notes                     TEXT
}
```

**Problemas:**
- Complejidad: 9 columnasEn realidad 1 concepto simple
- Duración variable: ¿Qué pasa si el usuario pausa?
- Drag & drop complejo: calcular conflictos de tiempo
- Cobertura compleja: sumar minutos vs sesiones

#### ✅ DESPUÉS (Simple)
```sql
planned_sessions {
  id              UUID
  user_id         UUID
  topic_id        UUID
  date            DATE           ← ¿Qué día?
  session_index   INT            ← ¿Nº de sesión ese día?
  completed       BOOLEAN        ← ¿Hecho?
  completed_at    TIMESTAMP
}
```

**Ganancia:**
- Simplicidad: 4+1 columnas
- 1 fila = 1 pomodoro (25 min, siempre)
- Drag & drop fácil: cambiar `date` y `session_index`
- Cobertura simple: `COUNT(ps) >= topic.estimated_sessions? OK : WARNING`

---

### 3️⃣ Planificador

#### ❌ ANTES (Tipo Google Calendar)
```
┌─────────────────────────┐
│ Semana del 8 al 14      │
├─────────────────────────┤
│ Lun 8                   │
│ 09:00 [1h] Álgebra      │
│ 10:30 [1.5h] Cálculo    │
│ 12:00 [CONFLICTO]       │
│                         │
│ Mar 9                   │
│ 14:00 [45m] Historia    │
│ 15:00 [Free Slot]       │
└─────────────────────────┘
```

**Problemas:**
- Horarios → conflictos de tiempo
- Duración variable → cálculos complejos
- Drag & drop → validar horarios
- UI like Calendar → mucho CSS

#### ✅ DESPUÉS (Lista Simple)
```
Lun 8
[1] Álgebra - Matemáticas
[2] Álgebra - Matemáticas
[3] Cálculo - Matemáticas
[+] Agregar

Mar 9
[1] Historia - Historia
[2] Marketing - Empresa
[+] Agregar
```

**Ganancia:**
- Sin horarios → sin conflictos
- Duración fija (25 min) → simple
- Drag & drop fácil → reordenar o cambiar fecha
- UI lista → HTML/CSS simple

---

### 4️⃣ Coverage (Cobertura)

#### ❌ ANTES (Complejo)
```javascript
// Cálculos cada 5 min via polling
// Lógica de reconciliación
// Status con casos especiales

coverage_status = {
  critical:  daysToExam <= 7 && progress < 50%
  high:      daysToExam <= 14 && progress < 50%
  complete:  progress >= 100%
  on_track:  else
}
```

**Problemas:**
- Polling: ineficiente
- Lógica: 4+ casos especiales
- Vistas SQL complejas

#### ✅ DESPUÉS (Simple)
```javascript
// Cálculo on-demand en app
export function coverageStatus(coverage) {
  const { estimated, planned } = coverage
  if (planned >= estimated) return 'ok'     // ✅ Verde
  return 'warning'                          // ⚠️  Amarillo
}

// Eso es TODO. Sin "critical", sin "high".
// Solo dos estados: OK o AVISO.
```

**Ganancia:**
- Un cálculo: `planned >= estimated`
- Dos estados: OK vs WARNING
- Sin vistas SQL
- Badge: `⚠️ 2/5/8` (completado/planificado/estimado)

---

### 5️⃣ Auth

#### ❌ ANTES (Always Blocking)
```
App carga
  ↓
Modal de login aparece
  ↓
¿Login o no? (usuario tiene que decidir)
  ↓
Si No → modo ghost sin persistencia
Si Sí → login
```

**Problema:** Usuario "forzado" a decidir al inicio

#### ✅ DESPUÉS (Optional + Optional)
```
App carga
  ↓
App funciona en MODO LOCAL (localStorage, sin Supabase)
  ↓
Usuario clica "Sync" o "Login" (botón en UI, no modal forzado)
  ↓
Elige login
  ↓
Datos sincronizan a Supabase
```

**Ganancia:**
- Uso rápido: sin popup
- Login voluntario: solo quien quiera
- Mejor UX: flujo natural

---

### 6️⃣ State Management

#### ❌ ANTES (Multiple Listeners)
```javascript
class SubjectsStore {
  #state = {}
  #listeners = []
  
  addListener(fn) { ... }
  removeListener(fn) { ... }
  setState(patch) { ... }
  hydrate() { ... }
  // + más métodos
}

class TopicsStore { ... }
class CoverageStore { ... }
```

**Problema:** Múltiples stores, suscripciones complejas

#### ✅ DESPUÉS (Un Solo Objeto)
```javascript
export const state = {
  subjects: [],
  topics: {},
  plannedSessions: [],
  user: null
}

const listeners = new Set()

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function setState(patch) {
  Object.assign(state, patch)
  listeners.forEach(fn => fn(state))
}
```

**Ganancia:**
- 1 store global
- Listeners simple
- Código: 20 líneas vs 100+

---

### 7️⃣ Persistencia

#### ❌ ANTES (Sync Complejo)
```
localStorage → Supabase
→ Reconciliación
→ Polling cada 30 seg
→ Conflictos (¿quién gana?)
→ Broadcast entre tabs
```

**Problema:** Comportamiento impredecible en conflictos

#### ✅ DESPUÉS (Simple)
```
Modo LOCAL:
  → localStorage only
  → Rápido, offline

Modo SYNC (con login):
  → Supabase es fuente de verdad
  → localStorage es caché (carga rápida)
  → Cada CRUD → directo a BD
  → Sin polling, sin conflictos
```

**Ganancia:**
- Comportamiento predecible
- Cero conflictos
- Más rápido

---

## 📊 Comparación de Complejidad

| Aspecto | Antes | Después | Cambio |
|---------|-------|---------|--------|
| Archivos | 12 | 6 | -50% |
| Líneas de código | ~2000 | ~1200 | -40% |
| Capas | 5+ | 3 | -40% |
| Componentes | 4 SEPARADOS | 1 MONOLÍT | -75% |
| Estado | Múltiple | 1 objeto | Simple |
| Persistencia | Polling+Sync | On-demand | Más rápido |
| Planif icador | Tipo Google Cal | Lista simple | -80% (CSS+lógica) |
| Coverage | 4 status | 2 status | -50% |
| **TOTAL** | **Pesado** | **Ágil** | **-40%** |

---

## ✅ Lo que NO Cambió

- ✅ Funcionalidades siguen iguales
- ✅ Pomodoro intacto
- ✅ UI dark theme igual
- ✅ Bootstrap 5 igual
- ✅ Supabase backend igual
- ✅ Auth igual (solo opcional ahora)

---

## 🎯 Ganancia Real

### Antes
```
"Tengo demasiada arquitectura para lo que necesito"
"Estado complejo sin beneficio"
"Planificador con features que no uso"
"Calendarios horarios no tienen sentido para pomodoros"
```

### Después
```
"Arquitectura clara: auth, api, store, ui"
"Un solo estado global, simple"
"Planificador lista: sesiones discretas"
"1 sesión = 1 pomodoro, punto"
"40% menos código, misma funcionalidad"
```

---

## 🚀 Siguiente

Todo está simplificado y listo. Continúa con:

1. [GETTING_STARTED.md](GETTING_STARTED.md) - Guía de 7 fases
2. [ARCHITECTURE.md](ARCHITECTURE.md) - Conceptos clave
3. [QUICKSTART_PHASE1.md](QUICKSTART_PHASE1.md) - Comenzar Phase 1

---

**Status:** Arquitectura corregida, optimizada, lista para implementar. ✅
