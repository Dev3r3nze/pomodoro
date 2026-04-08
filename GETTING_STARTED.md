# 🚀 Getting Started - Guía Completa de Integración

**Tu app hoy:** Pomodoro + tasks locales (localStorage)  
**Tu app después:** Pomodoro + Gestión académica + Persistencia en Supabase  
**Tiempo total:** 15-20 horas (en 7 fases claras)  
**Complejidad:** Media (sin sorpresas)  

---

## 📖 Antes de Empezar: Lee Esto

1. **[ARCHITECTURE.md](ARCHITECTURE.md)** (10 min)
   - Qué es lo nuevo y cómo se estructura
   - Concepto clave: 1 fila en `planned_sessions` = 1 pomodoro

2. **[DATABASE.md](DATABASE.md)** (15 min)
   - Schema nueva simplificada
   - 5 tablas: auth, subjects, topics, planned_sessions, session_logs

3. **[IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)** (referencia)
   - 7 fases con tareas específicas
   - Código listo para copiar

---

## 🎯 Plan de 7 Fases

| Phase | Objeto | h | Nuevo? |
|-------|--------|---|--------|
| **1** | Auth + Supabase | 2-3h | ✅ Modal login |
| **2** | API + State | 3-4h | ✅ CRUD functions |
| **3** | UI Asignaturas | 4-5h | ✅ Panel accordion |
| **4** | Planificador | 4-5h | ✅ Lista semanal |
| **5** | Coverage badges | 1-2h | ✅ Indicadores |
| **6** | Pomodoro bridge | 2-3h | ✅ Conexión timer |
| **7** | Pulido UX | 2-3h | ✅ Refinamientos |
| **Total** | **Completo** | **18-25h** | **100%** ✅ |

---

## 🔄 Flujo por Fase

### Phase 1: Setup Supabase + Auth (2-3h)

**Qué conseguiras:** App con login opcional, Pomodoro sigue igual

**Pasos:**
1. Crear proyecto Supabase (supabase.com)
2. Ejecutar SQL de DATABASE.md
3. Usar código de `src/auth/supabase-client.js` (ya creado)
4. Usar código de `src/auth/auth-modal.js` y `.css` (ya creado)
5. Integrar en `index.html` al final

**Test:**
- Modal aparece al cargar
- Puedo registrarme
- Puedo entrar/salir
- Pomodoro sigue funcionando

**Archivos:**
- ✅ `src/auth/supabase-client.js` (listo, falta URLs)
- ✅ `src/auth/auth-modal.js` (listo)
- ✅ `src/auth/auth-modal.css` (listo)

---

### Phase 2: API + State (3-4h)

**Qué conseguiras:** Funciones de CRUD en memory, sin UI aún

**Pasos:**
1. Crear `src/academic/academic-api.js` con funciones CRUD
2. Crear `src/academic/academic-store.js` con estado global
3. Probar desde consola del navegador

**Test:**
```javascript
// Desde consola
import { getSubjects, createSubject } from './src/academic/academic-api.js'
const { data } = await getSubjects()  // debe devolver []
const { data: s } = await createSubject({ name: 'Math', exam_date: '2026-04-20', color: '#7c5cff' })
// Verificar en Supabase dashboard
```

**Archivos a crear:**
- `src/academic/academic-api.js`
- `src/academic/academic-store.js`

---

### Phase 3: UI Asignaturas (4-5h)

**Qué conseguiras:** Panel con acordeón de asignaturas/temas visible

**Pasos:**
1. Crear `src/academic/academic-ui.js` con:
   - `mountAcademicPanel()` → renderiza acordeón
   - Eventos para +Asignatura, +Tema, eliminar
   - Badge con coverage (estimado/planificado/hecho)
2. Añadir div en `index.html` en left panel
3. Importar y montar en `app.js`
4. Crear `src/academic/academic.css` con estilos

