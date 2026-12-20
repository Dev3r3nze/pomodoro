# 📊 Implementation Plan - Fases de Desarrollo

Roadmap detallado para convertir el Pomodoro actual en una herramienta de estudio completa.

---

## 🎯 Fases Generales

| Fase | Duración Est. | Objetivo |
|------|---------------|----------|
| **1** | 2-3h | Setup Supabase + Auth (test manual) |
| **2** | 3-4h | Modelos académicos + API calls |
| **3** | 4-5h | CRUD UI asignaturas/temas |
| **4** | 4-5h | Planificador visual semanal |
| **5** | 3-4h | Coverage tracking + alertas |
| **6** | 2-3h | Pomodoro bridge (conexión) |
| **7** | 2-3h | Ajustes UX, validaciones, fixes |
| **Total** | ~21-27h | App completa y estable |

---

## 📍 Phase 1: Setup Supabase + Auth

**Objetivo:** Tener autenticación funcionando sin romper el Pomodoro actual.

### Tareas

#### 1.1 Crear Proyecto Supabase

```
1. Ir a supabase.com
2. Crear cuenta / login
3. Crear proyecto nuevo
4. Copiar URL y ANON_KEY
5. Guardar en archivo local temporal
```

**Guardar:**
- `VITE_SUPABASE_URL` 
- `VITE_SUPABASE_ANON_KEY`

#### 1.2 Ejecutar SQL Schema

En Supabase Dashboard → SQL Editor → Copiar y ejecutar:

```sql
-- 1. user_profiles
-- 2. subjects
-- 3. topics
-- 4. planned_sessions
-- 5. session_logs
-- (Ver DATABASE.md para SQL completo)
```

#### 1.3 Crear `src/auth/supabase-client.js`

```javascript
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Auth helpers
export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password
  })
  return { data, error }
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  return { data, error }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession()
  return { data, error }
}

export async function onAuthStateChange(callback) {
  const { data } = supabase.auth.onAuthStateChange(callback)
  return data
}
```

#### 1.4 Crear `src/auth/auth-modal.js` + `src/auth/auth-modal.css`

Modal overlay simple sin Bootstrap Modal (para no interferir con current UI):

```javascript
// src/auth/auth-modal.js
export class AuthModal {
  constructor() {
    this.modal = null
    this.isOpen = false
  }

  create() {
    const html = `
      <div id="auth-modal-wrapper" style="display:none;">
        <div id="auth-modal-overlay"></div>
        <div id="auth-modal-content">
          <div class="auth-modal-header">
            <h2>Kaizenith Focus</h2>
            <button id="auth-close-btn">&times;</button>
          </div>
          
          <div class="auth-modal-body">
            <div id="auth-form-container">
              <!-- Comienza con login por defecto -->
              <form id="auth-login-form">
                <h3>Entrar</h3>
                
                <div class="auth-form-group">
                  <label>Email</label>
                  <input type="email" id="auth-email" required>
                </div>
                
                <div class="auth-form-group">
                  <label>Contraseña</label>
                  <input type="password" id="auth-password" required>
                </div>
                
                <button type="submit" class="btn btn-success w-100">Entrar</button>
              </form>
              
              <div class="auth-form-toggle">
                ¿No tienes cuenta? <a href="#" id="toggle-register-link">Registrarse</a>
              </div>
            </div>
            
            <div id="auth-message" class="auth-message"></div>
          </div>
        </div>
      </div>
    `
    
    document.body.insertAdjacentHTML('beforeend', html)
    this.modal = document.getElementById('auth-modal-wrapper')
    this.attachEventListeners()
  }

  attachEventListeners() {
    document.getElementById('auth-close-btn').addEventListener('click', () => this.close())
    document.getElementById('auth-modal-overlay').addEventListener('click', () => this.close())
    
    document.getElementById('auth-login-form').addEventListener('submit', (e) => {
      e.preventDefault()
      this.onLoginSubmit()
    })
    
    document.getElementById('toggle-register-link').addEventListener('click', (e) => {
      e.preventDefault()
      this.switchToRegister()
    })
  }

  async onLoginSubmit() {
    const email = document.getElementById('auth-email').value
    const password = document.getElementById('auth-password').value
    
    const { data, error } = await signIn(email, password)
    
    if (error) {
      this.showMessage('Error: ' + error.message, 'error')
    } else {
      this.showMessage('¡Bienvenido!', 'success')
      setTimeout(() => this.close(), 1000)
    }
  }

  switchToRegister() {
    // Implementar registro (similar)
  }

  showMessage(msg, type) {
    const msgEl = document.getElementById('auth-message')
    msgEl.textContent = msg
    msgEl.className = 'auth-message ' + type
  }

  open() {
    if (this.modal) {
      this.modal.style.display = 'flex'
      this.isOpen = true
    }
  }

  close() {
    if (this.modal) {
      this.modal.style.display = 'none'
      this.isOpen = false
    }
  }
}
```

