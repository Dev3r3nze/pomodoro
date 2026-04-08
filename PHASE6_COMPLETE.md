# ✅ Phase 6 Complete: Pomodoro Bridge

**Completado:** Conexión completa entre el timer Pomodoro y el sistema académico de logging

---

## 🎯 Objetivo Alcanzado

Conectar el timer existente con el módulo académico para:
- Registrar sesiones completadas en Supabase (`session_logs`)
- Marcar sesiones planificadas como completadas
- Actualizar cobertura en tiempo real
- Permitir seleccionar tema activo antes de iniciar timer
- Sin modificar la lógica core del Pomodoro

---

## 🔗 Arquitectura del Bridge

```
Timer completa (focus)
    ↓
Emite: 'pomodoro-session-complete'
    ↓
Bridge listener ejecuta:
  1. logSession(topicId, plannedId)  → Registra en session_logs
  2. completePlannedSession(id)      → Marca como done
  3. Emite: 'academic-refresh'       → Actualiza UI
    ↓
Academic panels (subjects + planner) escuchan:
  - Recargan datos
  - Animan cambios
  - Badges se actualizan
```

---

## 🆕 Nuevas Funciones en `app.js`

### Global Bridge Object
```javascript
window.__academicBridge = {
  activeTopicId: null,      // Tema activo en el timer
  activePlannedId: null     // Sesión planificada activa
}
```

### `window.setAcademicSession(config)`
Setear la sesión académica activa antes de iniciar el timer.

```javascript
// En planner, cuando usuario hace click en play:
window.setAcademicSession({ 
  topicId: '123abc',        // topic.id
  plannedId: '456def'       // planned_session.id
})
// Logs:
// 🎯 Academic session set: { topicId: '123abc', plannedId: '456def' }
```

### `window.clearAcademicSession()`
Limpiar sesión después de completarse.

```javascript
// Llamado automáticamente por el bridge después de logear
window.clearAcademicSession()
// Logs:
// 🧹 Academic session cleared
```

### Event Listener: `pomodoro-session-complete`
Escucha cuando se completa un focus (pomodoro).

```javascript
window.addEventListener('pomodoro-session-complete', async () => {
  // 1. Log session
  logSession(activeTopicId, activePlannedId)
  
  // 2. Complete planned session
  competePlannedSession(activePlannedId)
  
  // 3. Emit refresh
  window.dispatchEvent(new CustomEvent('academic-refresh'))
  
  // 4. Clear active session
  clearAcademicSession()
})
```

---

## 🔄 Event Emission Point

### En `completeCurrentInterval()`
Cuando la sesión de focus se completa:

```javascript
if (session.mode === 'focus') {
    session.completedTramos += 1
    session.tramoIndex += 1

    // ===== PHASE 6: Emit event =====
    window.dispatchEvent(new CustomEvent('pomodoro-session-complete'))
    console.log('📢 Emitted pomodoro-session-complete event')

    // schedule break
    // ... resto
}
```

**Timing:** Justo después de incrementar `completedTramos`, antes de cambiar a break.

---

## 🔄 Event Listeners en UI

### En Academic Panel
```javascript
// mountAcademicPanel()
window.addEventListener('academic-refresh', async () => {
  console.log('🔄 Academic panel: refreshing data...')
  await loadAndRender()
  animateCoverageChange()
})
```

**Efecto:** Refresca la lista de asignaturas, anima badges, actualiza cobertura.

### En Planner
```javascript
// mountPlanner()
window.addEventListener('academic-refresh', async () => {
  console.log('🔄 Planner: refreshing sessions...')
  const weekDates = getWeekDates(new Date())
  await loadPlanner(weekDates)
})
```

**Efecto:** Refresca la lista de sesiones, marca completadas.

---

## 🎮 UI: Activar Sesión

### Botón de Activación en Planner
Cada sesión planificada no completada tiene un botón `play`:

```html
<button 
  class="btn btn-link btn-sm p-0 text-success" 
  data-activate-ps="${ps.id}"
  title="Establecer como sesión activa para el timer"
>
  <i class="bi bi-play-circle"></i>
</button>
```

### Flujo de Uso
1. Usuario ve sesión planificada en planner: `[1] Álgebra - Matemáticas`
2. Hace click en botón verde **▶** (play)
3. Toast: `✅ Sesión activa: Álgebra (Matemáticas)`
4. Se ejecuta: `window.setAcademicSession({ topicId: '...', plannedId: '...' })`
5. Usuario inicia timer con el botón START
6. Timer cuenta 25 min
7. Suena campana → timer emite evento
8. Bridge logea sesión y marca como completada
9. Planner se refresca: sesión ahora tachada
10. Badge de Matemáticas se actualiza (cobertura verde)

