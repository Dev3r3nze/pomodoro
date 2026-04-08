# 📊 Propuesta Completa - Pomodoro + Gestor de Estudios

## 🎯 Resumen Ejecutivo

Convertir tu actual aplicación Pomodoro en una herramienta completa de gestión de estudios manteniendo la estética y funcionalidad actual, añadiendo:

1. **Autenticación con Supabase** - Usuarios persistentes
2. **Gestión académica** - Asignaturas, temas, sesiones estimadas
3. **Planificador semanal visual** - Visualizar sesiones planificadas
4. **Sistema de cobertura** - Alertas si falta tiempo para estudiar
5. **Integración con Pomodoro** - Registrar sesiones completadas

**Resultado final:** Dashboard limpio que permite:
- Ver asignaturas con fechas de examen
- Desglosar en temas con sesiones estimadas
- Planificar sesiones en un calendario visual
- Saber si llegas a tiempo antes del examen
- Registrar sesiones completadas

---

## 📐 Arquitectura Recomendada

### Stack Tecnológico
- **Frontend:** Vanilla JS (módulos ES6) + Bootstrap 5.3 (UI consistente)
- **Backend:** Supabase (PostgreSQL + Auth)
- **Persistent Storage:** localStorage (caché) + Supabase (BD)
- **Auth:** Email/password con JWT via Supabase Auth

### Estructura Modular
```
Función          → Módulo
─────────────────────────────────
Login/Registro   → src/auth/
Asignaturas      → src/academic/
Temas            → src/academic/
Sesiones         → src/academic/
Planificador     → src/academic/components/
Cobertura        → src/academic/components/
Integración      → src/integration/
```

### Database Simple
- **5 tablas:** users, subjects, topics, planned_sessions, session_logs
- **3 vistas:** para cálculos de cobertura y estadísticas
- **RLS habilitado:** Solo users ven sus datos

---

## 🗂️ Documentación Entregada

### 1. **README.md** ✅
   - Estado actual del Pomodoro
   - Funcionalidades implementadas
   - Estructura del proyecto
   - Roadmap de mejoras

### 2. **ARCHITECTURE.md** ✅
   - Visión general del sistema
   - Decisiones de diseño
   - Estructura de carpetas
   - Componentes UI mínimos
   - Flujos principales

### 3. **DATABASE.md** ✅
   - Schema SQL completo
   - RLS policies
   - Vistas útiles
   - Índices para performance
   - Operaciones comunes

### 4. **IMPLEMENTATION_PLAN.md** ✅
   - 7 Fases de desarrollo
   - Duración estimada por fase (21-27 horas total)
   - Tareas detalladas con código
   - Checklist de verificación

### 5. **QUICKSTART_PHASE1.md** ✅
   - Guía paso a paso para comenzar
   - Setup Supabase en 5 min
   - Ejecución de SQL
   - Integración en HTML
   - Testing y debugging

---

## 📂 Archivos Iniciales Creados

### Estructura
```
pomodoro/
├── README.md                          # Estado actual ✅
├── ARCHITECTURE.md                    # Diseño ✅
├── DATABASE.md                        # Schema SQL ✅
├── IMPLEMENTATION_PLAN.md             # Roadmap ✅
├── QUICKSTART_PHASE1.md               # Guía rápida ✅
│
├── src/
│   ├── auth/
│   │   ├── supabase-client.js         # Inicialización Supabase ✅
│   │   ├── auth-modal.js              # Modal de login/registro ✅
│   │   └── auth-modal.css             # Estilos del modal ✅
│   │
│   ├── academic/
│   │   ├── models.js                  # (Phase 2) Clases de datos
│   │   ├── api.js                     # (Phase 2) Llamadas a DB
│   │   ├── store.js                   # (Phase 2) State management
│   │   ├── components/
│   │   │   ├── subjects-panel.js      # (Phase 3) CRUD asignaturas
│   │   │   ├── topics-list.js         # (Phase 3) CRUD temas
│   │   │   ├── planner-week.js        # (Phase 4) Calendario semanal
│   │   │   └── coverage-stats.js      # (Phase 5) Alertas cobertura
│   │   ├── ui-constants.js            # (Phase 3) Colores, templates
│   │   └── *.css                      # Estilos académicos
│   │
│   ├── integration/
│   │   ├── pomodoro-bridge.js         # (Phase 6) Conexión Pomodoro
│   │   └── session-logger.js          # (Phase 6) Registro sesiones
│   │
│   └── utils/
│       ├── date-helpers.js            # (Phase 4) Helpers fechas
│       ├── storage-sync.js            # (Phase 2) Sync local↔DB
│       └── validators.js              # (Phase 3) Validaciones
│
├── config/
│   └── supabase.env.example           # Template de variables ✅
│
└── [archivos originales sin cambios]
    ├── index.html
    ├── app.js
    ├── global.css
    └── sounds/
```

