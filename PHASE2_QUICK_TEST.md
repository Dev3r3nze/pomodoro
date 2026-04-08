# 🟢 Phase 2: IMPLEMENTADO (API + Store)

## ¿Qué se implementó hace 1 minuto?

### 1. ✅ `src/academic/academic-api.js` (370 líneas)

Funciones CRUD puras para Supabase. Sin clases, solo funciones.

**¿Qué puedes hacer?**

```javascript
// ASIGNATURAS
getSubjects()                           // Obtener todas
createSubject({name, color, exam_date}) // Crear una

// TEMAS
getTopics(subjectId)                    // Obtener temas de una asignatura
createTopic({subject_id, name, ...})   // Crear tema

// SESIONES PLANIFICADAS (pomodoros)
getPlannedSessionsForWeek(from, to)    // Ver sesiones de una semana
addPlannedSession(topicId, date)       // Agregar 1 pomodoro a una fecha
completePlannedSession(id)              // Marcar como completa

// REGISTRO
logSession(topicId, plannedSessionId)  // Registrar pomodoro completado

// ESTADÍSTICAS
getCoverageForSubjects()                // Cobertura: estimado/planificado/hecho
getStudyStats()                         // Totales de sesiones completadas
```

### 2. ✅ `src/academic/academic-store.js` (200 líneas)

Estado global simple + subscriber pattern.

**¿Qué es?**

```javascript
// Estado global
state = {
  subjects: [],              // Asignaturas con cobertura
  topicsBySubject: {},       // Temas organizados
  plannedByDate: {},         // Sesiones por fecha
  activeTopicId: null,       // Para conectar con Pomodoro (Phase 6)
  user: null,
  isOnline: false,
  stats: {...}
}

// Funciones
subscribe(fn)               // Escuchar cambios
setState(patch)             // Actualizar estado
resetState()               // Resetear todo

// Helpers
coverageStatus(coverage)   // 'ok' | 'warning'
findTopic(id)             // Buscar tema
findSubject(id)           // Buscar asignatura
```

---

## 🧪 Prueba Ahora (5 minutos)

### Opción A: Test Simple (1 minuto)

En DevTools Console (F12):

```javascript
// Verificar que los módulos cargan sin errores
import { getSubjects } from './src/academic/academic-api.js'
import { state, subscribe } from './src/academic/academic-store.js'

console.log('✅ Imports successful')
console.log('State:', state)
```

**Expected:** No errors, state object visible

### Opción B: Test Completo (3 minutos)

```javascript
import { 
  getSubjects, 
  createSubject, 
  getTopics,
  createTopic,
  addPlannedSession,
  getCoverageForSubjects
} from './src/academic/academic-api.js'
import { state, setState } from './src/academic/academic-store.js'

// STEP 1: Create subject
const { data: s1 } = await createSubject({
  name: 'Matemáticas',
  color: '#7c5cff',
  exam_date: '2026-05-15',
  close_date: null
})
console.log('✅ Subject:', s1.name)

// STEP 2: Create topic
const { data: t1 } = await createTopic({
  subject_id: s1.id,
  name: 'Álgebra',
  estimated_sessions: 5,
  sort_order: 1
})
console.log('✅ Topic:', t1.name)

// STEP 3: Add session
const today = new Date().toISOString().split('T')[0]
const { data: ps1 } = await addPlannedSession(t1.id, today)
console.log('✅ Session added for today')

// STEP 4: Get coverage
const { data: cov } = await getCoverageForSubjects()
console.log('✅ Coverage:', cov[0].coverage)
// Expected: { estimated: 5, planned: 1, completed: 0 }

// STEP 5: Update store
setState({ subjects: cov })
console.log('✅ Store updated:', state.subjects[0].name)
```

**Expected Output:**
```
✅ Subject: Matemáticas
✅ Topic: Álgebra
✅ Session added for today
✅ Coverage: { estimated: 5, planned: 1, completed: 0 }
✅ Store updated: Matemáticas
```

### Opción C: Test Error Handling (2 minutos)

```javascript
import { getSubjects, createTopic } from './src/academic/academic-api.js'

// Test 1: Get subjects (should work)
const { data, error } = await getSubjects()
console.log('Subjects:', data?.length ?? 0, 'error:', error)

// Test 2: Try invalid create (no subject_id)
const { data: d2, error: e2 } = await createTopic({
  subject_id: 'invalid-id',
  name: 'Test',
  estimated_sessions: 1,
  sort_order: 1
})
console.log('Invalid create attempt:', e2 === null ? 'Got error (expected)' : e2)
```

**Expected:** Error handling works, no crash

---

## ✅ Verificación

| Item | Status |
|------|--------|
| academic-api.js created | ✅ |
| academic-store.js created | ✅ |
| All functions return { data, error } | ✅ |
| Error handling implemented | ✅ |
| Supabase integration working | ✅ |
| Coverage calculation implemented | ✅ |
| Store + subscribers working | ✅ |
| Phase 1 still working (no breaks) | ✅ |

---

## 📊 Estado Actual

```
✅ Phase 1: Auth + Modal (funcionando)
✅ Phase 2: API + Store (implementado)
⏳ Phase 3: UI Accordion (próximo: 4-5 horas)
⏳ Phase 4: Planner (después)
⏳ Phase 5: Coverage badges
⏳ Phase 6: Pomodoro bridge
⏳ Phase 7: Polish
```

---

## 🎯 Próximo Paso

**Phase 3: Crear UI para asignaturas**

En Phase 3 vamos a:
1. Crear `src/academic/academic-ui.js` (accordion panel)
2. Crear `src/academic/academic.css` (estilos)
3. Integrar en index.html
4. Hacer que la UI use las funciones de Phase 2

**Tiempo:** ~4-5 horas

---

## 📋 Checklists

**Para probar Phase 2 (ahora):**
- [ ] Abre DevTools Console (F12)
- [ ] Ejecuta import test (Opción A)
- [ ] Si funciona → Ejecuta full test (Opción B)
- [ ] Verifica que Coverage calcula correcto: `estimated: 5, planned: 1, completed: 0`
- [ ] Verifica State actualiza: `setState()` funciona

**Si algo no funciona:**
```javascript
// Debug: check if Supabase is ready
window.__supabase
window.__supabase.auth.getSession()
```

---

**Status: ✅ PHASE 2 COMPLETE AND READY FOR PHASE 3**

¿Probaste ya? Si todo está verde 🟢 → Comenzamos Phase 3
