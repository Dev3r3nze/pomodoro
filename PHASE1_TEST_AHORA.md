# 🟢 Phase 1: LISTO PARA PROBAR

## ¿Qué se implementó?

**Hace ~10 minutos:**
- ✅ Supabase client configurado con tus credenciales reales
- ✅ Modal de login/registro integrado
- ✅ index.html actualizado
- ✅ app.js con inicialización de auth
- ✅ Sin cambios en el Pomodoro existente

---

## 🎬 5 Minutos: Prueba Esto

### Paso 1: Abre el app
```
npm run dev
→ http://localhost:5173
```

### Paso 2: Verifica en la Consola (F12)
Abre DevTools → Console y deberías ver:
```
✅ Phase 1 completada: Auth + Modal listos
```

O si hay error de Supabase:
```
⚠️ Sin sesión. Modo local activado.
```

### Paso 3: ¿Qué ves en la pantalla?

#### Opción A: Modal de login (usuario NO logueado)
```
┌──────────────────────────────┐
│  🍅 Kaizenith Focus       │
│  ───────────────────────────│
│  ENTRAR                     │
│  📧 Email:   [          ]   │
│  🔐 Password: [          ]  │
│  [Entrar]                   │
│                             │
│  ¿No tienes cuenta?         │
│  → Registrarse              │
└──────────────────────────────┘
```

#### Opción B: Pomodoro normal (usuario YA logueado)
```
Ves: Sesión de estudio | Timer | Tareas
(Sin modal encima)
```

---

## ✅ Test Completo: Registro + Login (2 minutos)

### Test 1: Crear Cuenta
```
1. Click en "Registrarse"
2. Email: test@example.com
3. Password: testpass123
4. Confirmar: testpass123
5. Click [Registrarse]

Expected:
✅ "Cuenta creada. Verifica tu email."
✅ Modal vuelve a ENTRAR
```

### Test 2: Entrar
```
1. Email: test@example.com
2. Password: testpass123
3. Click [Entrar]

Expected:
✅ "¡Bienvenido! 🎉"
✅ Modal cierra (~1 segundo)
✅ Ves el Pomodoro timer
```

### Test 3: Refresca
```
F5 (o Cmd+R en Mac)

Expected:
✅ Modal NO aparece (ya estás logueado)
✅ En Console: "✅ Sesión activa: test@example.com"
```

### Test 4: El Pomodoro sigue funcionando
```
1. Agrega una tarea: "Test"
2. Click [Iniciar sesión]
3. Comienza un pomodoro

Expected:
✅ Timer funciona normal (nada cambió)
✅ Sonidos funcionan
✅ Tareas se guardan en localStorage
```

---

## 🔧 Si Algo Falla

### Error: "Supabase JS library no cargada"
→ Verifica que esta línea esté en index.html (debería estar ahí):
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

### Error: Modal no aparece
→ En Console ejecuta:
```javascript
window.__authModal.open()
```
(Debería aparecer el modal)

### Error: "Credenciales no válidas"
→ Las credenciales en supabase-client.js podrían estar caducadas.
Actualiza desde tu dashboard de Supabase:
```
Supabase → Projects → [Tu proyecto] → Settings → API Keys
Copia:
  - Project URL
  - anon/public key
```

Y actualiza en `src/auth/supabase-client.js`:
```javascript
const SUPABASE_URL = 'https://xxxxx.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbG...'
```

### Error: "Auth modal CSS no carga"
→ Verifica DevTools → Network tab → auth-modal.css
Debería ver: **200 OK**

Si dice **404**, comprueba que el archivo existe en:
```
src/auth/auth-modal.css ✅ (debe existir)
```

---

## 📊 Estado del Proyecto Ahora

```
Phase 1: ✅ AUTH (LISTO)
↓
Phase 2: ⏳ API + STORE (próximo: academic-api.js + academic-store.js)
↓
Phase 3: ⏳ UI ASIGNATURAS (panel accordion)
↓
Phase 4: ⏳ PLANNER (vista semanal)
↓
Phase 5: ⏳ COVERAGE (badges)
↓
Phase 6: ⏳ BRIDGE (conectar pomodoro)
↓
Phase 7: ⏳ POLISH (UX final)
```

---

## 💾 Próximo Paso

Una vez que verifiques que Phase 1 funciona:

```
Responde: ✅ Phase 1 funciona

Entonces:
→ Message me: "Listo para Phase 2"
→ Extraeré academic-api.js + academic-store.js
→ Crearemos CRUD functions
→ ~3-4 horas
```

---

## 📝 Resumen Rápido De Cambios

| Archivo | Cambio |
|---------|--------|
| `src/auth/supabase-client.js` | URLs reales añadidas ✅ |
| `src/auth/auth-modal.js` | Ya existía, sin cambios |
| `src/auth/auth-modal.css` | Ya existía, sin cambios |
| `index.html` | + Supabase CDN + auth-modal.css + academic-root ✅ |
| `app.js` | + Phase 1 auth init al final ✅ |
| `global.css` | Sin cambios |
| Original Pomodoro | Sin cambios ✅ |

---

**Status: ✅ PHASE 1 IMPLEMENTATION COMPLETE**

Ahora: Prueba en el navegador y verifica que todos los tests pasen ↑

¿Tienes dudas? Mira PHASE1_VERIFICATION.md para máximo detalle.