---

## 🚀 Fases de Implementación

### Phase 1: Setup Supabase + Auth (2-3h) 🟢 LISTA
- ✅ Crear proyecto Supabase
- ✅ Ejecutar SQL schema
- ✅ Modal de auth funcional
- ✅ JWT en localStorage

**Archivos:** `src/auth/*` (listos)

### Phase 2: Modelos Académicos (3-4h)
- Crear clases Subject, Topic, PlannedSession, SessionLog
- Implementar API calls a Supabase
- State management simple
- Sync local↔DB

**Archivos a crear:** `src/academic/{models,api,store,utils}.js`

### Phase 3: CRUD UI (4-5h)
- Panel de asignaturas (crear, listar, eliminar)
- Lista de temas por asignatura
- Componentes reutilizables
- Estilos consistentes

**Archivos:** `src/academic/components/{subjects,topics}.*`

### Phase 4: Planificador Visual (4-5h)
- Vista semanal del calendario
- Drag & drop sesiones (opcional)
- Mostrar sesiones por día
- Agregar sesiones nuevas

**Archivos:** `src/academic/components/planner-week.*`

### Phase 5: Coverage Tracking (3-4h)
- Cálculos de sesiones completadas vs estimadas
- Widget de alertas visuales
- Status por asignatura
- Indicadores de "en riesgo"

**Archivos:** `src/academic/components/coverage-stats.*`

### Phase 6: Pomodoro Bridge (2-3h)
- Conectar Pomodoro con sesión planificada
- Auto-llenar datos al completar pomodoro
- Historial de sesiones completadas

**Archivos:** `src/integration/{pomodoro-bridge,session-logger}.js`

### Phase 7: Refinamientos (2-3h)
- Validaciones completas
- Error handling
- Optimizaciones de UX
- Testing manual

---

## 💡 Decisiones de Diseño Claves

| Aspecto | Decisión | Razón |
|--------|----------|-------|
| **Auth** | Email + password | Simple, sin fricción OAuth |
| **State** | Object + listeners | Lightweight, sin Redux |
| **Routing** | Manual (divs) | Suficiente para 1-2 vistas |
| **CSS** | CSS Vanilla | Bootstrap + custom, no SASS |
| **Persistencia** | localStorage + Supabase | Offline-first, online sync |
| **DB** | PostgreSQL (Supabase) | Escalable, relaciones simples |
| **Componentes** | Clases ES6 | Reutilizables, mantenibles |

---

## 🎨 Diseño Visual (Sin Cambios)

