# 🏗️ Arquitectura - Pomodoro + Gestor de Estudios

**Objetivo:** Extender Pomodoro para gestionar asignaturas, temas y sesiones de estudio con Supabase como backend, manteniendo la UI actual intacta.

---

## 📐 Visión General

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (SPA)                      │
├──────────────────────┬──────────────────────────────────┤
│   Auth Modal         │    Main App (Router)             │
│   - Login            │  ┌─────────┬──────────┐          │
│   - Register         │  │ Panel    │ Panel    │          │
│   - Session          │  │ Académico│Pomodoro  │          │
│                      │  └─────────┴──────────┘          │
├──────────────────────┴──────────────────────────────────┤
│              Local State + Cache (localStorage)          │
│          (sync fallback si Supabase no disponible)      │
├──────────────────────────────────────────────────────────┤
│                    SUPABASE (Backend)                    │
│  ┌─────────┬─────────┬──────────┬──────────┬──────────┐ │
│  │ Auth    │ Users   │ Subjects │ Topics   │ Sessions │ │
│  │ (JWT)   │ (meta)  │ (asigs)  │ (temas)  │ (plan)   │ │
│  └─────────┴─────────┴──────────┴──────────┴──────────┘ │
│             PostgreSQL + Real-time Updates              │
└──────────────────────────────────────────────────────────┘
```

---

## 🗂️ Estructura de Carpetas

> Simplificada. Sin separación de capas innecesaria: cada módulo tiene lo suyo en un solo archivo.

```
pomodoro/
├── index.html                    # Entry point (sin cambios mayores)
├── app.js                        # Lógica Pomodoro (sin cambios, se añaden hooks al final)
├── global.css                    # Estilos base (sin cambios)
├── academic.css                  # Estilos nuevos del módulo académico
│
├── src/
│   ├── auth/
│   │   ├── supabase-client.js    # Configuración Supabase + auth helpers
│   │   ├── auth-modal.js         # Modal de login/register (opcional, ver nota)
│   │   └── auth-modal.css        # Estilos del modal
│   │
│   └── academic/
│       ├── academic-api.js       # Llamadas a Supabase (CRUD pure functions)
│       ├── academic-store.js     # Estado + lógica de negocio (coverage, etc.)
│       └── academic-ui.js        # Render + eventos del panel académico
│
├── config/
│   └── supabase.env.example
│
├── sounds/
│   └── interval-end.wav
└── icon.ico
```

**Regla:** si necesitas algo de un módulo, lo importas directamente. Sin capas intermedias.

---

## 🔑 Conceptos Clave

### 1. **Auth Layer** (Opcional, no bloqueante)
- La app funciona en modo local sin login
- Login desbloquea persistencia en Supabase
- Modal de login/register solo cuando el usuario lo pide (botón en UI)
- JWT token en localStorage; si no hay sesión, todo persiste solo en localStorage

### 2. **Academic Scope** (Nuevo módulo)
- **Subjects**: Asignaturas con deadline y color visual
- **Topics**: Temas dentro de asignatura con sesiones estimadas (`estimated_sessions`)
- **PlannedSessions**: 1 fila = 1 pomodoro planificado para un día concreto
- Relación 1:N:N → Subject > Topic > PlannedSession

> ⚠️ **El planificador NO gestiona horas ni duración.** Solo: ¿qué tema? ¿qué día? ¿completado?

### 3. **Pomodoro Bridge** (Integración mínima)
- Cuando inicia pomodoro desde planificador → auto-asigna tema activo
- Cuando completa pomodoro → crea SessionLog + marca PlannedSession como completada
- Añade hooks al final de `app.js` — no toca la lógica del timer

### 4. **State Management** (Un solo objeto, plano)
```javascript
// En academic-store.js
export const state = {
  user: null,           // null = modo local
  subjects: [],
  topics: {},           // { [subjectId]: [...] }
  plannedSessions: [],  // para la semana visible
  activeTopicId: null,  // para integración con pomodoro
}