```css
/* src/auth/auth-modal.css */
#auth-modal-wrapper {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

#auth-modal-wrapper[style*="display: flex"] {
  display: flex !important;
}

#auth-modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
}

#auth-modal-content {
  position: relative;
  z-index: 10000;
  background: var(--bg-1);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius);
  width: 100%;
  max-width: 380px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8);
  overflow: hidden;
}

.auth-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.auth-modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #fff;
}

#auth-close-btn {
  background: none;
  border: none;
  color: var(--muted);
  font-size: 1.5rem;
  cursor: pointer;
}

.auth-modal-body {
  padding: 2rem 1.5rem;
}

.auth-form-group {
  margin-bottom: 1.25rem;
}

.auth-form-group label {
  display: block;
  font-size: 0.9rem;
  color: #e6eef6;
  margin-bottom: 0.5rem;
}

.auth-form-group input {
  width: 100%;
  padding: 0.75rem input;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
  color: #e6eef6;
  border-radius: 8px;
  font-size: 1rem;
}

.auth-form-group input:focus {
  outline: none;
  border-color: var(--accent);
  background: rgba(255, 255, 255, 0.06);
}

.auth-form-toggle {
  text-align: center;
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: var(--muted);
}

.auth-form-toggle a {
  color: var(--accent);
  text-decoration: none;
}

.auth-message {
  margin-top: 1rem;
  padding: 0.75rem;
  border-radius: 6px;
  text-align: center;
  font-size: 0.9rem;
}

.auth-message.error {
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
  border: 1px solid rgba(255, 107, 107, 0.2);
}

.auth-message.success {
  background: rgba(46, 204, 113, 0.1);
  color: #2ecc71;
  border: 1px solid rgba(46, 204, 113, 0.2);
}
```

#### 1.5 Integrar Auth en `index.html`

Cambios mínimos:

```html
<!-- Al final del <body>, antes de scripts -->
<link rel="stylesheet" href="src/auth/auth-modal.css" />
<script src="src/auth/supabase-client.js" type="module"></script>
<script src="src/auth/auth-modal.js" type="module"></script>

<!-- En global.css, si no existe, agregar:
@import 'src/auth/auth-modal.css';
-->

<!-- En app.js, al inicio:
import { AuthModal } from './src/auth/auth-modal.js'
import { getCurrentSession, onAuthStateChange } from './src/auth/supabase-client.js'

// Crear modal
const authModal = new AuthModal()
authModal.create()

// Verificar sesión
const { data } = await getCurrentSession()
if (!data.session) {
  authModal.open()  // Mostrar si no está logueado
}
-->
```

#### 1.6 Verificar

- [ ] Supabase proyecto creado
- [ ] SQL ejecutado sin errores
- [ ] Modal de auth aparece
- [ ] Puedo registrarme/entrar
- [ ] Token guardado en localStorage
- [ ] Pomodoro sigue funcionando

**Archivos a crear/modificar:**
- ✅ `src/auth/supabase-client.js` (nuevo)
- ✅ `src/auth/auth-modal.js` (nuevo)
- ✅ `src/auth/auth-modal.css` (nuevo)
- 🔧 `index.html` (agregar imports de auth)
- 🔧 `app.js` (agregar inicialización de auth)

