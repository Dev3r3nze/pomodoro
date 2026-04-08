# 🗄️ Database Schema - Supabase PostgreSQL

Estructura de datos completa para el sistema de gestión académica + Pomodoro.

---

## 📊 Schema Completo

### 1. Users Metadata

```sql
-- Tabla de metadata de users (Supabase Auth maneja auth.users)
-- Esta tabla es para datos adicionales del usuario
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name VARCHAR(255),
  avatar_url TEXT,
  theme ENUM ('dark', 'light') DEFAULT 'dark',
  language VARCHAR(10) DEFAULT 'es',
  notifications_enabled BOOLEAN DEFAULT TRUE,
  timezone VARCHAR(50) DEFAULT 'America/Mexico_City',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policy
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own profile"
  ON user_profiles FOR ALL
  USING (auth.uid() = id);
```

### 2. Subjects (Asignaturas)

```sql
CREATE TABLE IF NOT EXISTS subjects (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name       VARCHAR(255) NOT NULL,
  color      VARCHAR(7) DEFAULT '#7c5cff',  -- color hex visible en UI
  exam_date  DATE NOT NULL,
  close_date DATE,                          -- última fecha útil para estudiar
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_subjects_user_id   ON subjects(user_id);
CREATE INDEX idx_subjects_exam_date ON subjects(exam_date);

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subjects_all" ON subjects FOR ALL USING (auth.uid() = user_id);
```

> Sin `priority`, `status`, `icon`, `description`. Si necesitas algo, lo añades después.

### 3. Topics (Temas)

```sql
CREATE TABLE IF NOT EXISTS topics (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id         UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  user_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name               VARCHAR(255) NOT NULL,
  estimated_sessions INT NOT NULL DEFAULT 1,  -- cuántos pomodoros estimas necesitar
  sort_order         INT DEFAULT 0,           -- orden manual dentro de la asignatura
  created_at         TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_topics_subject_id ON topics(subject_id);
CREATE INDEX idx_topics_user_id    ON topics(user_id);

ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "topics_all" ON topics FOR ALL USING (auth.uid() = user_id);
```

> `completed_sessions` NO está aquí — se calcula en tiempo de ejecución haciendo `COUNT(session_logs)`. Así siempre es consistente.

### 4. Planned Sessions (Sesiones Planificadas)

> **Concepto clave:** 1 fila = 1 pomodoro planificado para un día concreto.
> Sin horas, sin duración. El pomodoro siempre dura 25 min.

```sql
CREATE TABLE IF NOT EXISTS planned_sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id      UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  date          DATE NOT NULL,      -- día planificado
  session_index INT NOT NULL DEFAULT 1,  -- 1.ª, 2.ª, 3.ª sesión de ese tema ese día
  completed     BOOLEAN DEFAULT FALSE,
  completed_at  TIMESTAMP WITH TIME ZONE,
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_ps_user_date  ON planned_sessions(user_id, date);
CREATE INDEX idx_ps_topic_id   ON planned_sessions(topic_id);
CREATE INDEX idx_ps_completed  ON planned_sessions(completed);

ALTER TABLE planned_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ps_all" ON planned_sessions FOR ALL USING (auth.uid() = user_id);
```

**Ventajas del modelo simplificado:**
- Fácil mover: cambiar `date` de una fila
- Fácil contar: `SELECT COUNT(*) WHERE topic_id = ? AND completed = false`
- Fácil validar cobertura: `COUNT(ps) >= topic.estimated_sessions`
- Sin conflictos con el timer del Pomodoro (que ya gestiona la duración)

### 5. Session Logs (Registro de Pomodoros Completados)

```sql
CREATE TABLE IF NOT EXISTS session_logs (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id           UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  planned_session_id UUID REFERENCES planned_sessions(id) ON DELETE SET NULL,
  completed_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  -- sin duration: siempre es 25 min (lo gestiona el timer)
  -- sin quality: se puede añadir si se pide después
);

CREATE INDEX idx_sl_user_date  ON session_logs(user_id, completed_at);
CREATE INDEX idx_sl_topic_id   ON session_logs(topic_id);

ALTER TABLE session_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sl_select" ON session_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "sl_insert" ON session_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
```

---

## 🔗 Relaciones Diagram

```
user_profiles
    ↓
subjects (1:N)
    ↓
topics (1:N)
    ├─→ planned_sessions (1:N)
    │       └─→ session_logs (1:N)
    └─→ session_logs (1:N)

Cada session_log conecta:
- user_id: quién hizo
- topic_id: qué estudió
- planned_session_id: cuándo estaba planificado (puede ser NULL si improvisado)
```

---

## 🔍 Consultas Clave (Sin vistas complejas)

Las vistas complejas son innecesarias para esta app. Todo se calcula en JS con queries simples.

### Cargar sesiones de la semana (con datos del tema y asignatura)

```sql
-- Obtener sesiones planificadas de una semana concreta
SELECT
  ps.id,
  ps.date,
  ps.session_index,
  ps.completed,
  t.name  AS topic_name,
  s.name  AS subject_name,
  s.color AS subject_color,
  s.id    AS subject_id
FROM planned_sessions ps
JOIN topics t   ON ps.topic_id   = t.id
JOIN subjects s ON t.subject_id  = s.id
WHERE ps.user_id = :userId
  AND ps.date BETWEEN :weekStart AND :weekEnd
ORDER BY ps.date, ps.session_index;
```

