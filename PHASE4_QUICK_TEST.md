# 🚀 Phase 4 Quick Test Guide (5 min)

Guía rápida para verificar el planificador semanal funciona correctamente.

---

## ⚡ Setup (1 min)

```bash
cd c:\Users\hugol\OneDrive\Documentos\Proyectos\Webs\pomodoro
npm run dev
# Abre http://localhost:5173
```

---

## 📋 Test Rápido (5 pasos, ~4 min)

### ✅ Paso 1: Verificar Render (30s)
- Desplázate hacia abajo en la barra izquierda
- Busca la sección **"📅 Planificador Semanal"**
- Verifica que ves 7 columnas: Lun, Mar, Mié, Jue, Vie, Sáb, Dom
- Cada columna muestra el número del día actual

**Esperado:**
```
┌───────┬───────┬───────┬───────┬───────┬───────┬───────┐
│ Lun 6 │ Mar 7 │ Mié 8 │ Jue 9 │ Vie 10│ Sáb 11│ Dom 12│
│  —    │  —    │  —    │  —    │  —    │  —    │  —    │
│[+]Add │[+]Add │[+]Add │[+]Add │[+]Add │[+]Add │[+]Add │
└───────┴───────┴───────┴───────┴───────┴───────┴───────┘
```

---

### ✅ Paso 2: Crear Tema (1 min)
1. Arriba, expande **"📚 Asignaturas"**
2. Haz clic en **"[+] Agregar"** asignatura
3. Nombre: `Prueba Rápida`
4. Fecha examen: `2026-05-01`
5. Expande la asignatura (click en header)
6. Haz clic en **"[+] Agregar tema"**
7. Nombre tema: `Test Topic`
8. Sesiones estimadas: `5`

**Verificar:** Ves el tema bajo la asignatura con `5p` al lado

---

### ✅ Paso 3: Agregar Sesión Planificada (1.5 min)
1. En el planificador, haz clic en **"[+] Agregar"** del lunes
2. Prompt aparece con opciones
3. Selecciona opción `1` (Prueba Rápida > Test Topic)
4. Verifica toast: `✅ Sesión planificada para 2026-04-06`

**Esperado:**
- Sesión aparece en la columna de Lunes:
  ```
  [1] Test Topic
  Prueba Rápida
  ```
- Badge de cobertura cambia: era `0/0/5` → ahora `0/1/5`

---

### ✅ Paso 4: Agregar Más Sesiones (1 min)
1. Haz clic 2 más en **"[+] Agregar"** del lunes
2. Selecciona tema nuevamente
3. Verifica que aparecen numeradas: `[1]`, `[2]`, `[3]`

**Verificar:**
- Cobertura actualiza: `0/3/5` ✅
- 3 sesiones visibles en Lunes ✅

---

### ✅ Paso 5: Eliminar Sesión (0.5 min)
1. Haz clic en icono **"✕"** de cualquier sesión en Lunes
2. Confirma eliminación
3. Verifica toast: `✅ Sesión eliminada`

**Verificar:**
- Sesión desaparece ✅
- Cobertura actualiza: `0/2/5` ✅
- Numeración se ajusta: `[1]`, `[2]` ✅

---

## ✅ Checklist Final

| Item | Status |
|------|--------|
| Planner visible en sidebar | ☑️ |
| 7 días renderizados | ☑️ |
| Botones [+] Agregar funcionan | ☑️ |
| Sesiones se agregan a BD | ☑️ |
| Sesiones numeradas correctamente | ☑️ |
| Cobertura se actualiza | ☑️ |
| Eliminar sesión funciona | ☑️ |
| Sin errores en consola | ☑️ |

---

## 🐛 Si Algo Falla

### Error: "❌ Container no existe"
- Verifica que `#planner-root` existe en `index.html`
- Recarga página

### Error: "Sin temas disponibles"
- Primero crea asignatura + tema en el accordion
- Luego expande el accordion para cargar los temas
- Después intenta agregar sesión

### Error: "Opción inválida"
- Los números en el prompt empiezan desde `1`
- Ingresa `1`, `2`, `3`, etc. (no `0`)

### Sesión no aparece
- Abre DevTools → Console
- Busca errores rojos
- Verifica que Supabase está conectado

---

## 📝 Notas

- Las sesiones se guardan en Supabase (BD real)
- La cobertura se calcula en JavaScript (no SQL)
- El planificador se actualiza automáticamente tras cambios
- Phase 5 agregará interactividad a los badges

---

**Status:** ✅ **LISTO PARA PROBAR**