---

## 📍 Phase 2: academic-api.js + academic-store.js

**Objetivo:** Funciones CRUD para Supabase y estado global simple. Sin clases modelo, sin capas extra.


### Tareas

#### 2.1 Crear `src/academic/academic-api.js`

Funciones CRUD puras. Sin clases, sin modelos, sin wrappers innecesarios.

```javascript
// src/academic/academic-api.js
import { supabase } from '../auth/supabase-client.js'

// ===== SUBJECTS =====

export async function getSubjects() {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('user_id', user.id)
    .order('exam_date')
  return { data: data ?? [], error }
}

export async function createSubject({ name, color, exam_date, close_date }) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('subjects')
    .insert([{ user_id: user.id, name, color, exam_date, close_date }])
    .select()
    .single()
  return { data, error }
}

export async function deleteSubject(id) {
  const { error } = await supabase.from('subjects').delete().eq('id', id)
  return { error }
}

// ===== TOPICS =====

export async function getTopics(subjectId) {
  const { data, error } = await supabase
    .from('topics')
    .select('*')
    .eq('subject_id', subjectId)
    .order('sort_order')
  return { data: data ?? [], error }
}

export async function createTopic({ subject_id, name, estimated_sessions, sort_order }) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('topics')
    .insert([{ user_id: user.id, subject_id, name, estimated_sessions, sort_order }])
    .select()
    .single()
  return { data, error }
}

export async function deleteTopic(id) {
  const { error } = await supabase.from('topics').delete().eq('id', id)
  return { error }
}

// ===== PLANNED SESSIONS =====
// 1 fila = 1 pomodoro planificado para un d�a concreto

export async function getPlannedSessionsForWeek(dateFrom, dateTo) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('planned_sessions')
    .select(`
      *,
      topics ( name, subject_id,
        subjects ( name, color )
      )
    `)
    .eq('user_id', user.id)
    .gte('date', dateFrom)
    .lte('date', dateTo)
    .order('date')
    .order('session_index')
  return { data: data ?? [], error }
}

export async function addPlannedSession(topicId, date) {
  const { data: { user } } = await supabase.auth.getUser()
  // Obtener el siguiente index para ese tema y fecha
  const { count } = await supabase
    .from('planned_sessions')
    .select('id', { count: 'exact', head: true })
    .eq('topic_id', topicId)
    .eq('date', date)
  const { data, error } = await supabase
    .from('planned_sessions')
    .insert([{
      user_id: user.id,
      topic_id: topicId,
      date,
      session_index: (count ?? 0) + 1,
      completed: false
    }])
    .select()
    .single()
  return { data, error }
}

export async function completePlannedSession(id) {
  const { data, error } = await supabase
    .from('planned_sessions')
    .update({ completed: true, completed_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

export async function deletePlannedSession(id) {
  const { error } = await supabase.from('planned_sessions').delete().eq('id', id)
  return { error }
}

// ===== SESSION LOGS =====

export async function logSession(topicId, plannedSessionId = null) {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('session_logs')
    .insert([{
      user_id: user.id,
      topic_id: topicId,
      planned_session_id: plannedSessionId,
      completed_at: new Date().toISOString()
    }])
    .select()
    .single()
  return { data, error }
}

// ===== COVERAGE (calculado en JS, no en SQL view) =====

export async function getCoverageForSubjects() {
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('subjects')
    .select(`
      id, name, color, exam_date,
      topics (
        id, estimated_sessions,
        planned_sessions ( id, completed )
      )
    `)
    .eq('user_id', user.id)
    .order('exam_date')
  if (error) return { data: [], error }

  // Calcular cobertura en JS
  const result = data.map(subject => {
    const estimated = subject.topics.reduce((sum, t) => sum + (t.estimated_sessions ?? 0), 0)
    const allPlanned = subject.topics.flatMap(t => t.planned_sessions ?? [])
    const planned = allPlanned.length
    const completed = allPlanned.filter(ps => ps.completed).length
    const daysToExam = Math.ceil((new Date(subject.exam_date) - new Date()) / 86400000)
    return {
      ...subject,
      coverage: { estimated, planned, completed },
      daysToExam
    }
  })
  return { data: result, error: null }
}
```