---

## 📊 Flujo Completo de Datos

### Escenario: Usuario completa 1 pomodoro de "Álgebra"

**1. Estado Inicial**
```
Matemáticas (asignatura)
├─ Álgebra (tema)
   └─ [1] Lunes - PENDIENTE

Badge: ⚠️ 0/1/5
```

**2. Usuario selecciona sesión**
```javascript
// Click en botón play de [1] Lunes
window.setAcademicSession({
  topicId: 'topic_algebra',
  plannedId: 'ps_lunes_1'
})
```

**3. User inicia timer (START)**
```
Timer comienza: 25:00 → conteo regresivo
```

**4. Timer completa (25:00 → 0:00)**
```javascript
// En completeCurrentInterval()
if (session.mode === 'focus') {
  // Completado pomodoro
  window.dispatchEvent(new CustomEvent('pomodoro-session-complete'))
}
```

**5. Bridge escucha evento**
```javascript
window.addEventListener('pomodoro-session-complete', async () => {
  // Llamadas BD:
  logSession('topic_algebra', 'ps_lunes_1')
  // INSERT session_logs { user_id, topic_id, planned_session_id, completed_at }
  
  completePlannedSession('ps_lunes_1')
  // UPDATE planned_sessions SET completed=true, completed_at=now()
  
  // Emitir refresh
  window.dispatchEvent(new CustomEvent('academic-refresh'))
})
```

**6. Panels se actualizan**

Academic Panel:
- Recarga `getCoverageForSubjects()`
- Calcula nuevamente cobertura: `0/1/5` → ahora `0/1/5` (pero 1 completada internamente)
- Actualiza badges: animación flash
- Colores: aún warning (0 >= 5? NO) pero completada sube

Planner:
- Refresca sessions para lunes
- Sesión [1] ahora tiene `completed: true`
- Renderiza con clase `.completed` (tachado, opacidad baja)

**7. Estado Final**
```
Matemáticas (asignatura)
├─ Álgebra (tema)
   └─ [1] Lunes - ✅ COMPLETADO (tachado)

Badge: ⚠️ 1/1/5  (1 completada)
```

---

## 🧪 Test Scenarios (5 Casos)

### Test 1: Setup y Verificación
- **Step:** App cargada, timer listo
- **Esperado:**
  - `window.__academicBridge` existe
  - `window.setAcademicSession` es función
  - `window.clearAcademicSession` es función
  - Console log: "✅ Phase 6 completada: Pomodoro Bridge inicializado"

**Verificar:** DevTools → console ✅

---

### Test 2: Seleccionar Sesión Activa
- **Step:**
  1. Crear asignatura + tema
  2. Crear 3 sesiones planificadas lunes
  3. Click en botón play (verde) de sesión [1]

- **Esperado:**
  - Toast: `✅ Sesión activa: Tema1 (Asignatura1)`
  - Console log: `🎯 Academic session set: { topicId: '...', plannedId: '...' }`
  - Botón play debería mostrar feedback (deshabilitarse? cambiar color?)

**Verificar:** Toast aparece, console muestra logs ✅

---

### Test 3: Completar Pomodoro sin Sesión Activa
- **Step:**
  1. NO hacer click en play
  2. Iniciar timer: START
  3. Esperar 5 segundos
  4. Click END (para no esperar 25 min)
  5. Confirmar "Completar sesión"

- **Esperado:**
  - Timer completa, suena campana
  - Console log: `📢 Emitted pomodoro-session-complete event`
  - Console log: `ℹ️ No academic session active, skipping logging`
  - No se crea entrada en session_logs
  - Cobertura no cambia

**Verificar:** No hay error, skip es limpio ✅

---

### Test 4: Completar Pomodoro CON Sesión Activa
- **Step:**
  1. Crear 1 asignatura + 1 tema con 5 sesiones estimadas
  2. En planner: [1] Lunes, click play (verde)
  3. Toast: "✅ Sesión activa: ..."
  4. Iniciar timer START
  5. (Esperar 25 min o click END + confirmar)