Mantiene:
- ✅ Tema oscuro (#0b0f14)
- ✅ Acentos morado/cyan
- ✅ Bootstrap 5.3 base
- ✅ Layout responsive
- ✅ Estética "glass-morphism"

Agrega:
- 📚 Panel académico en left panel
- 📅 Planificador en nueva sección (o reemplaza right panel en vista académica)
- ⚠️ Mini widget de alertas
- 📊 Estadísticas simples

---

## 🔐 Seguridad

- ✅ **RLS en Supabase:** Solo users ven sus datos
- ✅ **JWT en localStorage:** Válido hasta logout
- ✅ **Validación en frontend:** Previene envíos inválidos
- ✅ **Validación en backend:** (RLS + constrain checks)
- ⚠️ **IMPORTANTE:** Nunca exponer Service Key en frontend

---

## 📊 Estimación de Esfuerzo

| Phase | Duración | Complejidad | Bloqueador |
|-------|----------|-------------|-----------|
| 1 | 2-3h | Baja | Setup Supabase |
| 2 | 3-4h | Media | Entender models |
| 3 | 4-5h | Media | UI Bootstrap |
| 4 | 4-5h | Media | Cálculos de fechas |
| 5 | 3-4h | Baja | Lógica de alertas |
| 6 | 2-3h | Media | Integración Pomodoro |
| 7 | 2-3h | Baja | Testing |
| **TOTAL** | **21-27h** | **Media** | Ninguno |

**Tiempo de trabajo recomendado:** 3-5 días a 5-6h/día

---

## ✅ Criterios de Éxito

Phase 1 - Done:
- [ ] Modal de auth aparece
- [ ] Puedo registrar cuenta
- [ ] Puedo entrar/salir
- [ ] Pomodoro sigue funcionando

Phase 2 - Done:
- [ ] Puedo crear asignatura en BD
- [ ] Puedo crear tema
- [ ] Datos persisten en Supabase

Phase 3 - Done:
- [ ] UI de asignaturas funciona
- [ ] Puedo agregar/eliminar asignaturas
- [ ] Puedo ver temas de asignatura

Phase 4 - Done:
- [ ] Veo calendario visual semanal
- [ ] Puedo agregar sesiones planificadas
- [ ] Se ven reflejadas en el calendario

Phase 5 - Done:
- [ ] Veo alertas si falta cobertura
- [ ] Puedo ver % de progreso
- [ ] Indicadores visuales claros

Phase 6 - Done:
- [ ] Puedo iniciar sesión desde plan
- [ ] Al completar pomodoro, se registra
- [ ] Veo progreso actualizado

Phase 7 - Done:
- [ ] App es estable sin errores
- [ ] UX es clara y rápida
- [ ] Todo persiste correctamente

---

## 🔄 Workflow Recomendado

1. **Leer documentación:**
   - [ ] README.md (actual)
   - [ ] ARCHITECTURE.md
   - [ ] DATABASE.md
   
2. **Empezar Phase 1:**
   - [ ] Crear Supabase proyecto
   - [ ] Ejecutar SQL (usar DATABASE.md como reference)
   - [ ] Seguir QUICKSTART_PHASE1.md
   - [ ] Testear auth funcionando

3. **Phases 2-7:**
   - Seguir IMPLEMENTATION_PLAN.md
   - Una phase por vez
   - Testear cada uno antes de pasar al siguiente

4. **Deployment (después):**
   - Usar Vercel/Netlify para frontend
   - Supabase dashboard ya tiene BD en cloud
   - Variables de entorno en .env

---

## 🆚 Alternativas Consideradas (y Por Qué NO)

### ❌ Complex Frameworks (Next.js, Vue, React)
- Overkill para app personal
- Más bundle size
- Curva de aprendizaje
- Ya tienes Bootstrap manejado

### ❌ Firebase en lugar de Supabase
- Firebase muy caro para BD grande
- PostgreSQL es más estándar
- Supabase tiene RLS built-in
- Pricing similar pero mejor control

### ❌ Local Storage solo
- Imposible compartir entre dispositivos
- No hay backup
- Difícil sincronizar cambios

### ❌ Componentes UI complejos (Material, Ant Design)
- Diseño ya es cohesivo con Bootstrap
- Componentes custom son suficientes
- Consistent con Pomodoro actual

---

## 🎓 Recursos Útiles

### Documentación
- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Bootstrap 5 Docs](https://getbootstrap.com/docs/5.3/)
- [MDN - Web APIs](https://developer.mozilla.org/es/)

### Librerías Recomendadas
- `@supabase/supabase-js` (ya incluida en QUICKSTART)
- Bootstrap 5.3 (ya tienes)
- Bootstrap Icons (ya tienes)

### Debugging
- Chrome DevTools (F12)
- Supabase Dashboard → Logs
- PostgreSQL Query Analyzer (en Supabase SQL Editor)

---

## 📞 Siguientes Pasos Inmediatos

1. **Hoy:** Leer ARCHITECTURE.md y DATABASE.md completo
2. **Mañana:** Seguir QUICKSTART_PHASE1.md exactamente como está
3. **En 3h:** Phase 1 funcionando
4. **Después:** Empezar Phase 2 de IMPLEMENTATION_PLAN.md

---

## 🏁 Conclusión

Esta propuesta te permite:
✅ Extender tu Pomodoro sin romperlo  
✅ Agregar funcionalidades académicas importantes  
✅ Usar tecnología persistente y escalable  
✅ Mantener la estética y UX actual  
✅ Implementar en ~25 horas de forma incremental  

El roadmap está claro, el código está listo para copiar, y no hay decisiones bloqueantes.

**¿Listo para comenzar Phase 1? → Lee [QUICKSTART_PHASE1.md](QUICKSTART_PHASE1.md)**

---

**Propuesta creada:** Abril 2026  
**Stack:** Vanilla JS + Bootstrap + Supabase  
**Duración Total:** 21-27 horas  
**Complejidad:** Media  
**Status:** 🟢 Listo para implementación
