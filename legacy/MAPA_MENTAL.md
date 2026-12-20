# 🗺️ Mapa Mental - Pomodoro + Gestor de Estudios

Guía visual de la propuesta completa. Para ver cómo todo encaja.

---

## Flujo General: De Aquí a Productivo

```
HOY (0h)
   ↓
Leer PROPOSAL.md (15 min)
   ↓
Entender arquitectura general (ARCHITECTURE.md, 20 min)
   ↓
MAÑANA (o hoy si estás motivado)
   ↓
Seguir QUICKSTART_PHASE1.md (2-3h)
   ↓
Phase 1 Completa: Auth funcionando ✅
   ↓
SEMANA 2: Implementar Phases 2-3 (7-9h)
   ↓
Tener CRUD de asignaturas funcionando ✅
   ↓
SEMANA 2-3: Phases 4-5 (7-9h)
   ↓
Planificador + Coverage alerts funcionando ✅
   ↓
SEMANA 3: Phase 6-7 (4-6h)
   ↓
APP COMPLETA en producción 🎉
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total: 21-27 horas spread en 2-3 semanas
```

---

## Árbol de Decisiones: ¿Qué Leo?

```
┌─ ¿Quieres entender o implementar?
│
├─ SOLO ENTENDER (30 min)
│  ├─ PROPOSAL.md (resumen)
│  └─ ARCHITECTURE.md (decisiones)
│
├─ ENTENDER + IMPLEMENTAR
│  ├─ Leer: PROPOSAL → ARCHITECTURE (30 min)
│  └─ Implementar: QUICKSTART_PHASE1 (2-3h)
│
└─ IMPLEMENTAR RÁPIDO (Skip lectura)
   ├─ Just do: QUICKSTART_PHASE1 (2-3h)
   └─ Learn by doing
```

---

## Estructura del Código

```
Frontend (Vanilla JS ES6)
├─ Auth Layer (Supabase)
│  ├─ Login/Registro
│  ├─ JWT token
│  └─ Session management
│
├─ Academic Layer (Modelo de datos)
│  ├─ Subjects (asignaturas)
│  ├─ Topics (temas)
│  ├─ Planned Sessions (planificador)
│  └─ Session Logs (registro)
│
├─ UI Layer (Componentes)
│  ├─ Auth Modal
│  ├─ Subjects Panel
│  ├─ Topics List
│  ├─ Weekly Planner
│  ├─ Coverage Alerts
│  └─ Pomodoro (existente)
│
└─ Integration (Bridges)
   └─ Pomodoro ↔ Academic
      
Backend (Supabase)
├─ PostgreSQL DB (5 tablas)
├─ Auth (JWT)
├─ RLS (seguridad)
└─ Real-time sync

Cache (localStorage)
├─ User session
├─ Draft data
└─ Offline fallback
```

---

## Componentes y Sus Relaciones

```
User
 ├─ Auth
 │  └─ Session (JWT)
 │
 ├─ Subjects (1:N)
 │  └─ Topics (1:N)
 │     ├─ Planned Sessions (sessions)
 │     └─ Session Logs (completados)
 │
 └─ Pomodoro Timer (el actual)
    └─ Registra sesiones completadas
```

---

## 7 Fases: Qué Añade Cada Una

### Phase 1 - Auth (2-3h)
```
┌─────────────────────────────────────┐
│  ANTES: App sin login              │
│  Modal de auth en localStorage     │
│  Pomodoro funciona sin datos       │
│                                    │
│  DESPUÉS: +                         │
│  ✅ Login requerido               │
│  ✅ JWT token guardado            │
│  ✅ Usuarios persistentes en BD   │
│  ✅ Pomodoro sigue igual (+ JWT)  │
└─────────────────────────────────────┘
```

### Phase 2 - Models (3-4h)
```
┌─────────────────────────────────────┐
│  DESPUÉS Phase 1: Auth funciona    │
│                                    │
│  DESPUÉS Phase 2: +                 │
│  ✅ API calls a Supabase          │
│  ✅ Clases Subject, Topic, etc    │
│  ✅ State management              │
│  ✅ Sync con BD                   │
└─────────────────────────────────────┘
```

### Phase 3 - CRUD UI (4-5h)
```
┌─────────────────────────────────────┐
│  DESPUÉS Phase 2: BD operacional   │
│                                    │
│  DESPUÉS Phase 3: +                 │
│  ✅ Panel de asignaturas         │
│  ✅ Lista de temas               │
│  ✅ Agregar/borrar funciona      │
│  ✅ Todo se guarda en BD         │
└─────────────────────────────────────┘
```