### Calcular cobertura por asignatura

```sql
-- Ejecutar una vez al cargar, sin polling
SELECT
  s.id,
  s.name,
  s.exam_date,
  s.color,
  (s.exam_date - CURRENT_DATE) AS days_to_exam,
  COALESCE(SUM(t.estimated_sessions), 0)  AS estimated,
  COUNT(ps.id)                            AS planned,
  COUNT(ps.id) FILTER (WHERE ps.completed) AS completed
FROM subjects s
LEFT JOIN topics t ON t.subject_id = s.id
LEFT JOIN planned_sessions ps ON ps.topic_id = t.id
WHERE s.user_id = :userId
GROUP BY s.id, s.name, s.exam_date, s.color
ORDER BY s.exam_date;
```

La lógica de `OK / Warning / Danger` va en JS, no en SQL:
```javascript
function coverageStatus({ estimated, planned, days_to_exam }) {
  if (planned >= estimated) return 'ok'
  const needed = estimated - planned
  if (needed > days_to_exam) return 'danger'   // no hay tiempo material
  return 'warning'
}
```

---

## 🛠️ Setup Supabase (Paso a Paso)

### 1. Crear Proyecto Supabase
1. Ir a https://supabase.com
2. Sign up/Login
3. Crear nuevo proyecto
4. Guardar URL y Anon Key (en [VSCODE_USER_PROMPTS_FOLDER]/supabase.env)

### 2. Ejecutar SQL
1. Ir a SQL Editor en Supabase Dashboard
2. Copiar y ejecutar las tablas arriba en orden:
   - `user_profiles`
   - `subjects`
   - `topics`
   - `planned_sessions`
   - `session_logs`
3. Ejecutar RLS policies para cada tabla

### 3. Configurar Auth
1. Authentication → Providers → Email (debe estar habilitado)
2. Configurar "Redirect URLs" con `http://localhost:5173` (dev) y tu dominio
3. Email templates (opcional, pero recomendado)

### 4. Habilitar Row Level Security (RLS)
```
En Supabase Dashboard → Authentication → Policies

(Ya están en el SQL arriba, solo ejecutar)
```

---

## 🚀 Operaciones Comunes (academic-api.js)

### Crear Asignatura

```javascript
const { data, error } = await supabase
  .from('subjects')
  .insert([{
    user_id: session.user.id,
    name: 'Matemáticas',
    exam_date: '2026-04-15',
    close_date: '2026-04-10',
    color: '#7c5cff'
  }])
  .select()
  .single()
```

### Agregar Tema a Asignatura

```javascript
const { data, error } = await supabase
  .from('topics')
  .insert([{
    subject_id: subjectId,
    user_id: session.user.id,
    name: 'Álgebra Lineal',
    estimated_sessions: 5,
    sort_order: nextOrder
  }])
  .select()
  .single()
```

### Añadir 1 Pomodoro al Planificador

```javascript
// Obtener el siguiente session_index para ese tema en esa fecha
const { count } = await supabase
  .from('planned_sessions')
  .select('id', { count: 'exact' })
  .eq('topic_id', topicId)
  .eq('date', date)

const { data, error } = await supabase
  .from('planned_sessions')
  .insert([{
    user_id: session.user.id,
    topic_id: topicId,
    date,
    session_index: (count ?? 0) + 1,
    completed: false
  }])
  .select()
  .single()
```

### Marcar Pomodoro Completado (desde el timer)

```javascript
// 1. Marcar planned_session como completada (si había una planificada)
if (plannedSessionId) {
  await supabase
    .from('planned_sessions')
    .update({ completed: true, completed_at: new Date().toISOString() })
    .eq('id', plannedSessionId)
}

// 2. Registrar en session_logs (fuente de verdad del historial)
await supabase
  .from('session_logs')
  .insert([{
    user_id: session.user.id,
    topic_id: topicId,
    planned_session_id: plannedSessionId ?? null,
    completed_at: new Date().toISOString()
  }])
```

---

## 📈 Índices

```sql
CREATE INDEX idx_subjects_user_exam      ON subjects(user_id, exam_date);
CREATE INDEX idx_topics_subject          ON topics(subject_id);
CREATE INDEX idx_planned_sessions_date   ON planned_sessions(user_id, date);
CREATE INDEX idx_session_logs_topic      ON session_logs(user_id, topic_id);
```

---

## 🔄 Estrategia de Sincronización

### Tabla de Migración (Temporal)
```sql
-- Para migrar tareas antiguas del Pomodoro local
CREATE TABLE IF NOT EXISTS legacy_tasks_import (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  local_id TEXT,  -- ID viejo de localStorage
  title TEXT,
  estimate INT,
  done BOOLEAN,
  imported_at TIMESTAMP DEFAULT NOW()
);
```

---

## ⚙️ Variables de Entorno para DB

```env
# .env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_SUPABASE_SERVICE_KEY=eyJhbGc... (solo backend, no expongas en frontend)
```

---

**Siguientes pasos:**
1. Crear proyecto Supabase
2. Ejecutar SQL schema arriba
3. Configurar auth providers
4. Setear environment variables
5. Crear cliente Supabase en `src/auth/supabase-client.js`

Ver [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) para integración en app.
