# 🚀 Phase 5 Quick Test Guide (5 min)

Guía rápida para verificar los badges interactivos funcionan correctamente.

---

## ⚡ Setup (1 min)

```bash
npm run dev
# Abre http://localhost:5173
```

---

## 📋 Test Rápido (5 pasos, ~5 min)

### ✅ Paso 1: Crear Asignatura con Estado OK (1 min)
1. Crea asignatura: `Prueba Phase 5`
2. Fecha examen: `2026-05-01`
3. Expande → crea tema: `Tema 1` con `5` sesiones
4. En planificador, agrega 5 sesiones en el mismo día

**Esperado:**
- Badge verde: `✅ 5/5/5`
- Progress bar 100% **verde con glow**
- Al hover: badge crece (scale 1.08)
- Icon `✅` parpadea levemente

**Verificar:** Badge verde sin pulsación ✅

---

### ✅ Paso 2: Crear Asignatura con Estado WARNING (1 min)
1. Crea asignatura: `Prueba Warning`
2. Expande → crea tema: `Tema 2` con `10` sesiones estimadas
3. Agrega solo 5 sesiones planificadas (50%)

**Esperado:**
- Badge amarillo: `⚠️ 0/5/10`
- Progress bar 50% **naranja con glow**
- Al hover: badge crece + shadow naranja
- Icon `⚠️` parpadea

**Verificar:** Badge amarillo, no rojo ✅

---

### ✅ Paso 3: Crear Asignatura con Estado DANGER (1 min)
1. Crea asignatura: `Prueba Danger`
2. Expande → crea tema: `Tema 3` con `10` sesiones estimadas
3. Agrega solo 2 sesiones planificadas (20%)

**Esperado:**
- Badge **rojo pulsante**: `🔴 0/2/10`
- **Pulsación box-shadow continua** (círculo envolvente que expande/contrae)
- Progress bar 20% **rojo con glow**
- Al hover: badge crece + shadow rojo fuerte
- Icon `🔴` parpadea continuamente

**Verificar:** Pulsación visible cada ~1.5 seg ✅

---

### ✅ Paso 4: Cambio de Estado (Animación) (1 min)
1. En asignatura con 10 sesiones, tienes 2 planificadas (danger)
2. Agrega 8 sessiones más

**Esperado:**
- Badge pasa **rojo → verde** suavemente
- Flash animation: badge crece (scale 1.15) + brillo aumenta
- Progress bar pasa 20% → 90% con animación suave
- Pulsación roja desaparece, ahora estable verde

**Verificar:** Transición suave perceptible ✅

---

### ✅ Paso 5: Tooltip (0.5 min)
1. Hover sobre cualquier badge
2. Lee el tooltip

**Esperado:**
```
Estimadas: 10
Planificadas: 8 (80%)
Completadas: 0 (0%)
Adelanto: 0%
```

- Formato: monospace
- Porcentajes calculados
- 4 líneas claras

**Verificar:** Tooltip legible, números correctos ✅

---

## ✅ Checklist Visual

| Visual | Status |
|--------|--------|
| Badge OK es VERDE | ☑️ |
| Badge WARNING es AMARILLO | ☑️ |
| Badge DANGER es ROJO | ☑️ |
| DANGER tiene pulsación visible | ☑️ |
| Progress bar colores matching badge | ☑️ |
| Hover: badges crecen (scale) | ☑️ |
| Animación cascada al cargar | ☑️ |
| Cambio de estado tiene flash | ☑️ |
| Tooltip en hover | ☑️ |
| Sin errores en consola | ☑️ |

---

## 🎬 Visual States Reference

### ✅ OK (Verde)
- Background: `rgba(46, 204, 113, 0.12)`
- Color: `#2ecc71`
- Icon: ✅
- Animation: `badgePulse` (suave)

### ⚠️ WARNING (Amarillo)
- Background: `rgba(255, 193, 7, 0.12)`
- Color: `#ffc107`
- Icon: ⚠️
- Animation: `badgePulse` (suave)

### 🔴 DANGER (Rojo)
- Background: `rgba(255, 107, 107, 0.15)`
- Color: `#ff6b6b`
- Icon: 🔴
- Animation: `dangerpulse` (pulsación envolvente)

---

## 🐛 Si Algo No Funciona

### Badge no cambia de color
- Recarga página (F5)
- Verifica que estés agregando/eliminando sesiones

### Pulsación no visible en DANGER
- Abre DevTools → verifica `.coverage-badge.danger`
- Verifica que `animation: dangerpulse` está aplicada

### Tooltip no aparece
- En algunos navegadores el tooltip nativo es lento
- Phase 7 usa Bootstrap Tooltip (mejor)
- Por ahora `title` atribute (browser default)

### Animación no suave
- Verifica que no estés con performance throttling
- En DevTools: Performance → grabación mientras interactúas

---

## 📝 Notas

- Phase 5 completa visualización (badges bonitos)
- Phase 6 conectará con timer (funcionionalidad)
- Phase 7 mejorará toasts y validaciones
- Los badges ahora indican salud del plan de estudio

---

**Status:** ✅ **LISTO PARA PROBAR**