### Phase 4 - Planner (4-5h)
```
┌─────────────────────────────────────┐
│  DESPUÉS Phase 3: CRUD funciona    │
│                                    │
│  DESPUÉS Phase 4: +                 │
│  ✅ Vista semanal del calendar   │
│  ✅ Arrastrar sesiones           │
│  ✅ Planificación visual         │
│  ✅ Sesiones por día mostradas   │
└─────────────────────────────────────┘
```

### Phase 5 - Coverage (3-4h)
```
┌─────────────────────────────────────┐
│  DESPUÉS Phase 4: Planning works   │
│                                    │
│  DESPUÉS Phase 5: +                 │
│  ✅ Cálculos de cobertura        │
│  ✅ Alertas visuales             │
│  ✅ % de progreso               │
│  ✅ Indicadores "en riesgo"      │
└─────────────────────────────────────┘
```

### Phase 6 - Bridge (2-3h)
```
┌─────────────────────────────────────┐
│  DESPUÉS Phase 5: Cobertura alerts │
│                                    │
│  DESPUÉS Phase 6: +                 │
│  ✅ Pomodoro registra sesiones   │
│  ✅ Sessiones ligadas a tema     │
│  ✅ Historial de lo hecho        │
│  ✅ Coverage se actualiza auto   │
└─────────────────────────────────────┘
```

### Phase 7 - Polish (2-3h)
```
┌─────────────────────────────────────┐
│  DESPUÉS Phase 6: App funcional    │
│                                    │
│  DESPUÉS Phase 7: +                 │
│  ✅ Validaciones completas       │
│  ✅ Error handling               │
│  ✅ UX refinamientos            │
│  ✅ Ready for production         │
└─────────────────────────────────────┘
```

---

## De-risking Strategy

```
Riesgo                   Mitigación
═══════════════════════════════════════════════════
Supabase config         ✅ QUICKSTART detallado
Auth fails              ✅ Fallback localStorage
DB queries retrasadas   ✅ Polling + cache local
UI inconsistente        ✅ Bootstrap + CSS vars
Pomodoro rompe          ✅ Phase 1-3 no lo tocan
Browser support         ✅ Vanilla JS, funciona todo
Performance            ✅ Índices DB + lazy load
User confusion         ✅ Modal claro + guías
```

---

## Comparación: Antes vs Después

```
ANTES (Ahora)
·
├─ Pomodoro timer
├─ Tasks list local
├─ localStorage persistence
└─ Sin login

DESPUÉS (Completo)
·
├─ Pomodoro timer (igual)
├─ Tasks list local (igual)
├─ + Asignaturas
├─ + Temas estimados
├─ + Planificador semanal
├─ + Alertas cobertura
├─ + Registro de sesiones
├─ + Login requerido
├─ + BD en Supabase
├─ + Acceso desde cualquier navegador
├─ + Data persistente para siempre
└─ + Estadísticas de progreso
```

---

## Módulos y Sus Dependencias

```
                    supabase-client.js
                         ↑
              ┌──────────┼──────────┐
              ↓          ↓          ↓
          auth-modal   auth-store  localStorage
              │          │
              └────┬─────┘
                   ↓
           academic-store
                   ↓
           ┌───────┼────────┐
           ↓       ↓        ↓
        models   api.js  components/
                          (subjects,
                           topics,
                          planner)
           
           ↓
       ┌───┴─────────────┐
       ↓                 ↓
   pomodoro-bridge  session-logger

Dependencias:
- No hay circular deps
- Cadena lineal
- Fácil de testear
```

---

## Checklist Visual de Implementación

### Phase 1 - Auth
```
Step 1: Crear Supabase          [ ] → [ ] → [ ] ✅
Step 2: SQL schema              [ ] → [ ] → [ ] ✅
Step 3: Integrar HTML           [ ] → [ ] → [ ] ✅
Step 4: Probar                  [ ] → [ ] → [ ] ✅
Step 5: Debugging               [ ] → [ ] → [ ] ✅
```

### Phase 2 - Models
```
Create models.js                [ ] → [ ] ✅
Create api.js                   [ ] → [ ] ✅
Create store.js                 [ ] → [ ] ✅
Test API calls                  [ ] → [ ] ✅
```

### Phase 3 - CRUD
```
Create subjects-panel           [ ] → [ ] → [ ] ✅
Create topics-list              [ ] → [ ] → [ ] ✅
Create CSS styles               [ ] → [ ] ✅
Test add/edit/delete            [ ] → [ ] ✅
```