**UI esperada:**
```
📚 Asignaturas        [+ Agregar]
├─ 🟣 Matemáticas      ⚠️ 0/0/1      (1 día)
│  📖 Temas
│  └─ Álgebra Lineal   1p  [x]
│  └─ Cálculo          2p  [x]
│  [+] Agregar tema
│
└─ 🟢 Historia         ✅ 2/2/2       (10 días)
```

**Archivos a crear:**
- `src/academic/academic-ui.js`
- `src/academic/academic.css`

---

### Phase 4: Planificador Semanal (4-5h)

**Qué conseguiras:** Vista de 7 días donde veo y agrego sesiones planificadas

**Pasos:**
1. En `academic-ui.js`, agregar funciones:
   - `mountPlanner()` → renderiza semana actual
   - `handleAddSession()` → elegir tema y día
   - `renderDaySessions()` → mostrar sesiones de ese día
2. Añadir div en `index.html` para el planificador
3. Estilos en `academic.css`

**UI esperada:**
```
Planificador semanal   [← →]
Lun 8
[1] Álgebra - Matemáticas  [x]
[2] Cálculo - Matemáticas  [x]
[+] Agregar

Mar 9
[+] Agregar

... (resto de días)
```

**Archivos a modificar:**
- `src/academic/academic-ui.js` (agregar mount Planner)
- `src/academic/academic.css` (agregar estilos)
- `index.html` (agregar div para planner)

---

### Phase 5: Coverage Badges (1-2h)

**Qué conseguiras:** Badges con 3 números por asignatura

**Estado visual:**
- ✅ Verde si `planned >= estimated`
- ⚠️ Amarillo si `planned < estimated`

**Pasos:**
1. Usar función `getCoverageForSubjects()` de `academic-api.js`
2. Mostrar badge en `renderSubjectCard()`
3. Actualizar al agregar/eliminar sesiones

**Badge:** `⚠️ 0/2/4` = (completado/planificado/estimado)

**Archivos a modificar:**
- `src/academic/academic-ui.js` (usar coverage)
- `src/academic/academic.css` (estilos badge)

---

### Phase 6: Pomodoro Bridge (2-3h)

**Qué conseguiras:** Al completar un pomodoro, se registra automáticamente

**Pasos:**
1. Al final de `app.js`, agregar hooks:
   - `window.__academicBridge` (estado)
   - `window.setAcademicSession()` (setter)
   - Listener de `'pomodoro-session-complete'` (evento)
2. En el timer de `app.js`, emitir evento cuando termina concentración
3. En `academic-ui.js`, escuchar `'academic-refresh'`

**Flujo:**
```
Usuario click en sesión del planificador
  ↓
academic-ui.js → window.setAcademicSession({ topicId, plannedId })
  ↓
Usuario inicia pomodoro (botón Iniciar sesión)
  ↓
Timer corre 25 min
  ↓
Timer termina → emite 'pomodoro-session-complete'
  ↓
academic-api.js → logSession() + completePlannedSession()
  ↓
Coverage se actualiza
```

**Archivos a modificar:**
- `app.js` (agregar hooks al final)
- `src/academic/academic-ui.js` (escuchar refresh)
- `src/academic/academic-api.js` (agregar logSession)

---

### Phase 7: Pulido UX (2-3h)

**Qué conseguiras:** App pulida, sin errores, responsive

**Checklist:**
- [ ] Estados vacíos bonitos (`— Sin sesiones hoy`)
- [ ] Loading estados (spinner mientras carga)
- [ ] Error handling (si Supabase falla)
- [ ] Modo local funciona (localStorage fallback)
- [ ] Responsive en mobile
- [ ] Validaciones completes
- [ ] CSS final perfecto

**Archivos:**
- Todos (refinamientos)

---

## ✅ Verificación por Phase

**Phase 1 OK?**
- [ ] Modal de auth aparece
- [ ] Puedo registrarme
- [ ] Puedo entrar
- [ ] Token en localStorage
- [ ] Pomodoro intacto

