# ⚡ Phase 6 Quick Test (5 minutos)

**Objetivo:** Verificar que el bridge Pomodoro ↔ Academic funciona end-to-end

---

## ✅ Pre-Test Checklist

- [ ] Browser abierto en `http://localhost:5500`
- [ ] Logged in con usuario válido
- [ ] DevTools console abierto (F12)
- [ ] Terminal con servidor corriendo

---

## 🧪 Test Flow (5 pasos)

### 1️⃣ Setup: Crear Tema + Sesión Planificada (1 min)

**En Academic Panel:**

1. Click en **New Subject** 
   - Name: `TestSubject`
   - Save

2. Click en **New Topic**
   - Subject: `TestSubject`
   - Name: `TestTopic`
   - Estimated: `5`
   - Save

**Expected:** Topic aparece en lista

---

### 2️⃣ Planner: Crear Sesión (1 min)

**En Planner:**

1. Click en **+** (add button) para Lunes
2. Seleccionar `TestTopic (TestSubject)`
3. Click **Add**

**Expected:** 
- Aparece `[1] TestTopic - TestSubject` en Lunes
- Botón verde ▶️ visible (no completada)

---

### 3️⃣ Activar Sesión (30 seg)

1. Click en botón verde ▶️ junto a sesión

**Expected:**
- Toast verde: `✅ Sesión activa: TestTopic (TestSubject)`
- Console log: `🎯 Academic session set: { topicId: '...', plannedId: '...' }`

---

### 4️⃣ Completar Pomodoro (2 min 30 seg)

**Opción A (Real):**
1. Click **START** button en timer
2. Esperar 25 minutos completos
3. Suena campana automáticamente

**Opción B (Fast Test - Recomendado):**
1. Click **START** button
2. Esperar 5 segundos
3. Click **END** button
4. Click "✅ Yes, complete this pomodoro" en modal

**Expected al terminar:**
- Console log: `📢 Emitted pomodoro-session-complete event`
- Console log: `📝 Logging pomodoro session...`
- Console log: `✅ Session logged`
- Console log: `✅ Planned session marked complete`
- Console log: `🔄 Dispatched academic-refresh event`

---

### 5️⃣ Verificar Actualizaciones (1 min)

**Planner:**
- [ ] Sesión [1] ahora está tachada (strikethrough + opacidad baja)
- [ ] Botón play desaparece (no hay más botón verde)

**Academic Panel (Top):**
- [ ] Badge de `TestSubject` ha cambiado (animación)
- [ ] Cobertura ahora muestra: `1/5` (1 completada de 5 estimadas)

**Database (opcional):**
```javascript
// DevTools console:
// Ejecutar en supabase client:
const { data } = await supabase
  .from('session_logs')
  .select('*')
  .eq('user_id', 'YOUR_USER_ID') // tu user_id
  .order('created_at', { ascending: false })
  .limit(1)

console.log(data)
// Deberías ver 1 fila con topic_id, planned_session_id, completed_at
```

---

## 🐛 Troubleshooting

| Problema | Causa | Solución |
|----------|-------|----------|
| No hay toast al activar | JS error | F12 → Console → buscar errores |
| No se emite evento | Bridge no iniciado | Reload page, verificar app.js línea 815 |
| Sesión no se marca complete | DB error | Console → buscar "❌" logs |
| Badges no se actualizan | academic-refresh no escuchado | Verificar listeners en academic-ui.js |
| Planner no se refresca | async error | Ver console por promises rechazados |

---

## ✅ Success Criteria

- [x] Toast "Sesión activa" aparece
- [x] Console logs para cada paso (🎯 → 📢 → 📝 → ✅ → 🔄)
- [x] Sesión tachada en planner
- [x] Badge actualizado
- [x] Sin errores en console
- [x] 1 row en session_logs (si verificas BD)

---

## 📊 Expected Console Output

```
🎯 Academic session set: { 
  activeTopicId: 'e4d...',
  activePlannedId: '8a9...'
}

📢 Emitted pomodoro-session-complete event

📝 Logging pomodoro session: {
  activeTopicId: 'e4d...',
  activePlannedId: '8a9...'
}

✅ Session logged: {
  id: '123',
  user_id: '456',
  topic_id: 'e4d...',
  planned_session_id: '8a9...',
  completed_at: '2025-01-15T10:30:00Z'
}

✅ Planned session marked complete: {
  id: '8a9...',
  completed: true,
  completed_at: '2025-01-15T10:30:00Z'
}

🔄 Dispatched academic-refresh event

🧹 Academic session cleared

🔄 Academic panel: refreshing data...
✅ Cobertura actualizada con animación

🔄 Planner: refreshing sessions...
✅ Sesión marcada como completada
```

---

## 🚀 Next

Si todo pasa → Phase 7: UX Polish ✅

Si algo falla → Revisar:
1. Console para errores específicos
2. Network tab → buscar failed requests
3. Verificar que academic-api.js funciona (llamadas a logSession, etc)
4. Verificar conexión a Supabase

---

**Tiempo estimado:** 5-8 minutos

**Resultado esperado:** 100% tests pasan ✅
