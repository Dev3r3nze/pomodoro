# 🚀 Quickstart - Phase 1: Auth Setup

Guía rápida para comenzar la integración de Supabase + Auth. Sigue estos pasos en orden.

## ⏱️ Tiempo estimado: 2-3 horas

---

## Step 1: Crear Proyecto Supabase (15 min)

### 1.1 Ir a Supabase y crear proyecto

1. Abre https://supabase.com/dashboard
2. Click en "New Project"
3. Completa:
   - **Name:** `pomodoro-estudios` (o como prefieras)
   - **Database Password:** Crea una segura
   - **Region:** `us-east-1` (o la más cercana a ti)
4. Click "Create new project" y espera a que se provisione (~5 min)

### 1.2 Obtener credenciales

Una vez creado el proyecto:

1. Ir a **Settings** → **API**
2. Copiar:
   - **URL (Project URL)**
   - **Public Key (Anon/Public Key)**

Ejemplos:
```
URL: https://xyzabc123.supabase.co
Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 1.3 Actualizar `src/auth/supabase-client.js`

```javascript
const SUPABASE_URL = 'https://xyzabc123.supabase.co' // Reemplaza
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' // Reemplaza
```

---

## Step 2: Ejecutar SQL Schema (20 min)

### 2.1 Ir a SQL Editor en Supabase

1. En Supabase Dashboard, haz click en **SQL Editor** (lado izquierdo)
2. Click en **New Query**

### 2.2 Copiar y ejecutar SQL

Copia el siguiente SQL **en orden**:

#### A) user_profiles tabla

```sql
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

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own profile"
  ON user_profiles FOR ALL
  USING (auth.uid() = id);
```

Click **Run** (Ctrl+Enter).

#### B) subjects tabla

```sql
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  color VARCHAR(7) DEFAULT '#7c5cff',
  icon VARCHAR(50) DEFAULT 'bi-book',
  exam_date DATE NOT NULL,
  recommended_close_date DATE,
  priority INT DEFAULT 3,
  status ENUM ('not_started', 'in_progress', 'paused', 'completed') DEFAULT 'not_started',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_subjects_user_id ON subjects(user_id);
CREATE INDEX idx_subjects_exam_date ON subjects(exam_date);

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own subjects"
  ON subjects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own subjects"
  ON subjects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own subjects"
  ON subjects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own subjects"
  ON subjects FOR DELETE
  USING (auth.uid() = user_id);
```

Click **Run**.

#### C) topics tabla

```sql
CREATE TABLE IF NOT EXISTS topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  estimated_sessions INT NOT NULL DEFAULT 1,
  estimated_minutes INT DEFAULT 0,
  status ENUM ('pending', 'in_progress', 'completed') DEFAULT 'pending',
  completed_sessions INT DEFAULT 0,
  notes TEXT,
  "order" INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_topics_subject_id ON topics(subject_id);
CREATE INDEX idx_topics_user_id ON topics(user_id);
CREATE INDEX idx_topics_status ON topics(status);

ALTER TABLE topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own topics"
  ON topics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users manage own topics"
  ON topics FOR ALL
  USING (auth.uid() = user_id);
```

Click **Run**.

#### D) planned_sessions tabla

```sql
CREATE TABLE IF NOT EXISTS planned_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  planned_date DATE NOT NULL,
  start_time TIME,
  estimated_duration_minutes INT DEFAULT 25,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  actual_duration_minutes INT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_planned_sessions_user_date ON planned_sessions(user_id, planned_date);
CREATE INDEX idx_planned_sessions_topic_id ON planned_sessions(topic_id);
CREATE INDEX idx_planned_sessions_completed ON planned_sessions(completed);

ALTER TABLE planned_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own planned sessions"
  ON planned_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users manage own planned sessions"
  ON planned_sessions FOR ALL
  USING (auth.uid() = user_id);
```

Click **Run**.

#### E) session_logs tabla

```sql
CREATE TABLE IF NOT EXISTS session_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  planned_session_id UUID REFERENCES planned_sessions(id) ON DELETE SET NULL,
  duration_minutes INT NOT NULL DEFAULT 25,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  quality INT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_session_logs_user_date ON session_logs(user_id, completed_at);
CREATE INDEX idx_session_logs_topic_id ON session_logs(topic_id);
CREATE INDEX idx_session_logs_planned_session ON session_logs(planned_session_id);

ALTER TABLE session_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own session logs"
  ON session_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own session logs"
  ON session_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

Click **Run**.

### 2.3 Verificar

