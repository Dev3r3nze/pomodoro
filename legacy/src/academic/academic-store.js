/**
 * Academic Store Module (Phase 2)
 * Estado global simple sin Redux, sin clases
 * 
 * Patrón: 1 objeto global + subscriber pattern
 * Simple pero poderoso
 */

// ===== GLOBAL STATE =====

export const state = {
  // Asignaturas con cobertura embebida
  subjects: [],

  // Temas organizados por asignatura
  // { [subjectId]: [...topics] }
  topicsBySubject: {},

  // Sesiones planificadas organizadas por fecha
  // { 'YYYY-MM-DD': [...sessions] }
  plannedByDate: {},

  // Sesión activa en el timer (para Phase 6 bridge)
  activeTopicId: null,
  activePlannedId: null,

  // Usuario autenticado
  user: null,

  // Modo online/offline
  isOnline: false,

  // Estadísticas
  stats: {
    completedSessions: 0,
    totalSubjects: 0,
    completedMinutes: 0
  }
}

// ===== SUBSCRIBERS =====

const listeners = new Set()

/**
 * Suscribirse a cambios en el estado
 * @param {Function} fn - Callback que se ejecuta cuando cambia el estado
 * @returns {Function} - Function para desuscribirse
 */
export function subscribe(fn) {
  listeners.add(fn)

  // Retornar función para desuscribirse
  return () => listeners.delete(fn)
}

/**
 * Notificar a todos los suscriptores
 */
function notify() {
  listeners.forEach(fn => {
    try {
      fn(state)
    } catch (err) {
      console.error('Error en listener:', err)
    }
  })
}

// ===== STATE MANAGEMENT =====

/**
 * Actualizar estado (merge parcial)
 * @param {Object} patch - Cambios a aplicar
 */
export function setState(patch) {
  Object.assign(state, patch)
  notify()
}

/**
 * Resetear estado completamente
 */
export function resetState() {
  Object.assign(state, {
    subjects: [],
    topicsBySubject: {},
    plannedByDate: {},
    activeTopicId: null,
    activePlannedId: null,
    user: null,
    isOnline: false,
    stats: {
      completedSessions: 0,
      totalSubjects: 0,
      completedMinutes: 0
    }
  })
  notify()
}

// ===== HELPER FUNCTIONS =====

/**
 * Calcular estado de cobertura (OK o WARNING)
 * @param {Object} coverage - { estimated, planned, completed }
 * @returns {string} - 'ok' | 'warning'
 */
export function coverageStatus(coverage) {
  const { estimated, planned } = coverage
  if (planned >= estimated) return 'ok'
  return 'warning'
}

/**
 * Calcular porcentaje de cobertura
 * @param {Object} coverage
 * @returns {number} - 0-100
 */
export function coveragePercentage(coverage) {
  const { estimated } = coverage
  if (estimated === 0) return 100 // Si no hay estimación, 100%
  const { planned } = coverage
  return Math.min(100, Math.round((planned / estimated) * 100))
}

/**
 * Calcular estado de cobertura extendido (ok/warning/danger)
 * Phase 5: Detección de estados críticos
 * @param {Object} coverage - { estimated, planned, completed }
 * @returns {string} - 'ok' | 'warning' | 'danger'
 */
export function coverageDangerStatus(coverage) {
  const { estimated, planned, completed } = coverage
  
  // No hay estimación = OK
  if (estimated === 0) return 'ok'
  
  // Todo completado = OK
  if (completed >= estimated) return 'ok'
  
  // Más de 80% planificado = OK
  const plannedPercent = (planned / estimated) * 100
  if (plannedPercent >= 80) return 'ok'
  
  // Menos de 50% planificado = DANGER
  if (plannedPercent < 50) return 'danger'
  
  // 50-80% = WARNING
  return 'warning'
}

/**
 * Calcular desglose detallado de cobertura
 * Phase 5: Para tooltips y análisis
 * @param {Object} coverage
 * @returns {Object}
 */
export function calculateCoverageBreakdown(coverage) {
  const { estimated, planned, completed } = coverage
  
  return {
    estimated,
    planned,
    completed,
    remaining: Math.max(0, estimated - planned),
    percentPlanned: estimated === 0 ? 100 : Math.round((planned / estimated) * 100),
    percentCompleted: estimated === 0 ? 100 : Math.round((completed / estimated) * 100),
    completionRate: planned === 0 ? 0 : Math.round((completed / planned) * 100),
    status: coverageDangerStatus(coverage)
  }
}

/**
 * Obtener un tema por ID desde cualquier asignatura
 * @param {string} topicId
 * @returns {Object|null}
 */
export function findTopic(topicId) {
  for (const topics of Object.values(state.topicsBySubject)) {
    const found = topics.find(t => t.id === topicId)
    if (found) return found
  }
  return null
}

/**
 * Obtener una asignatura por ID
 * @param {string} subjectId
 * @returns {Object|null}
 */
export function findSubject(subjectId) {
  return state.subjects.find(s => s.id === subjectId) ?? null
}

/**
 * Obtener sesiones planificadas para una fecha específica
 * @param {string} date - 'YYYY-MM-DD'
 * @returns {Array}
 */
export function getSessionsForDate(date) {
  return state.plannedByDate[date] ?? []
}

/**
 * Obtener sesiones planificadas para un tema
 * @param {string} topicId
 * @returns {Array}
 */
export function getSessionsForTopic(topicId) {
  const sessions = []
  for (const dateSessions of Object.values(state.plannedByDate)) {
    sessions.push(...dateSessions.filter(s => s.topic_id === topicId))
  }
  return sessions
}

/**
 * Obtener sesiones completadas para un tema
 * @param {string} topicId
 * @returns {number}
 */
export function getCompletedSessionsForTopic(topicId) {
  return getSessionsForTopic(topicId).filter(s => s.completed).length
}

/**
 * Verificar si está en modo online
 * @returns {boolean}
 */
export function isOnlineMode() {
  return state.isOnline
}

// ===== DEBUG HELPERS =====

/**
 * Obtener un dump del estado actual (para debugging)
 */
export function debugState() {
  return JSON.parse(JSON.stringify(state))
}

/**
 * Log de todos los cambios (activar en desarrollo)
 */
export function enableDebugLogging() {
  window.__academicStoreDebug = true
  const originalNotify = notify
  notify = () => {
    console.log('📊 State updated:', debugState())
    originalNotify()
  }
}

/**
 * Desactivar debug logging
 */
export function disableDebugLogging() {
  window.__academicStoreDebug = false
}