#### 2.2 Crear `src/academic/academic-store.js`

Estado global simple. Sin Redux, sin clases.

```javascript
// src/academic/academic-store.js

export const state = {
  subjects: [],          // con coverage embebida (de getCoverageForSubjects)
  topicsBySubject: {},   // { [subjectId]: [...topics] }
  plannedByDate: {},     // { 'YYYY-MM-DD': [...sessions] }
  activeTopicId: null,   // tema activo en el timer
  activePlannedId: null, // planned_session activa (si la hay)
  user: null,
  isOnline: false        // false = modo local (sin Supabase)
}

const listeners = new Set()

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function notify() {
  listeners.forEach(fn => fn(state))
}

export function setState(patch) {
  Object.assign(state, patch)
  notify()
}

// Helpers de cobertura (usados en UI)
export function coverageStatus(coverage) {
  const { estimated, planned } = coverage
  if (planned >= estimated) return 'ok'
  return 'warning'
}
```

#### 2.3 Verificar

- [ ] Imports sin errores en consola
- [ ] `getSubjects()` devuelve array vac�o sin crash
- [ ] `createSubject(...)` crea fila en Supabase
- [ ] `getCoverageForSubjects()` devuelve objeto con `coverage`

**Archivos a crear:**
- `src/academic/academic-api.js`
- `src/academic/academic-store.js`

---

## ?? Phase 3: academic-ui.js � Panel de Asignaturas/Temas

**Objetivo:** UI funcional para listar asignaturas (accordion) y temas con su cobertura. Todo en un solo archivo `academic-ui.js`.

### Tareas

#### 3.1 Crear `src/academic/academic-ui.js`