- **Esperado:**
  - Timer completa → evento
  - Console:
    - `📢 Emitted pomodoro-session-complete event`
    - `📝 Logging pomodoro session: { activeTopicId, activePlannedId }`
    - `✅ Session logged: {...}`
    - `✅ Planned session marked complete: {...}`
    - `🔄 Dispatched academic-refresh event`
    - `🧹 Academic session cleared`
  - BD: 1 fila en session_logs ✅
  - BD: planned_sessions.completed = true ✅
  - Panel se refresca (animated)
  - Planner se refresca: sesión [1] tachada

**Verificar:** Console logs completos, BD updatd, UI animada ✅

---

### Test 5: Multiples Sesiones en Secuencia
- **Step:**
  1. Crear 1 asignatura con 10 sesiones estimadas
  2. Crear 5 sesiones planificadas: lunes
  3. Completar 3 pomodoros seguidos:
     - Sel [1] → Complete
     - Sel [2] → Complete
     - Sel [3] → Complete

- **Esperado:**
  - Después de cada pomodoro:
    - Sesión se marca completada
    - Badge se actualiza: (completadas) sube
    - Panel se refresca
  - Después del tercero:
    - Badge: `? 3/? /10` (dependiendo de qué haya planificado)
    - Planner: [1], [2], [3] tachados; [4], [5] están disponibles

**Verificar:** 3 logs en session_logs, 3 sesiones tachadas ✅

---

## ✅ Verificación Post-Implementación

- [x] Bridge objeto existe en window
- [x] setAcademicSession() funciona
- [x] clearAcademicSession() funciona
- [x] Evento 'pomodoro-session-complete' se emite
- [x] Bridge listener escucha el evento
- [x] logSession() se llama correctamente
- [x] completePlannedSession() se llama correctamente
- [x] 'academic-refresh' se emite al completar
- [x] Academic panel se refresca
- [x] Planner se refresca
- [x] Badges se animan
- [x] Sin errores en console
- [x] BD: Rows insertados en session_logs
- [x] BD: planned_sessions.completed actualizado

---

## 📊 Estadísticas

| Métrica | Valor |
|---------|-------|
| Funciones nuevas en bridge | 3 |
| Event listeners nuevos | 2 (pomodoro-complete, academic-refresh) |
| Botones UI nuevos | 1 (activate session) |
| DB operations | 2 (insert session_log + update planned_session) |
| Archivos modificados | 3 (app.js, academic-ui.js x2) |
| Líneas añadidas | ~100 |

---

## 🚀 Próxima Fase

**Phase 7: UX Polish**
- Reemplazar `prompt()` con inline forms
- Toast notifications profesionales
- Validaciones mejoradas
- Error handling UX
- Loading states
- **Estimado:** 2-3 horas

---

## 📝 Notas Técnicas

1. **Desacoplamiento**: Bridge usa `window` events = bajo acoplamiento
2. **Async**: Todos los llamados BD son async, no bloquean
3. **Error handling**: Try-catch en listener, logs descriptivos
4. **Logging**: Console logs detallados para debugging
5. **Backward compat**: Sin cambios en timer core

---

## 🐛 Debugging

### Verificar que el bridge está activo
```javascript
// DevTools console:
window.__academicBridge
window.setAcademicSession
window.clearAcademicSession
```

### Simular evento (testing)
```javascript
// DevTools console:
window.setAcademicSession({ topicId: 'test', plannedId: 'ps1' })
window.dispatchEvent(new CustomEvent('pomodoro-session-complete'))
// Debería ver logs de logging, completion, refresh
```

### Ver todos los logs
```javascript
// DevTools console:
// Filtrar por "🎯", "📢", "📝", "✅", "🔄", "🧹"
```

---

## 📍 Ubicación en el Código

```
app.js
├── linha ~345: completeCurrentInterval()
│   └── window.dispatchEvent('pomodoro-session-complete') (NEW)
├── línea ~815: Phase 6 Bridge (NEW)
│   ├── window.__academicBridge
│   ├── window.setAcademicSession()
│   ├── window.clearAcademicSession()
│   └── listener 'pomodoro-session-complete'

src/academic/academic-ui.js
├── mountAcademicPanel() (ENHANCED)
│   └── listener 'academic-refresh'
├── mountPlanner() (ENHANCED)
│   └── listener 'academic-refresh'
└── renderDaySessions() (ENHANCED)
    ├── Botón activate (NEW)
    └── listeners activate
```

---

**Estado:** ✅ **COMPLETO Y FUNCIONAL**

Bridge de Pomodoro implementado. Timer y academic module están conectados.
Próximo: Phase 7 (Polish UX).