### Phase 4 - Planner
```
Create planner-week             [ ] → [ ] → [ ] ✅
Implementar calendar logic       [ ] → [ ] ✅
Add drag & drop                 [ ] → [ ] ✅
Test visualization              [ ] → [ ] ✅
```

### Phase 5 - Coverage
```
Create views en DB              [ ] → [ ] ✅
Implement calculations          [ ] → [ ] ✅
Create UI alerts                [ ] → [ ] ✅
Test coverage status            [ ] → [ ] ✅
```

### Phase 6 - Bridge
```
Create pomodoro-bridge          [ ] → [ ] ✅
Create session-logger           [ ] → [ ] ✅
Connect to pomodoro             [ ] → [ ] ✅
Test session registration       [ ] → [ ] ✅
```

### Phase 7 - Polish
```
Validaciones completeas         [ ] → [ ] ✅
Error handling                  [ ] → [ ] ✅
Performance check               [ ] → [ ] ✅
Production ready                [ ] → [ ] ✅
```

---

## Decisiones Clave Explicadas

```
¿Por qué Supabase y no Firebase?
→ PostgreSQL estándar, RLS incorporado, pricing mejor

¿Por qué Vanilla JS y no React?
→ Overkill, ya tienes Bootstrap funcionando, simpler

¿Por qué localStorage + BD?
→ Offline-first, fallback si internet cae, mejor UX

¿Por qué 7 fases?
→ Incremental, testeable, puedes parar cuando quieras

¿Por qué no rompes Pomodoro?
→ De-risking, primero auth, luego features, integración al final
```

---

## Timeline Sugerida

```
Semana 1
├─ Lunes: Leer docs (1h)
├─ Martes-Miércoles: Phase 1 (3-4h)
├─ Jueves: Phase 2 (3-4h)
└─ Viernes: Phase 3 (4-5h)
  → Resultado: CRUD funcionando

Semana 2
├─ Lunes-Miércoles: Phase 4 (4-5h)
├─ Jueves-Viernes: Phase 5 (3-4h)
  → Resultado: Planificador funcional

Semana 3
├─ Lunes-Martes: Phase 6 (2-3h)
├─ Miércoles-Viernes: Phase 7 (2-3h)
  → Resultado: APP COMPLETA ✅

Total: 21-27 horas + lectura
```

---

## Pregunta Rápida: ¿Dónde Empiezo?

```
¿Tu respuesta?              Acción
──────────────────────────────────────────
"Quiero entender"       → PROPOSAL.md
"Quiero implementar"    → QUICKSTART_PHASE1.md
"Quiero todo"           → INDEX.md (guía de lectura)
"Estoy perdido"         → ENTREGA.md (este documento)
"Necesito referencia"   → ARCHITECTURE.md o DATABASE.md
"Quiero ver código"     → src/auth/ (código inicial listo)
```

→ **La respuesta siempre es: Ve a PROPOSAL.md primero**

---

## 🎯 Tu Meta Final

```
Hoy (0h)
  ↓
Leer documentación (30 min)
  ↓
Decidir implementar (sí ✅)
  ↓
Seguir QUICKSTART (2-3h)
  ↓
Phase 1 lista (Day 1 evening)
  ↓
Phases 2-7 (15-24h siguiente)
  ↓
APP LISTA (Week 2-3)
  ↓
Punto de partida para MEJORAR
  ├─ Notificaciones push
  ├─ Sincronización en tiempo real
  ├─ Gráficos de productividad
  ├─ Integraciones externas
  └─ ... much more
```

---

## Referencias Rápidas

| Quiero… | Archivo |
|---------|---------|
| Entender qué se hace | PROPOSAL.md |
| Ver arquitectura | ARCHITECTURE.md |
| Ver SQL | DATABASE.md |
| Ver roadmap | IMPLEMENTATION_PLAN.md |
| Empezar a code | QUICKSTART_PHASE1.md |
| Ver código listo | src/auth/ |
| Índice de docs | INDEX.md |
| Resumen entrega | ENTREGA.md |
| Este mapa | MAPA_MENTAL.md |

---

## ✅ Conclusión

Tienes todo lo que necesitas:
- ✅ Propuesta clara
- ✅ Arquitectura definida
- ✅ Código inicial
- ✅ Roadmap específico
- ✅ Documentación completa

**Próximo paso:** Lee [PROPOSAL.md](PROPOSAL.md) y decide si procedes.

**Si procedes:** Sigue [QUICKSTART_PHASE1.md](QUICKSTART_PHASE1.md)

No hay sorpresas, todo está planeado.

---

**Creado:** Abril 2026  
**Tipo:** Mapa mental + visual guide  
**Siguiente:** PROPOSAL.md