```javascript
// src/academic/academic-ui.js
import { getSubjects, getTopics, createSubject, createTopic, deleteTopic, getCoverageForSubjects } from './academic-api.js'
import { state, setState, subscribe, coverageStatus } from './academic-store.js'

// ===== MOUNT =====

export function mountAcademicPanel(container) {
  container.innerHTML = renderShell()
  attachShellEvents(container)
  loadAndRender()
}

function renderShell() {
  return `
    <div class="academic-panel">
      <div class="academic-header">
        <h6 class="mb-0">Asignaturas</h6>
        <button class="btn btn-sm btn-outline-secondary" id="btn-add-subject">
          <i class="bi bi-plus-lg"></i> A�adir
        </button>
      </div>
      <div id="subjects-list" class="subjects-list mt-2"></div>
    </div>
  `
}

// ===== LOAD =====

async function loadAndRender() {
  const { data, error } = await getCoverageForSubjects()
  if (error) { console.error(error); return }
  setState({ subjects: data })
  renderSubjects()
}

// ===== RENDER =====

function renderSubjects() {
  const list = document.getElementById('subjects-list')
  if (!list) return
  if (!state.subjects.length) {
    list.innerHTML = `<p class="text-muted small p-2">Sin asignaturas. A�ade la primera.</p>`
    return
  }
  list.innerHTML = state.subjects.map(renderSubjectCard).join('')
  state.subjects.forEach(s => attachSubjectEvents(s))
}

function renderSubjectCard(subject) {
  const { estimated, planned, completed } = subject.coverage
  const status = coverageStatus(subject.coverage)
  const statusIcon = status === 'ok' ? '✅' : '⚠️'
  const examLabel = subject.daysToExam > 0 ? `${subject.daysToExam}d` : 'Pasado'

  return `
    <div class="subject-card" data-subject-id="${subject.id}">
      <div class="subject-summary" data-toggle="subject-${subject.id}">
        <span class="subject-dot" style="background:${subject.color}"></span>
        <span class="subject-name">${subject.name}</span>
        <span class="subject-exam ms-auto me-2 text-muted small">${examLabel}</span>
        <span class="coverage-badge ${status}" title="Estimadas/Planificadas/Hechas">
          ${statusIcon} ${completed}/${planned}/${estimated}
        </span>
        <i class="bi bi-chevron-down ms-2 chevron"></i>
      </div>
      <div class="topic-list" id="topic-list-${subject.id}" style="display:none">
        <div class="topic-items" id="topic-items-${subject.id}">
          <span class="text-muted small">Cargando...</span>
        </div>
        <button class="btn btn-link btn-sm p-0 mt-1" data-add-topic="${subject.id}">
          <i class="bi bi-plus"></i> A�adir tema
        </button>
      </div>
    </div>
  `
}

function renderTopicList(subjectId, topics) {
  const container = document.getElementById(`topic-items-${subjectId}`)
  if (!container) return
  if (!topics.length) {
    container.innerHTML = `<span class="text-muted small">Sin temas.</span>`
    return
  }
  container.innerHTML = topics.map(t => `
    <div class="topic-item d-flex align-items-center gap-2" data-topic-id="${t.id}">
      <span class="flex-grow-1">${t.name}</span>
      <span class="text-muted small">${t.estimated_sessions}p</span>
      <button class="btn btn-link btn-sm p-0 text-danger" data-del-topic="${t.id}">
        <i class="bi bi-trash3"></i>
      </button>
    </div>
  `).join('')
  topics.forEach(t => {
    container.querySelector(`[data-del-topic="${t.id}"]`)
      ?.addEventListener('click', () => handleDeleteTopic(subjectId, t.id))
  })
}

// ===== EVENTS =====

function attachShellEvents(container) {
  container.querySelector('#btn-add-subject')
    ?.addEventListener('click', handleAddSubject)
}

function attachSubjectEvents(subject) {
  const card = document.querySelector(`[data-subject-id="${subject.id}"]`)
  if (!card) return

  // Toggle accordion
  card.querySelector('[data-toggle]')?.addEventListener('click', async () => {
    const topicList = document.getElementById(`topic-list-${subject.id}`)
    const isOpen = topicList.style.display !== 'none'
    topicList.style.display = isOpen ? 'none' : 'block'

    if (!isOpen && !state.topicsBySubject[subject.id]) {
      const { data } = await getTopics(subject.id)
      state.topicsBySubject[subject.id] = data
      renderTopicList(subject.id, data)
    }
  })

  // Add topic
  card.querySelector(`[data-add-topic]`)?.addEventListener('click', () => handleAddTopic(subject.id))
}

// ===== HANDLERS =====

async function handleAddSubject() {
  const name = prompt('Nombre de la asignatura:')
  if (!name?.trim()) return
  const exam_date = prompt('Fecha del examen (YYYY-MM-DD):')
  if (!exam_date) return
  const { error } = await createSubject({ name: name.trim(), exam_date, color: '#7c5cff', close_date: null })
  if (error) { alert('Error al crear asignatura'); return }
  loadAndRender()
}

async function handleAddTopic(subjectId) {
  const name = prompt('Nombre del tema:')
  if (!name?.trim()) return
  const sessionsStr = prompt('Sesiones estimadas (pomodoros):')
  const estimated_sessions = parseInt(sessionsStr) || 1
  const topics = state.topicsBySubject[subjectId] ?? []
  const { error } = await createTopic({
    subject_id: subjectId,
    name: name.trim(),
    estimated_sessions,
    sort_order: topics.length + 1
  })
  if (error) { alert('Error al crear tema'); return }
  const { data } = await getTopics(subjectId)
  state.topicsBySubject[subjectId] = data
  renderTopicList(subjectId, data)
  loadAndRender()  // refrescar cobertura
}

async function handleDeleteTopic(subjectId, topicId) {
  if (!confirm('�Eliminar tema?')) return
  const { error } = await deleteTopic(topicId)
  if (error) { alert('Error al eliminar'); return }
  state.topicsBySubject[subjectId] = (state.topicsBySubject[subjectId] ?? []).filter(t => t.id !== topicId)
  renderTopicList(subjectId, state.topicsBySubject[subjectId])
  loadAndRender()
}
```

#### 3.2 Integrar panel en `index.html`

A�adir en la columna izquierda, debajo de `#tasks-list`:

```html
<div id="academic-panel-root"></div>
```

