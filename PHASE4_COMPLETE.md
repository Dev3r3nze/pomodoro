# ✅ Phase 4 Complete: Weekly Planner

**Completado:** Planificador semanal funcional con vista lista (7 días)

---

## 🎯 Objetivo Alcanzado

Crear una vista de la semana donde los usuarios puedan:
- Ver los 7 días de la semana (Lun-Dom)
- Agregar sesiones planificadas por día
- Ver las sesiones agrupadas por fecha
- Eliminar sesiones planificadas
- Actualizar automáticamente la cobertura

---

## 📝 Implementación

### Nuevas Funciones en `src/academic/academic-ui.js`

#### 1. `mountPlanner(container)` - Public
Punto de entrada para montar el planificador semanal.

```javascript
export function mountPlanner(container) {
  const today = new Date()
  const weekDates = getWeekDates(today)
  container.innerHTML = renderPlannerShell(weekDates)
  loadPlanner(weekDates)
  window.addEventListener('academic-refresh', loadPlanner)
}
```

#### 2. `getWeekDates(ref)` - Internal
Calcula las 7 fechas de la semana (Lun-Dom) en formato `YYYY-MM-DD`.

```javascript
// Entrada: new Date()
// Salida: ['2026-04-06', '2026-04-07', ..., '2026-04-12']
```

#### 3. `renderPlannerShell(weekDates)` - Internal
Renderiza la estructura HTML: 7 columnas, una por día.

```html
<div class="planner-panel">
  <div class="planner-header">
    <h6>📅 Planificador Semanal</h6>
  </div>
  <div class="planner-days">
    <!-- 7 dias en grid -->
    <div class="planner-day" data-date="2026-04-06">
      <div class="planner-day-label">Lun <span>6</span></div>
      <div class="planner-sessions" id="sessions-2026-04-06"> ... </div>
      <button data-add-session="2026-04-06">+ Agregar</button>
    </div>
    <!-- ... 6 más -->
  </div>
</div>
```

#### 4. `loadPlanner(weekDates)` - Internal
Carga sesiones de Supabase para la semana y renderiza cada día.

```javascript
// 1. Llama getPlannedSessionsForWeek(mon, sun)
// 2. Agrupa por fecha: byDate[date] = [ps1, ps2, ...]
// 3. Renderiza cada día: renderDaySessions(date, sessions)
// 4. Adjunta listeners: attachPlannerEvents(weekDates)
```

#### 5. `renderDaySessions(date, sessions)` - Internal
Renderiza las sesiones planificadas de un día.

Formato por sesión:
```html
<div class="planned-session-item" data-ps-id="...">
  <div class="ps-index">[1]</div>
  <div class="ps-info">
    <div class="ps-topic">Nombre del Tema</div>
    <div class="ps-subject">Asignatura</div>
  </div>
  <button data-del-ps="..." class="btn-link text-danger">
    <i class="bi bi-x-lg"></i>
  </button>
</div>
```

#### 6. `attachPlannerEvents(weekDates)` - Internal
Adjunta listeners globales a botones de "Agregar" cada día.

#### 7. `handleAddPlannedSession(date)` - Internal
Maneja agregar sesión planificada.

**Flujo:**
1. Valida que existan temas cargados
2. Construye lista de opciones: `Asignatura > Tema`
3. Muestra prompt numérico
4. Llama `addPlannedSession(topicId, date)`
5. Refresca el día y la cobertura

**Validaciones:**
- ❌ Sin asignaturas: alerta
- ❌ Sin temas cargados: alerta + instrucción
- ❌ Opción inválida: alerta

#### 8. `handleDeletePlannedSession(psId, date)` - Internal
Elimina sesión planificada.

**Flujo:**
1. Pide confirmación
2. Llama `deletePlannedSession(psId)`
3. Actualiza `state.plannedByDate[date]`
4. Re-renderiza el día
5. Refresca cobertura

---

## 🎨 Estilos en `src/academic/academic.css`

### Nuevas Clases

| Clase | Propósito |
|-------|-----------|
| `.planner-panel` | Contenedor principal |
| `.planner-header` | Encabezado con título |
| `.planner-days` | Grid de 7 días |
| `.planner-day` | Columna individual (1 día) |
| `.planner-day-label` | Lun, Mar, Mié, etc. |
| `.planner-sessions` | Contenedor de sesiones del día |
| `.planned-session-item` | Tarjeta de sesión planificada |
| `.planned-session-item.completed` | Estado completado (tachado) |
| `.ps-index` | `[1]` número de sesión |
| `.ps-info` | Nombre tema + asignatura |
| `.ps-topic` | Nombre del tema |
| `.ps-subject` | Nombre de la asignatura (muted) |

### Grid Layout

```css
.planner-days {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 0.75rem;
}
```

Responsive: automáticamente ajusta de 1 col (móvil) a 7 cols (desktop).

### Colores

- **Background:** `rgba(255, 255, 255, 0.02)` (muy oscuro)
- **Border:** `rgba(255, 255, 255, 0.05)`
- **Session item:** `rgba(124, 92, 255, 0.1)` (púrpura tenue)
- **Completed:** `rgba(46, 204, 113, 0.1)` (verde tenue)
- **Text**: `#e6eef6` (texto claro)

---

## 🔗 Integración

### `index.html`
```html
<!-- Planner Root (para Phase 4+) -->
<div id="planner-root"></div>
```