const listeners = []
export const subscribe = fn => listeners.push(fn)
export const notify = () => listeners.forEach(fn => fn(state))
```

### 5. **Persistencia** (Dos modos claros)
- **Modo local**: localStorage, sin Supabase
- **Modo sync** (con login): Supabase es fuente de verdad, localStorage como caché de carga rápida
- Sin polling, sin reconciliación compleja: cada operación CRUD va directo a Supabase

---

## 🎨 Componentes UI Mínimos

### A. Auth Modal (Overlay)
```
┌─────────────────────────┐
│ X  Kaizenith Focus    │
├─────────────────────────┤
│ 📧 Email                │
│ [____________________]  │
│                         │
│ 🔐 Contraseña           │
│ [____________________]  │
│                         │
│ [ ] Recuérdame          │
│                         │
│ [Entrar]  [Registrarse] │
│                         │
│ © 2026                  │
└─────────────────────────┘
```

### B. Panel Académico (sustituye left-panel en modo estudio)
```
┌──────────────────────────────┐
│ 📚 Asignaturas  [+ Nueva]    │
├──────────────────────────────┤
│ ▼ 🟣 Matemáticas             │
│     📅 15 Abr · 8d           │
│     ⬜⬜⬛⬛⬛⬛⬛⬛  2/8 ⚠️     │  ← progress bar simple
│     ↳ Álgebra    2 sesiones  │
│     ↳ Vectores   3 sesiones  │
│     ↳ Cálculo    3 sesiones  │
│                              │
│ ▼ 🟢 Historia                │
│     📅 22 Abr · 15d          │
│     ⬛⬛⬛⬛⬛  5/5 ✅         │
└──────────────────────────────┘
```

### C. Planificador Semanal (lista por día)
```
┌──────────────────────────────────────┐
│ Sem. 7-13 Abr    ⬅  Hoy  ➜         │
├──────────────────────────────────────┤
│ Jueves 10 Abr                        │
│  [1] 🟣 Mat - Álgebra Lineal         │
│  [2] 🟣 Mat - Álgebra Lineal         │
│  [3] 🟢 His - Rev. Francesa          │
│  [+] Añadir sesión                   │
│                                      │
│ Sábado 12 Abr                        │
│  [1] 🟣 Mat - Vectores               │
│  [2] 🟣 Mat - Vectores               │
│  [+] Añadir sesión                   │
└──────────────────────────────────────┘
```

> NO hay horas. NO hay duración. Solo: qué día, qué tema, cuántas sesiones (pomodoros).

### D. Coverage (dentro del panel de asignaturas)
```
Matemáticas  2/8 planificadas  ⚠️ faltan 6
Historia     5/5 planificadas  ✅ cubierta
```

Solo tres números: `estimated`, `planned`, `completed`. Nada más.

---

## 🔄 Flujos Principales

### Flujo 1: Primer uso (sin login)
```
1. Usuario llega a app
2. Ve Pomodoro normal (modo local)
3. Puede activar el panel académico sin autenticarse
4. Todo se guarda en localStorage
5. Hay botón opcional "☁ Activar sync" → abre modal de auth
6. Tras login: datos locales se migran a Supabase
```

### Flujo 2: Crear Asignatura + Temas
```
Usuario → Click "+Asignatura"
        → Modal: nombre, fecha examen, color
        → Crea Subject en Supabase
        → Aparece en lista
        
Usuario → Click → Tema en Asignatura
        → Ver/Editar temas
        → Agregar: nombre, sesiones estimadas
        → Crea Topic en Supabase
        → Se refleja en planificador
```

### Flujo 3: Planificar Sesiones
```
Usuario → Abre vista de planificador (tab o botón en right-panel)
        → Ve días de la semana con sesiones ya asignadas
        → Click "+" en un día → selecciona asignatura + tema
        → Se crea PlannedSession { topic_id, date, session_index }
        → Aparece en la lista del día
        
Usuario → Hace Pomodoro
        → Panel muestra tema activo del planificador
        → Al completar → crea SessionLog → marca PlannedSession.completed
```

### Flujo 4: Verificar Cobertura
```
Cálculo bajo demanda (sin polling):
  estimated = SUM(topic.estimated_sessions) por asignatura
  planned   = COUNT(planned_sessions) con esa asignatura
  completed = COUNT(planned_sessions WHERE completed = true)

Indicador:
  planned >= estimated     → ✅ Cubierta
  planned < estimated      → ⚠️ Faltan N sesiones
  days_to_exam < needed    → 🔴 Riesgo

Se recalcula al cargar la vista y al añadir/completar sesiones.
```

---

## 🗄️ Estructura de Datos (SQL)

```sql
-- Users (managed by Supabase Auth, traemos metadata)
users {
  id: uuid (PK)
  email: string
  created_at: timestamp
  metadata: json { theme, preferences }
}