En `app.js`, al final:

```javascript
import { mountAcademicPanel } from './src/academic/academic-ui.js'
const root = document.getElementById('academic-panel-root')
if (root) mountAcademicPanel(root)
```

#### 3.3 Verificar

- [ ] Panel se renderiza debajo del �rea de tareas
- [ ] `+ A�adir` crea asignatura con prompt
- [ ] Accordion abre y muestra temas
- [ ] Badges de cobertura muestran `0/0/X`
- [ ] A�adir tema actualiza contador

**Archivos a crear/modificar:**
- `src/academic/academic-ui.js` (nuevo)
- `index.html` (div ra�z)
- `app.js` (mount al final)

---

## ?? Phase 4: Planificador Semanal (lista por d�a)

**Objetivo:** Vista de la semana donde se ven y gestionan los pomodoros planificados.  
**Formato:** Lista, NO calendario. Cada d�a muestra: `[1] Tema A  [2] Tema B  [+]`

### Tareas

#### 4.1 A�adir funci�n `renderPlanner` a `academic-ui.js`

```javascript
// A�adir en academic-ui.js
import { getPlannedSessionsForWeek, addPlannedSession, deletePlannedSession } from './academic-api.js'

export function mountPlanner(container) {
  const today = new Date()
  const weekDates = getWeekDates(today)  // lunes ? domingo
  container.innerHTML = renderPlannerShell(weekDates)
  loadPlanner(weekDates)
}

function getWeekDates(ref) {
  const d = new Date(ref)
  const day = d.getDay() || 7  // lunes = 1
  d.setDate(d.getDate() - day + 1)
  return Array.from({ length: 7 }, (_, i) => {
    const dd = new Date(d)
    dd.setDate(d.getDate() + i)
    return dd.toISOString().split('T')[0]  // 'YYYY-MM-DD'
  })
}

function renderPlannerShell(weekDates) {
  const DAYS = ['Lun', 'Mar', 'Mi�', 'Jue', 'Vie', 'S�b', 'Dom']
  return `
    <div class="planner-panel">
      <div class="planner-header d-flex justify-content-between align-items-center mb-2">
        <h6 class="mb-0">Planificador semanal</h6>
        <div class="d-flex gap-1">
          <button class="btn btn-sm btn-outline-secondary" id="btn-prev-week">�</button>
          <button class="btn btn-sm btn-outline-secondary" id="btn-next-week">�</button>
        </div>
      </div>
      <div class="planner-days">
        ${weekDates.map((date, i) => `
          <div class="planner-day" data-date="${date}">
            <div class="planner-day-label">${DAYS[i]} <span class="text-muted">${date.slice(8)}</span></div>
            <div class="planner-sessions" id="sessions-${date}">
              <span class="text-muted small">Cargando...</span>
            </div>
            <button class="btn btn-link btn-sm p-0 mt-1" data-add-session="${date}">
              <i class="bi bi-plus"></i> A�adir
            </button>
          </div>
        `).join('')}
      </div>
    </div>
  `
}

async function loadPlanner(weekDates) {
  const { data } = await getPlannedSessionsForWeek(weekDates[0], weekDates[6])
  // Agrupar por fecha
  const byDate = {}
  weekDates.forEach(d => { byDate[d] = [] })
  data.forEach(ps => {
    if (byDate[ps.date]) byDate[ps.date].push(ps)
  })
  setState({ plannedByDate: byDate })
  weekDates.forEach(date => renderDaySessions(date, byDate[date] ?? []))
  attachPlannerEvents(weekDates)
}

function renderDaySessions(date, sessions) {
  const container = document.getElementById(`sessions-${date}`)
  if (!container) return
  if (!sessions.length) {
    container.innerHTML = `<span class="text-muted small">�</span>`
    return
  }
  container.innerHTML = sessions.map(ps => `
    <div class="planned-session-item ${ps.completed ? 'done' : ''}" data-ps-id="${ps.id}">
      <span class="ps-index">[${ps.session_index}]</span>
      <span class="ps-topic">${ps.topics?.name ?? '�'}</span>
      <span class="ps-subject text-muted small">${ps.topics?.subjects?.name ?? ''}</span>
      <button class="btn btn-link btn-sm p-0 ms-auto text-danger" data-del-ps="${ps.id}">
        <i class="bi bi-x"></i>
      </button>
    </div>
  `).join('')
  sessions.forEach(ps => {
    container.querySelector(`[data-del-ps="${ps.id}"]`)
      ?.addEventListener('click', () => handleDeletePlanned(ps.id, date))
  })
}

function attachPlannerEvents(weekDates) {
  weekDates.forEach(date => {
    document.querySelector(`[data-add-session="${date}"]`)
      ?.addEventListener('click', () => handleAddSession(date))
  })
}

async function handleAddSession(date) {
  // Mostrar lista de temas disponibles (de state)
  const subjects = state.subjects
  if (!subjects.length) { alert('Primero crea asignaturas y temas'); return }
  // Construir opci�n para prompt sencillo
  const options = subjects.flatMap(s =>
    (state.topicsBySubject[s.id] ?? []).map(t => `${t.id}::${s.name} > ${t.name}`)
  )
  if (!options.length) { alert('Carga los temas primero (abre el accordion de asignaturas)'); return }
  const choice = prompt(`Elige tema (n�mero):\n${options.map((o, i) => `${i + 1}. ${o.split('::')[1]}`).join('\n')}`)
  const idx = parseInt(choice) - 1
  if (isNaN(idx) || idx < 0 || idx >= options.length) return
  const topicId = options[idx].split('::')[0]
  const { error } = await addPlannedSession(topicId, date)
  if (error) { alert('Error al a�adir sesi�n'); return }
  // Recargar ese d�a
  const { data } = await getPlannedSessionsForWeek(date, date)
  state.plannedByDate[date] = data
  renderDaySessions(date, data)
}

async function handleDeletePlanned(psId, date) {
  const { error } = await deletePlannedSession(psId)
  if (error) return
  state.plannedByDate[date] = (state.plannedByDate[date] ?? []).filter(ps => ps.id !== psId)
  renderDaySessions(date, state.plannedByDate[date])
}
```