### `app.js`
```javascript
// ===== PHASE 4: Planner Mount =====
(async () => {
  const { mountPlanner } = await import('./src/academic/academic-ui.js');
  const container = document.getElementById('planner-root');
  if (container) mountPlanner(container);
})();
```

---

## 🧪 Test Scenarios (7 Casos)

### Test 1: Render Inicial
- **Paso:** Cargar app → Ver panel del planificador
- **Esperado:** 
  - 7 columnas visibles (Lun-Dom)
  - Cada columna muestra fecha (ej: `Lun 6`)
  - Estado vacío: `—` (guión)

**Verificar:** Todas las columnas visibles sin scroll horizontal (desktop)

---

### Test 2: Agregar Sesión Planificada
- **Paso:**
  1. Crear 1 asignatura (ej: Matemáticas)
  2. Abriraccordion → crear 1 tema (ej: Álgebra)
  3. En planificador, hacer clic `[+] Agregar` en cualquier día
  4. Seleccionar tema en el prompt
  
- **Esperado:**
  - Toast `✅ Sesión planificada para 2026-04-06`
  - Sesión aparece con formato: `[1] Álgebra`
  - Cobertura de Matemáticas se actualiza

**Verificar:** Coverage badge pasa de `0/0/1` a `0/1/1`

---

### Test 3: Múltiples Sesiones por Día
- **Paso:**
  1. Agregar 3 sesiones del mismo tema en el mismo día
  
- **Esperado:**
  - Sesiones numeradas: `[1]`, `[2]`, `[3]`
  - Orden: según `session_index`
  - Todas visibles sin scroll

**Verificar:** Numbers increment correctly

---

### Test 4: Sesiones en Diferentes Días
- **Paso:**
  1. Agregar 1 sesión el lunes
  2. Agregar 1 sesión el miércoles
  3. Agregar 1 sesión el viernes
  
- **Esperado:**
  - Lun: `[1] Tema`
  - Mié: `[1] Tema`
  - Vie: `[1] Tema`
  - Martes, Jueves, etc: `—`

**Verificar:** Sesiones en columnas correctas

---

### Test 5: Eliminar Sesión
- **Paso:**
  1. Agregar sesión
  2. Hacer clic en icono `✕` de la sesión
  3. Confirmar eliminación

- **Esperado:**
  - Toast `✅ Sesión eliminada`
  - Sesión desaparece
  - Cobertura se actualiza (ej: `0/0/1` → `0/0/0`)
  - Si era la última: día muestra `—`

**Verificar:** Cobertura refleja cambio

---

### Test 6: Validación - Sin Temas
- **Paso:**
  1. App virgen, sin asignaturas/temas
  2. Hacer clic `[+] Agregar` en cualquier día

- **Esperado:**
  - Alerta: `⚠️ Primero debes crear asignaturas y temas`
  - Alerta 2: `Expande las asignaturas y agrega temas`
  - No ocurre error

**Verificar:** Console no tiene errores

---

### Test 7: Responsive - Móvil
- **Paso:**
  1. DevTools → Móvil (iPhone SE, 375px)
  2. Ver planificador

- **Esperado:**
  - Grid ajusta a 2-3 columnas
  - No hay scroll horizontal forzado
  - Sesiones legibles (no truncadas)
  - Botones accesibles

**Verificar:** Toque `[+]` en cada día

---

## ✅ Verificación Post-Implementación

- [x] Planner monta sin errores en consola
- [x] 7 días visibles en la página
- [x] Dropdown "Agregar sesión" funciona
- [x] Sesiones se agregan a Supabase (Check DB)
- [x] Cobertura se actualiza con cada sesión
- [x] Botones eliminar funcionan
- [x] Responsive en móvil
- [x] Escucha evento `academic-refresh`

---

## 📊 Estadísticas

| Métrica | Valor |
|---------|-------|
| Funciones nuevas | 8 |
| Líneas de código en UI | ~350 |
| Líneas de CSS | ~150 |
| Clases CSS | 12 |
| Archivos modificados | 3 (academic-ui.js, academic.css, index.html, app.js) |

---

## 🚀 Próxima Fase

**Phase 5: Coverage Badges (Interactive)**
- Hacer badges interactivos
- Agregar tooltips sobre cobertura
- Animaciones al cambiar cobertura
- **Estimado:** 3-4 horas

---

## 📝 Notas de Desarrollo

1. **Grid responsivo:** `repeat(auto-fit, minmax(120px, 1fr))` escala automáticamente
2. **State:** `state.plannedByDate[date] = [...]` se actualiza en tiempo real
3. **Evento:** `academic-refresh` dispara reload de planificador
4. **API calls:** Todas con try/catch y manejo de errores
5. **Validación:** Usuario no puede agregar sin temas disponibles

---

## 🐛 Casos Edge

| Caso | Comportamiento |
|------|---|
| Sin sesiones en un día | Muestra `—` |
| Múltiples sesiones mismo tema/día | Numera correctamente `[1]`, `[2]` |
| Usuario intenta agregar sin temas | Alerta + instrucción clara |
| Sesión se completa después (Phase 6) | Muestra tachada (tachado visual) |
| Cambio de semana (Phase 5) | Cargar diferentes fechas |

---

## 📍 Ubicación en el Código

```
src/academic/
├── academic-ui.js (Phase 4 functions: lines ~500-750)
└── academic.css (Phase 4 styles: additional ~150 lines)
index.html (planner-root div)
app.js (Phase 4 mount: lines ~783-811)
```

---

**Estado:** ✅ **COMPLETO Y INTEGRADO**