**Phase 2 OK?**
- [ ] `getSubjects()` devuelve rray
- [ ] `createSubject()` crea fila
- [ ] Data en Supabase dashboard
- [ ] Sin errores de consola

**Phase 3 OK?**
- [ ] Panel accordion visible
- [ ] +Asignatura crea sujeto
- [ ] +Tema dentro de asignatura
- [ ] Badge muestra estado

**Phase 4 OK?**
- [ ] 7 días visibles
- [ ] +Agregar sesión funciona
- [ ] Sesiones aparecen en el día
- [ ] Borrar sesión funciona

**Phase 5 OK?**
- [ ] Badge actualiza al agregar sesión
- [ ] Color cambia (verde/amarillo)
- [ ] Números correctos

**Phase 6 OK?**
- [ ] Completar pomodoro → session_log creado
- [ ] Coverage se actualiza
- [ ] Sin crashes

**Phase 7 OK?**
- [ ] Sin errores de consola
- [ ] Mobile responsive
- [ ] Todo funciona smooth

---

## 📚 Archivos Clave

### Que NO Tocas
- ✅ `index.html` (cambios mínimos: agrega divs)
- ✅ `app.js` (cambios mínimos: hooks al final)
- ✅ `global.css` (NO cambios)

### Que Creas
- `src/auth/supabase-client.js` ✅ (listo)
- `src/auth/auth-modal.js` ✅ (listo)
- `src/auth/auth-modal.css` ✅ (listo)
- `src/academic/academic-api.js` (Phase 2)
- `src/academic/academic-store.js` (Phase 2)
- `src/academic/academic-ui.js` (Phases 3-7)
- `src/academic/academic.css` (Phase 3)

---

## 🎯 Concepto Clave

> **1 fila en `planned_sessions` = 1 pomodoro (25 min) planificado para un día concreto**

NO tienes:
- ❌ Horarios exactos (`09:00 - 09:30`)
- ❌ Duración variable
- ❌ Conflictos horarios

SÍ tienes:
- ✅ ¿Cuántos pomodoros? (estimado en sesiones)
- ✅ ¿Qué tema? (identificado por topic_id)
- ✅ ¿Qué día? (identificado por date)
- ✅ ¿Completado? (boolean)

---

## 🚀 Próximo Paso

**Hoy:**
1. Lee [ARCHITECTURE.md](ARCHITECTURE.md) (10 min)
2. Lee [DATABASE.md](DATABASE.md) (15 min)

**Mañana:**
1. Sigue [QUICKSTART_PHASE1.md](QUICKSTART_PHASE1.md) (2-3h)
2. Completa Phase 1 (auth funcionando)

**Resto:** Continúa fase por fase, uno al día

---

## 📞 Referencia Rápida

| Pregunta | Respuesta |
|----------|-----------|
| ¿Cuánto toma? | 15-20 horas total |
| ¿Fases? | 7, cada una autónoma |
| ¿Código listo? | Sí, Phase 1 está en src/auth/ |
| ¿Rompe Pomodoro? | No, cambios mínimos |
| ¿Sin login funciona? | Sí, modo local (localStorage) |
| ¿Online/Offline? | Ambos (Supabase + localStorage) |
| ¿Complejo? | No, arquitectura simple |
| ¿Pasos claros? | Sí, cada fase tiene tareas |

---

## 🎓 Lo que Aprendes

- Supabase + PostgreSQL
- JWT auth flows
- State management sin frameworks
- Integración de módulos JS
- DOM rendering sin frameworks
- LocalStorage + sync remoto

---

**Próximo:** Lee [ARCHITECTURE.md](ARCHITECTURE.md) cuando estés listo. Luego [QUICKSTART_PHASE1.md](QUICKSTART_PHASE1.md) para começar Phase 1.

**Status:** 🟢 Listo para implementar. Ningún bloqueador.