En Supabase Dashboard → **Table Editor**, deberías ver:
- ✅ `user_profiles`
- ✅ `subjects`
- ✅ `topics`
- ✅ `planned_sessions`
- ✅ `session_logs`

---

## Step 3: Integrar en HTML (10 min)

### 3.1 Agregar Supabase CDN en `index.html`

Busca la sección `<head>` y agrega **ANTES** de tus scripts:

```html
<!-- Supabase JS Library -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

Tu `<head>` debe verse así:

```html
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Pomodoro · 25:00</title>
    <link rel="icon" type="image/x-icon" href="icon.ico">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="global.css" />
    
    <!-- Supabase JS Library -->
    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
</head>
```

### 3.2 Agregar imports de Auth en `index.html`

Al **final** de `</body>`, ANTES de cerrar, agrega:

```html
<!-- Auth Modal Styles -->
<link rel="stylesheet" href="src/auth/auth-modal.css" />

<!-- Auth Scripts (cargar ANTES de app.js) -->
<script type="module">
  import { initSupabase } from './src/auth/supabase-client.js'
  import { AuthModal } from './src/auth/auth-modal.js'

  // Inicializar Supabase cuando cargue Supabase JS
  window.addEventListener('load', async () => {
    await initSupabase()
    
    // Crear y mostrar modal si es necesario
    const authModal = new AuthModal()
    authModal.create()
    await authModal.checkAndShow()
    
    // Guardar referencia global para usar en otros scripts
    window.__authModal = authModal
  })
</script>

<!-- App actual (sin cambios) -->
<script src="app.js"></script>
```

Completo, tu `</body>` debe verse así:

```html
    <!-- ... resto del contenido ... -->

    <!-- Auth Modal Styles -->
    <link rel="stylesheet" href="src/auth/auth-modal.css" />

    <!-- Auth Scripts (cargar ANTES de app.js) -->
    <script type="module">
      import { initSupabase } from './src/auth/supabase-client.js'
      import { AuthModal } from './src/auth/auth-modal.js'

      window.addEventListener('load', async () => {
        await initSupabase()
        
        const authModal = new AuthModal()
        authModal.create()
        await authModal.checkAndShow()
        
        window.__authModal = authModal
      })
    </script>

    <!-- Bootstrap JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    
    <!-- App actual -->
    <script src="app.js"></script>
  </body>
</html>
```

### 3.3 Archivos a revisar

Asegúrate que estos archivos existan y estén correctos:
- ✅ `src/auth/supabase-client.js` (con URLs actualizadas)
- ✅ `src/auth/auth-modal.js`
- ✅ `src/auth/auth-modal.css`
- ✅ `index.html` (actualizado con imports)

---

## Step 4: Probar (15 min)

### 4.1 Abrir en navegador

1. Abre `index.html` en tu navegador
2. Deberías ver el **modal de auth** apareciendo

### 4.2 Crear cuenta de test

En el modal:
1. Click en **"Registrarse"**
2. Email: `test@example.com`
3. Contraseña: `test123456`
4. Confirmar: `test123456`
5. Click **Registrarse**

### 4.3 Verificaciones

Luego de registrarte:
1. Deberías ver en Supabase Dashboard → **Auth** → **Users** tu email
2. Si cierras el modal, el Pomodoro debe seguir visible
3. Recarga la página → Sin sesión, vuelve a mostrar modal

---

## Step 5: Debugging (Si algo falla)

### Verificar Supabase

En console del navegador (F12):

```javascript
// Importar y verificar
import { getSupabase, debugSupabase } from './src/auth/supabase-client.js'

debugSupabase()
// Debe mostrar URL, Key, e "✅ Initialized"
```

### Verificar Auth Modal

```javascript
window.__authModal.isOpen  // true si modal está abierto
window.__authModal.open()  // forzar abrir
window.__authModal.close() // forzar cerrar
```

### Ver errores

En Supabase Dashboard → **Logs** → busca errores de auth.

---

## 🎉 Resultado

Si todo funciona:
- ✅ Modal de auth aparece
- ✅ Puedes registrarte
- ✅ Puedes entrar con credenciales
- ✅ Pomodoro sigue funcionando
- ✅ Datos guardados en Supabase

## 🔜 Siguiente

Una vez que Phase 1 esté funcionando:
1. Lee [DATABASE.md](DATABASE.md) entero
2. Ve a [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)
3. Comienza Phase 2: Modelos Académicos

---

## 📚 Referencias

- [Supabase Docs](https://supabase.com/docs)
- [Supabase JS Client](https://supabase.com/docs/reference/javascript/introduction)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

---

**Tiempo total Phase 1:** ~2-3 horas
**Siguiente Phase:** 3-4 horas