-- Subjects (Asignaturas)
subjects {
  id: uuid (PK)
  user_id: uuid (FK) → users
  name: string
  color: string (#7c5cff, #00d4ff, etc.)
  exam_date: date
  recommended_close_date: date
  priority: int (1-5)
  created_at: timestamp
  updated_at: timestamp
}

-- Topics (Temas)
topics {
  id: uuid (PK)
  subject_id: uuid (FK) → subjects
  name: string
  estimated_sessions: int
  notes: text
  status: enum (pending | in_progress | completed)
  created_at: timestamp
  updated_at: timestamp
}

-- PlannedSessions (1 fila = 1 pomodoro planificado)
planned_sessions {
  id: uuid (PK)
  topic_id: uuid (FK) → topics
  user_id: uuid (FK) → users
  date: date             -- día al que pertenece
  session_index: int     -- orden dentro del día (1, 2, 3...)
  completed: boolean
  created_at: timestamp
}

-- Sin start_time. Sin duration_minutes. El pomodoro siempre dura 25 min.

-- SessionLogs (Registro de pomodoros completados)
session_logs {
  id: uuid (PK)
  user_id: uuid (FK) → users
  topic_id: uuid (FK) → topics
  planned_session_id: uuid (FK, nullable) → planned_sessions
  duration_minutes: int
  completed_at: timestamp
  notes: text
  created_at: timestamp
}
```

Índices recomendados:
```sql
CREATE INDEX idx_subjects_user ON subjects(user_id);
CREATE INDEX idx_topics_subject ON topics(subject_id);
CREATE INDEX idx_planned_sessions_user ON planned_sessions(user_id, planned_date);
CREATE INDEX idx_session_logs_user ON session_logs(user_id, completed_at);
```

---

## 🔐 Seguridad (RLS - Row Level Security)

```sql
-- Solo users ven sus propios datos
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own subjects"
  ON subjects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subjects"
  ON subjects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Similar para topics, planned_sessions, session_logs
```

---

## 🚀 Variables de Entorno

```env
# .env (o config/supabase.env)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_NAME=Kaizenith Focus
VITE_API_TIMEOUT=5000
VITE_SYNC_INTERVAL=30000  # 30 seg
```

---

## 💡 Decisiones de Diseño

| Aspecto | Decisión | Por qué |
|--------|----------|--------|
| **State Management** | Simple object + listeners | Redux es overkill para app personal |
| **Routing** | Manual (mostrar/ocultar divs) | No necesitamos SPA completo, hash routing es simple |
| **UI Framework** | Bootstrap sigue | Consistencia con Pomodoro actual |
| **Real-time** | Polling + Supabase realtime | Fallback a polling si realtime falla |
| **Offline** | localStorage caché local | Poder seguir viendo/editando sin net |
| **Auth** | Email + password (Supabase) | Simple, no requiere OAuth |
| **DB** | PostgreSQL Supabase | Suficiente para app personal, escalable |

---

## ⚠️ Consideraciones Importantes

1. **No rompemos Pomodoro actual**
   - Cambios en `app.js` serán solo adiciones (listeners, hooks)
   - `global.css` se extiende, no se reemplaza
   - `index.html` agrega nuevos divs pero estructura igual

2. **Offline-first**
   - Si Supabase cae, app sigue funcionando con caché local
   - Reconciliación automática al volver online

3. **Migración de datos actuales**
   - Pomodoro local seguirá existiendo
   - Al hacer login, queda opción de importar tareas antiguas (después)

4. **Performance**
   - Lazy load de módulos académicos solo si user logueado
   - No cargar CSS de academic components si no autenticado

---

## 📋 Checklist de Implementación

- [ ] Phase 1: Setup Supabase + Auth
- [ ] Phase 2: Modelos y API académica
- [ ] Phase 3: CRUD UI para asignaturas/temas
- [ ] Phase 4: Planificador visual
- [ ] Phase 5: Coverage tracking
- [ ] Phase 6: Pomodoro bridge
- [ ] Phase 7: Refinamientos y optimizaciones

---

**Siguiente:** Ver [DATABASE.md](DATABASE.md) para schema SQL detallado
**Plan:** Ver [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) para fase de desarrollo