#### 4.2 Verificar

- [ ] 7 d�as visibles como lista
- [ ] `[+] A�adir` abre prompt con temas
- [ ] Sesi�n aparece con `[1] Nombre Tema`
- [ ] Borrar sesi�n actualiza la lista
- [ ] Cobertura se actualiza tras a�adir

**Archivos a modificar:**
- `src/academic/academic-ui.js` (a�adir funciones del planificador)
- `index.html` (div `#planner-root`)

---

## ?? Phase 5: Cobertura (badge visual en asignaturas)

**Objetivo:** Mostrar 3 n�meros simples por asignatura: `Estimado / Planificado / Completado` con estado visual.

### Estado semaf�rico

```javascript
// En academic-store.js (ya definido)
export function coverageStatus({ estimated, planned }) {
  if (planned >= estimated) return 'ok'       // ? verde
  return 'warning'                            // ?? amarillo
}
```

### Badge en la tarjeta de asignatura

Ya implementado en `renderSubjectCard` (Phase 3):
```html
<span class="coverage-badge ${status}">
  ${statusIcon} ${completed}/${planned}/${estimated}
</span>
```

### CSS para los badges

A�adir a `src/academic/academic.css`:

```css
.coverage-badge {
  font-size: 0.75rem;
  padding: 2px 6px;
  border-radius: 10px;
  font-variant-numeric: tabular-nums;
}
.coverage-badge.ok      { background: rgba(46,204,113,.15); color: #2ecc71; }
.coverage-badge.warning { background: rgba(255,193,7,.12);  color: #ffc107; }
.coverage-badge.danger  { background: rgba(255,107,107,.12); color: #ff6b6b; }
```

### Cu�ndo recalcular

- Al cargar la app: 1 llamada a `getCoverageForSubjects()`
- Tras completar un pomodoro (Phase 6): llamar `loadAndRender()`
- Tras a�adir/borrar sesi�n planificada: llamar `loadAndRender()`
- **Nunca en polling. Siempre on-demand.**

