# 🍅 Pomodoro - Aplicación de Gestión de Tiempo

Aplicación web moderna para gestionar sesiones de trabajo basadas en la técnica Pomodoro, con gestión de tareas integrada y temporizador visual interactivo.

---

## 📋 Estado Actual

### Funcionalidades Implementadas

#### ⏱️ **Sistema de Temporizador**
- **Tiempos configurables:**
  - Sesión de concentración: 25 minutos
  - Descanso corto: 5 minutos
  - Descanso largo: 10 minutos (cada 4 pomodoros)
- Actualización en tiempo real del DOM y título de la pestaña
- Barra de progreso visual durante cada intervalo
- Funciona incluso cuando la pestaña pierde foco
- Contador de tramos completados

#### 📝 **Gestión de Tareas**
- Agregar tareas con estimación en pomodoros
- Interfaz de form con entrada de título y duración
- Cálculo automático de duración total estimada
- Validación básica de datos
- Reordenamiento de tareas mediante Drag & Drop
- Visualización del total de tramos y tiempo estimado
- Marcar tareas como completadas

#### 🎨 **Interfaz de Usuario**
- Diseño responsive con dos paneles (tareas | temporizador)
- Tema oscuro moderno con gradientes y vidrio esmerilado
- Paleta de colores: morado/azul principal (#7c5cff), cyan secundario (#00d4ff)
- Bootstrap 5.3.3 + Bootstrap Icons para componentes
- Tipografía Inter con antialiasing
- Layout centrado y optimizado para desktop y mobile
- Estados visuales claros (inactivo, en pausa, activo)

#### 🔄 **Controles de Sesión**
- Botón "Iniciar sesión"
- Pausa/Reanudar durante sesión activa
- Terminar sesión en cualquier momento
- Indicador de estado: "Inactiva", "En pausa", "Activa"
- Resumen de sesión en tiempo real:
  - Duración total de la sesión
  - Tramo actual / Total de tramos

#### 💾 **Persistencia de Datos**
- localStorage para guardar tareas (clave: `pomodoro.tasks.v1`)
- localStorage para guardar estado de sesión (clave: `pomodoro.session.v1`)
- Restauración automática al recargar
- Sincronización entre pestañas usando BroadcastChannel

#### 🔊 **Notificaciones**
- Sonido al terminar cada intervalo (`sounds/interval-end.wav`)
- Volumen configurable (actualmente 0.6)

#### 🖥️ **Características Avanzadas**
- Modo fullscreen disponible
- Información del día en sesión (formato: "Sesión [día], [número de mes]")
- System feedback con actualizaciones en tiempo real
- Drag & Drop para reordenar tareas (mantiene orden al guardar)

---

## 🏗️ Estructura del Proyecto

```
pomodoro/
├── index.html          # HTML principal con estructura UI
├── app.js             # Lógica JavaScript (temporizador, gestión de tasks, estado)
├── global.css         # Estilos oscuros, tema y layout responsivo
├── README.md          # Este archivo
├── sounds/
│   └── interval-end.wav  # Sonido notificación fin de intervalo
└── icon.ico           # Icono de aplicación (referenciado en HTML)
```

---

## 🎯 Componentes Principales

### HTML (index.html)
- **Panel izquierdo:** Formulario para agregar tareas + lista de tareas con drag & drop
- **Panel derecho:** Temporizador principal + indicadores de progreso + controles de sesión
- Modal de resumen (bootstrap) para fin de sesión

### JavaScript (app.js)
- **Configuración:** Tiempos de focus/break, keys de storage
- **Gestión de tareas:** Crear, eliminar, completar, reordenar
- **Lógica de sesión:** Control de temporizador, pausa/reanudar, fin de sesión
- **Persistencia:** Load/Save tasks y session state
- **Sincronización multi-pestaña:** BroadcastChannel listener
- **Drag & Drop:** Sistema de reordenamiento de tareas

### CSS (global.css)
- **Variables CSS:** Colores, espaciados, shadow, radio de bordes
- **Layout:** Flexbox responsive, centrado vertical/horizontal
- **Componentes:** Buttons customizados, progress bars, input styles, cards
- **Efectos:** Gradientes sutiles, bordes translúcidos, sombras de vidrio

---

## 🚀 Cómo Usar

1. **Abrir la aplicación:** Carga `index.html` en un navegador moderno
2. **Agregar tareas:**
   - Escribe el título de la tarea
   - Indica cuántos pomodoros estimados (por defecto 1)
   - Haz click en "Añadir" o presiona Enter
3. **Reordenar tareas:** Arrastra tareas para cambiar su orden
4. **Iniciar sesión:**
   - Click en "Iniciar sesión"
   - El cronómetro comenzará automáticamente con la primera tarea
5. **Control durante sesión:**
   - "Pausar" para pausar el temporizador manualmente
   - "Terminar sesión" para detener y cerrar la sesión actual
6. **Ver progreso:**
   - Barra de progreso muestra avance del intervalo actual
   - Contador de "tramos completados"
   - Tiempo total de la sesión

---

## 💾 Almacenamiento

### Estructura de Tasks (localStorage)
```javascript
[
  {
    id: "unique-id",
    title: "Nombre de la tarea",
    estimate: 2,  // pomodoros
    done: false
  }
]
```

### Estructura de Session (localStorage)
```javascript
{
  id: "session-id",
  startTime: timestamp,
  tasks: [...],
  completed: 1,
  paused: false,
  currentMode: "focus" // o "short_break", "long_break"
}
```

---

## 🎨 Paleta de Colores

| Variable | Color | Uso |
|----------|-------|-----|
| `--bg-1` | #0b0f14 | Fondo general |
| `--accent` | #7c5cff | Botones, acentos primarios (morado) |
| `--accent-2` | #00d4ff | Acentos secundarios (cyan) |
| `--success` | #2ecc71 | Botones de éxito |
| `--danger` | #ff6b6b | Botones de peligro |
| `--muted` | #9aa4b2 | Texto secundario |

---

## 📱 Responsividad

- **Desktop:** 2 paneles lado a lado (tareas 45% | temporizador 55%)
- **Tablet/Mobile:** Stack vertical (temporizador arriba | tareas abajo)
- Breakpoints ajustables mediante Bootstrap flex utilities
- Diseño mobile-first mejorado

---

## 🔮 Posibilidades de Mejora Futura

- [ ] Historial de sesiones completadas
- [ ] Estadísticas (productividad total, tareas completadas, etc.)
- [ ] Temas (claro, oscuro, personalizado)
- [ ] Notificaciones push del navegador
- [ ] Sincronización en la nube (Firebase, etc.)
- [ ] Exportar datos (CSV, JSON)
- [ ] Música de fondo relajante
- [ ] Pomodoros por categoría
- [ ] Integración con calendario
- [ ] Dark mode / Light mode toggle

---

## 🛠️ Requisitos

- Navegador moderno con soporte para:
  - ES6+ JavaScript
  - localStorage
  - BroadcastChannel API (opcional, con fallback)
  - Fetch API

---

## 📝 Notas de Desarrollo

- IDs de tareas generados con `cryptoRandomId()`
- Estados guardados automáticamente en cada cambio
- El temporizador usa `setInterval` de 100ms para precisión
- CSS variables `:root` facilitan temas y ajustes
- Bootstrap utilities usadas para layout responsivo

---

**Última actualización:** Abril 2026