#### Verificar

- [ ] Badge muestra `? 3/5/8` o `?? 1/2/8`
- [ ] Al a�adir sesi�n planificada el badge cambia
- [ ] Al completar pomodoro el badge cambia

---

## ?? Phase 6: Pomodoro Bridge

**Objetivo:** Conectar el timer existente con las sesiones planificadas. **Sin tocar la l�gica existente de app.js.**

### Tareas

#### 6.1 A�adir hooks al final de `app.js`

```javascript
// A�adir AL FINAL de app.js, despu�s de todo el c�digo existente
// Pomodoro Bridge � integraci�n con panel acad�mico

window.__academicBridge = {
  activeTopicId: null,
  activePlannedId: null
}

// El UI acad�mico puede setear el tema activo antes de arrancar el timer
// Llamar esto cuando el usuario selecciona un tema en el planificador:
window.setAcademicSession = function({ topicId, plannedId = null }) {
  window.__academicBridge.activeTopicId = topicId
  window.__academicBridge.activePlannedId = plannedId
}

// Escuchar cuando se completa un pomodoro
// Este evento se emite desde el timer (ver siguiente paso)
window.addEventListener('pomodoro-session-complete', async () => {
  const { activeTopicId, activePlannedId } = window.__academicBridge
  if (!activeTopicId) return

  const { logSession, completePlannedSession } = await import('./src/academic/academic-api.js')
  await logSession(activeTopicId, activePlannedId)
  if (activePlannedId) {
    await completePlannedSession(activePlannedId)
    window.__academicBridge.activePlannedId = null
  }

  // Refrescar cobertura
  window.dispatchEvent(new CustomEvent('academic-refresh'))
})
```

#### 6.2 Emitir el evento en el timer

Buscar en `app.js` donde se completa un pomodoro (donde se reproduce el sonido de finalizaci�n) y a�adir:

```javascript
// Buscar la funci�n donde termina el timer de focus y a�adir:
window.dispatchEvent(new CustomEvent('pomodoro-session-complete'))
```

#### 6.3 Escuchar el refresh en el UI acad�mico

En `academic-ui.js`:

```javascript
// Al final de mountAcademicPanel()
window.addEventListener('academic-refresh', loadAndRender)
```

#### 6.4 Verificar

- [ ] Completar un pomodoro crea una fila en `session_logs`
- [ ] Si hab�a sesi�n planificada, se marca `completed = true`
- [ ] Badge de cobertura se actualiza tras completar
- [ ] Sin tema activo, no se crea nada (no hay crash)

**Archivos a modificar:**
- `app.js` (a�adir bridge al final)
- `src/academic/academic-ui.js` (escuchar `academic-refresh`)

---

## ?? Phase 7: Pulido UX

**Objetivo:** Edge cases, validaciones, estilos finales.

### Checklist

- [ ] Formularios de `prompt()` reemplazados por inline forms propios (si el UX lo requiere)
- [ ] Estado vacío en planificador (`— Sin sesiones hoy`)
- [ ] Loading state mientras cargan datos de Supabase (spinner o skeleton)
- [ ] Error state si Supabase falla (mensaje discreto)
- [ ] Asignatura sin examen próximo: mostrar fecha en texto relativo (`en 5 días`)
- [ ] Modo local (sin login): los datos de `academic-store` viven en localStorage
- [ ] Responsive: panel académico no rompe en móvil
- [ ] CSS final en `src/academic/academic.css` (separado de global.css)

---

## 🚀 Orden de ejecución

```
Phase 1 → Supabase + auth modal funcionando
Phase 2 → API + store (solo JS, probar desde consola)
Phase 3 → Acordeón de asignaturas/temas visible
Phase 4 → Planificador de semana visible + pomodoros añadibles
Phase 5 → Badges de cobertura funcionando
Phase 6 → Pomodoro bridge conectado
Phase 7 → Pulido final
```

Cada fase es autónoma: no implementes nada de la siguiente hasta que la anterior pase todos los checkboxes.

---

**Duración total estimada:** 15-20h (simplificado respecto al plan original)
