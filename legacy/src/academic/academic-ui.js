/**
 * Academic UI Module (Phase 3)
 * Panel de asignaturas + temas con accordion
 * 
 * Responsabilidades:
 * - Renderizar asignaturas con cobertura
 * - Accordion para expandir/contraer temas
 * - CRUD UI: agregar/eliminar asignaturas y temas
 * - Mostrar badges de cobertura (completado/planificado/estimado)
 */

import {
  getSubjects,
  getTopics,
  createSubject,
  createTopic,
  deleteTopic,
  deleteSubject,
  getCoverageForSubjects,
  getPlannedSessionsForWeek,
  addPlannedSession,
  deletePlannedSession,
  completePlannedSession
} from './academic-api.js'

import {
  state,
  setState,
  subscribe,
  coverageStatus,
  coveragePercentage,
  coverageDangerStatus,
  calculateCoverageBreakdown
} from './academic-store.js'

let plannerContainerRef = null
let plannerCurrentWeekRefDate = new Date()
let plannerViewMode = 'week'

// ===== MOUNT & INITIALIZATION =====

/**
 * Montar el panel académico en un contenedor
 * @param {HTMLElement} container - Elemento donde renderizar
 */
export function mountAcademicPanel(container) {
  if (!container) {
    console.error('❌ Container no existe')
    return
  }

  // Renderizar shell
  container.innerHTML = renderPanelShell()

  // Cargar datos iniciales
  loadAndRender()

  // Adjuntar listeners globales
  attachGlobalListeners()

  // ===== PHASE 6: Listen for academic refresh =====
  // Cuando se completa un pomodoro, el bridge emite 'academic-refresh'
  // para que se actualice la cobertura
  window.addEventListener('academic-refresh', async () => {
    console.log('🔄 Academic panel: refreshing data...')
    await loadAndRender()
    animateCoverageChange()
  })

  console.log('✅ Academic Panel mounted')
}

// ===== RENDER: SHELL =====

function renderPanelShell() {
  return `
    <div class="academic-panel">
      <div class="academic-header">
        <h6 class="mb-0">📚 Asignaturas</h6>
        <div class="d-flex align-items-center gap-1">
          <button class="btn btn-sm btn-outline-secondary" id="btn-add-subject" title="Agregar asignatura">
            <i class="bi bi-plus-lg"></i>
          </button>
          <button class="btn btn-sm btn-outline-secondary panel-toggle-btn" id="btn-toggle-academic" title="Colapsar/expandir asignaturas">
            <i class="bi bi-chevron-up panel-toggle-icon" id="icon-toggle-academic"></i>
          </button>
        </div>
      </div>
      <div id="academic-panel-body" class="panel-collapsible-body">
        <div id="subjects-list" class="subjects-list mt-2">
          <div class="text-center py-3">
            <div class="spinner-border spinner-border-sm text-muted" role="status">
              <span class="visually-hidden">Cargando...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
}

// ===== LOAD DATA =====

async function loadAndRender() {
  try {
    const { data, error } = await getCoverageForSubjects()

    if (error) {
      console.error('❌ Error loading subjects:', error)
      showError('No se pudieron cargar las asignaturas')
      return
    }

    setState({ subjects: data })
    renderSubjects()
  } catch (err) {
    console.error('❌ Unexpected error in loadAndRender:', err)
    showError('Error inesperado')
  }
}

// ===== RENDER: SUBJECTS LIST =====

function renderSubjects() {
  const list = document.getElementById('subjects-list')
  if (!list) return

  if (!state.subjects || state.subjects.length === 0) {
    list.innerHTML = `
      <div class="empty-state py-4 text-center">
        <div class="text-muted small">📭 Sin asignaturas aún</div>
        <p class="text-muted tiny mt-2">Agrega la primera haciendo click en <i class="bi bi-plus-lg"></i></p>
      </div>
    `
    return
  }

  // Renderizar cada asignatura
  list.innerHTML = state.subjects
    .map(renderSubjectCard)
    .join('')

  // Adjuntar listeners
  state.subjects.forEach(s => attachSubjectEvents(s))

  // Phase 5: Animar badges al aparecer
  animateBadgesOnAppear()
}

function renderSubjectCard(subject) {
  const { estimated, planned, completed } = subject.coverage
  const status = coverageDangerStatus(subject.coverage)
  const percentage = coveragePercentage(subject.coverage)
  
  // Elegir icono según estado
  let statusIcon = '✅'
  if (status === 'warning') statusIcon = '⚠️'
  if (status === 'danger') statusIcon = '🔴'
  
  const daysLabel = formatDaysToExam(subject.daysToExam)
  
  // Calcular desglose para tooltip
  const breakdown = calculateCoverageBreakdown(subject.coverage)
  const tooltipText = `Estimadas: ${breakdown.estimated}
Planificadas: ${breakdown.planned} (${breakdown.percentPlanned}%)
Completadas: ${breakdown.completed} (${breakdown.percentCompleted}%)
Adelanto: ${breakdown.completionRate}%`

  return `
    <div class="subject-card" data-subject-id="${subject.id}">
      <!-- Header: click to toggle -->
      <div class="subject-header" role="button" data-toggle="subject-${subject.id}" style="cursor: pointer;">
        <div class="subject-header-top">
          <span class="subject-dot" style="background-color: ${subject.color}"></span>
          <span class="subject-name flex-grow-1">${escapeHtml(subject.name)}</span>
          <span class="subject-exam-label text-muted tiny">${daysLabel}</span>
          <i class="bi bi-chevron-down chevron-icon ms-1"></i>
        </div>

        <!-- Progress bar -->
        <div class="subject-progress-bar mt-1">
          <div 
            class="progress-fill progress-${status}" 
            style="width: ${percentage}%;"
          ></div>
        </div>

        <!-- Coverage badge with tooltip -->
        <div class="subject-header-bottom mt-1">
          <span 
            class="coverage-badge ${status}"
            title="${tooltipText}"
            data-bs-toggle="tooltip"
            data-bs-placement="top"
          >
            <span class="badge-icon">${statusIcon}</span>
            <span class="badge-numbers">${completed}/${planned}/${estimated}</span>
          </span>
        </div>
      </div>

      <!-- Topics list (hidden by default) -->
      <div 
        class="topics-section" 
        id="topics-${subject.id}" 
        style="display: none;"
        data-subject-id="${subject.id}"
      >
        <!-- Topics will be rendered here -->
        <div class="topics-loading">
          <small class="text-muted">Cargando temas...</small>
        </div>

        <!-- Add topic button -->
        <button 
          class="btn btn-link btn-sm px-0 mt-2" 
          data-add-topic="${subject.id}"
          title="Agregar tema"
        >
          <i class="bi bi-plus-circle"></i> Agregar tema
        </button>

        <!-- Delete subject button -->
        <button 
          class="btn btn-link btn-sm px-0 text-danger mt-1" 
          data-del-subject="${subject.id}"
          title="Eliminar asignatura"
        >
          <i class="bi bi-trash3"></i> Eliminar
        </button>
      </div>
    </div>
  `
}

// ===== RENDER: TOPICS LIST =====

function renderTopicsList(subjectId, topics) {
  const container = document.getElementById(`topics-${subjectId}`)
  if (!container) return

  // Evitar estados duplicados: una vez que renderizamos, ocultamos/eliminamos el placeholder de carga.
  const loadingEl = container.querySelector('.topics-loading')
  if (loadingEl) {
    loadingEl.remove()
  }

  const topicsDiv = container.querySelector('.topics-list') || (() => {
    const div = document.createElement('div')
    div.className = 'topics-list mt-2'
    container.insertBefore(div, container.firstChild)
    return div
  })()

  if (!topics || topics.length === 0) {
    topicsDiv.innerHTML = `
      <div class="text-muted tiny p-2">
        <i class="bi bi-dash"></i> Sin temas
      </div>
    `
    return
  }

  topicsDiv.innerHTML = topics
    .map(t => renderTopicItem(subjectId, t))
    .join('')

  // Adjuntar listeners
  topics.forEach(t => attachTopicEvents(subjectId, t))
}

function renderTopicItem(subjectId, topic) {
  return `
    <div class="topic-item" data-topic-id="${topic.id}">
      <div class="topic-content">
        <span class="topic-name">${escapeHtml(topic.name)}</span>
        <span class="topic-sessions text-muted tiny">${topic.estimated_sessions}p</span>
      </div>
      <button 
        class="btn btn-link btn-sm p-0 text-danger" 
        data-del-topic="${topic.id}"
        title="Eliminar tema"
      >
        <i class="bi bi-x-lg"></i>
      </button>
    </div>
  `
}

// ===== EVENT HANDLERS =====

function attachGlobalListeners() {
  const addSubjectBtn = document.getElementById('btn-add-subject')
  if (addSubjectBtn) {
    addSubjectBtn.addEventListener('click', handleAddSubject)
  }

  const toggleAcademicBtn = document.getElementById('btn-toggle-academic')
  if (toggleAcademicBtn) {
    toggleAcademicBtn.addEventListener('click', () => {
      togglePanelBody('academic-panel-body', 'icon-toggle-academic')
    })
  }
}

function togglePanelBody(bodyId, iconId) {
  const body = document.getElementById(bodyId)
  const icon = document.getElementById(iconId)
  if (!body || !icon) return

  const isHidden = body.style.display === 'none'
  body.style.display = isHidden ? '' : 'none'
  icon.classList.toggle('rotated', !isHidden)
}

function attachSubjectEvents(subject) {
  const card = document.querySelector(`[data-subject-id="${subject.id}"]`)
  if (!card) return

  // Toggle accordion
  const header = card.querySelector('[data-toggle]')
  if (header) {
    header.addEventListener('click', () => toggleSubjectAccordion(subject.id))
  }

  // Add topic button
  const addTopicBtn = card.querySelector('[data-add-topic]')
  if (addTopicBtn) {
    addTopicBtn.addEventListener('click', () => handleAddTopic(subject.id))
  }

  // Delete subject button
  const delSubjectBtn = card.querySelector('[data-del-subject]')
  if (delSubjectBtn) {
    delSubjectBtn.addEventListener('click', () => handleDeleteSubject(subject.id))
  }
}

function attachTopicEvents(subjectId, topic) {
  const topicDiv = document.querySelector(
    `[data-subject-id="${subjectId}"] [data-topic-id="${topic.id}"]`
  )
  if (!topicDiv) return

  const delBtn = topicDiv.querySelector('[data-del-topic]')
  if (delBtn) {
    delBtn.addEventListener('click', () => handleDeleteTopic(subjectId, topic.id))
  }
}

// ===== ACCORDION TOGGLE =====

async function toggleSubjectAccordion(subjectId) {
  const topicsSection = document.getElementById(`topics-${subjectId}`)
  if (!topicsSection) return

  const isOpen = topicsSection.style.display !== 'none'
  const chevron = document.querySelector(
    `[data-subject-id="${subjectId}"] .chevron-icon`
  )

  if (isOpen) {
    // Cerrar
    topicsSection.style.display = 'none'
    if (chevron) chevron.classList.remove('rotated')
  } else {
    // Abrir
    topicsSection.style.display = 'block'
    if (chevron) chevron.classList.add('rotated')

    // Cargar temas si no están ya en el estado
    if (!state.topicsBySubject[subjectId]) {
      await loadTopicsForSubject(subjectId)
    } else {
      renderTopicsList(subjectId, state.topicsBySubject[subjectId])
    }
  }
}

async function loadTopicsForSubject(subjectId) {
  try {
    const { data, error } = await getTopics(subjectId)
    if (error) {
      console.error('Error loading topics:', error)
      showError('No se pudieron cargar los temas')
      return
    }

    state.topicsBySubject[subjectId] = data
    renderTopicsList(subjectId, data)
  } catch (err) {
    console.error('Unexpected error:', err)
    showError('Error cargando temas')
  }
}

// ===== CRUD HANDLERS =====

async function handleAddSubject() {
  // Toggle: si el form ya existe, cerrarlo
  if (document.getElementById('form-add-subject')) {
    document.getElementById('form-add-subject').remove()
    return
  }

  const list = document.getElementById('subjects-list')
  if (!list) return

  // Fecha por defecto: hoy + 1 mes
  const defaultDate = new Date()
  defaultDate.setMonth(defaultDate.getMonth() + 1)
  const defaultDateStr = defaultDate.toISOString().split('T')[0]

  const formHtml = `
    <div id="form-add-subject" class="academic-inline-form mb-3">
      <input
        type="text"
        id="input-subject-name"
        placeholder="Nombre de la asignatura"
        class="form-control form-control-sm mb-2"
        autocomplete="off"
      >
      <div class="d-flex align-items-center gap-2 mb-2">
        <label class="text-muted tiny mb-0 text-nowrap">Examen:</label>
        <input
          type="date"
          id="input-subject-exam"
          class="form-control form-control-sm"
          value="${defaultDateStr}"
        >
      </div>
      <div class="d-flex gap-1">
        <button type="button" id="btn-confirm-subject" class="btn btn-sm btn-success flex-grow-1">Guardar</button>
        <button type="button" id="btn-cancel-subject" class="btn btn-sm btn-outline-secondary"><i class="bi bi-x-lg"></i></button>
      </div>
    </div>
  `

  list.insertAdjacentHTML('afterbegin', formHtml)

  const nameInput = document.getElementById('input-subject-name')
  nameInput?.focus()

  const confirmHandler = async () => {
    const name = document.getElementById('input-subject-name')?.value.trim()
    const examDate = document.getElementById('input-subject-exam')?.value

    if (!name) { showToast('El nombre es obligatorio', 'warning'); return }
    if (!examDate) { showToast('La fecha del examen es obligatoria', 'warning'); return }

    document.getElementById('form-add-subject')?.remove()

    try {
      const { error } = await createSubject({ name, color: getRandomColor(), exam_date: examDate, close_date: null })
      if (error) { showError('No se pudo crear la asignatura'); return }
      showSuccess('Asignatura creada: ' + name)
      await loadAndRender()
      animateCoverageChange()
    } catch (err) {
      showError('Error inesperado')
    }
  }

  document.getElementById('btn-confirm-subject').addEventListener('click', confirmHandler)
  document.getElementById('btn-cancel-subject').addEventListener('click', () => {
    document.getElementById('form-add-subject')?.remove()
  })
  nameInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') confirmHandler()
    if (e.key === 'Escape') document.getElementById('btn-cancel-subject')?.click()
  })
}

async function handleAddTopic(subjectId) {
  const formId = `form-add-topic-${subjectId}`
  if (document.getElementById(formId)) {
    document.getElementById(formId).remove()
    return
  }

  const addBtn = document.querySelector(`[data-add-topic="${subjectId}"]`)
  if (!addBtn) return

  const formHtml = `
    <div id="${formId}" class="academic-inline-form mb-2">
      <input
        type="text"
        id="input-topic-name-${subjectId}"
        placeholder="Nombre del tema"
        class="form-control form-control-sm mb-2"
        autocomplete="off"
      >
      <div class="d-flex align-items-center gap-2 mb-2">
        <label class="text-muted tiny mb-0 text-nowrap">Pomodoros est.:</label>
        <input
          type="number"
          id="input-topic-sessions-${subjectId}"
          class="form-control form-control-sm"
          value="4" min="1"
          style="width: 70px"
        >
      </div>
      <div class="d-flex gap-1">
        <button type="button" id="btn-confirm-topic-${subjectId}" class="btn btn-sm btn-success flex-grow-1">Guardar</button>
        <button type="button" id="btn-cancel-topic-${subjectId}" class="btn btn-sm btn-outline-secondary"><i class="bi bi-x-lg"></i></button>
      </div>
    </div>
  `

  addBtn.insertAdjacentHTML('beforebegin', formHtml)

  const nameInput = document.getElementById(`input-topic-name-${subjectId}`)
  nameInput?.focus()

  const confirmHandler = async () => {
    const name = document.getElementById(`input-topic-name-${subjectId}`)?.value.trim()
    const sessionsVal = document.getElementById(`input-topic-sessions-${subjectId}`)?.value
    const estimated_sessions = parseInt(sessionsVal)

    if (!name) { showToast('El nombre es obligatorio', 'warning'); return }
    if (isNaN(estimated_sessions) || estimated_sessions < 1) {
      showToast('Ingresa al menos 1 pomodoro estimado', 'warning')
      return
    }

    document.getElementById(formId)?.remove()

    try {
      const topics = state.topicsBySubject[subjectId] ?? []
      const { error } = await createTopic({
        subject_id: subjectId,
        name,
        estimated_sessions,
        sort_order: topics.length + 1
      })
      if (error) { showError('Error al crear tema'); return }
      showSuccess('Tema creado: ' + name)
      await loadTopicsForSubject(subjectId)
      await loadAndRender()
      await toggleSubjectAccordion(subjectId)
      animateCoverageChange()
    } catch (err) {
      showError('Error inesperado')
    }
  }

  document.getElementById(`btn-confirm-topic-${subjectId}`).addEventListener('click', confirmHandler)
  document.getElementById(`btn-cancel-topic-${subjectId}`).addEventListener('click', () => {
    document.getElementById(formId)?.remove()
  })
  nameInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') confirmHandler()
    if (e.key === 'Escape') document.getElementById(`btn-cancel-topic-${subjectId}`)?.click()
  })
}

async function handleDeleteTopic(subjectId, topicId) {
  if (!confirm('⚠️ ¿Eliminar tema? Se perderá toda la información associada.')) {
    return
  }

  try {
    const { error } = await deleteTopic(topicId)

    if (error) {
      console.error('Error deleting topic:', error)
      showError('Error al eliminar: ' + error)
      return
    }

    showSuccess('✅ Tema eliminado')

    // Actualizar state
    if (state.topicsBySubject[subjectId]) {
      state.topicsBySubject[subjectId] = state.topicsBySubject[subjectId].filter(
        t => t.id !== topicId
      )
    }

    // Re-renderizar
    await loadTopicsForSubject(subjectId)
    await loadAndRender()
    animateCoverageChange()
  } catch (err) {
    console.error('Unexpected error:', err)
    showError('Error inesperado')
  }
}

async function handleDeleteSubject(subjectId) {
  const subject = state.subjects.find(s => s.id === subjectId)
  if (!subject) return

  if (!confirm(`⚠️ ¿Eliminar "${subject.name}"? 
  
Se eliminarán todos los temas y sesiones asociadas.`)) {
    return
  }

  try {
    const { error } = await deleteSubject(subjectId)

    if (error) {
      console.error('Error deleting subject:', error)
      showError('Error al eliminar: ' + error)
      return
    }

    showSuccess('✅ Asignatura eliminada')

    // Actualizar state
    delete state.topicsBySubject[subjectId]

    // Re-renderizar
    await loadAndRender()
    animateCoverageChange()
  } catch (err) {
    console.error('Unexpected error:', err)
    showError('Error inesperado')
  }
}

// ===== PHASE 4: PLANNER PANEL =====

/**
 * Montar el planificador semanal en un contenedor
 * @param {HTMLElement} container - Elemento donde renderizar
 */
export function mountPlanner(container) {
  if (!container) {
    console.error('❌ Container no existe')
    return
  }

  plannerContainerRef = container
  plannerCurrentWeekRefDate = new Date()
  plannerViewMode = 'week'
  renderAndLoadPlanner(plannerCurrentWeekRefDate)

  // ===== PHASE 6: Escuchar cambios en la cobertura y sesiones completadas =====
  // Cuando se completa un pomodoro en el timer, se emite academic-refresh
  // para que el planificador se actualice (muestre sesiones como completadas)
  window.addEventListener('academic-refresh', async () => {
    console.log('🔄 Planner: refreshing sessions...')
    await renderAndLoadPlanner(plannerCurrentWeekRefDate)
  })

  console.log('✅ Planner Panel mounted')
}

function attachPlannerHeaderListeners() {
  const togglePlannerBtn = document.getElementById('btn-toggle-planner')
  if (togglePlannerBtn) {
    togglePlannerBtn.addEventListener('click', () => {
      togglePanelBody('planner-panel-body', 'icon-toggle-planner')
    })
  }

  const prevWeekBtn = document.getElementById('btn-prev-week')
  if (prevWeekBtn) {
    prevWeekBtn.addEventListener('click', async () => {
      plannerCurrentWeekRefDate = shiftPlannerReferenceDate(plannerCurrentWeekRefDate, plannerViewMode, -1)
      await renderAndLoadPlanner(plannerCurrentWeekRefDate)
    })
  }

  const nextWeekBtn = document.getElementById('btn-next-week')
  if (nextWeekBtn) {
    nextWeekBtn.addEventListener('click', async () => {
      plannerCurrentWeekRefDate = shiftPlannerReferenceDate(plannerCurrentWeekRefDate, plannerViewMode, 1)
      await renderAndLoadPlanner(plannerCurrentWeekRefDate)
    })
  }

  const viewButtons = document.querySelectorAll('[data-planner-view]')
  viewButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const mode = btn.getAttribute('data-planner-view')
      if (!mode || mode === plannerViewMode) return
      plannerViewMode = mode
      await renderAndLoadPlanner(plannerCurrentWeekRefDate)
    })
  })
}

async function renderAndLoadPlanner(refDate) {
  if (!plannerContainerRef) return

  const wasCollapsed = document.getElementById('planner-panel-body')?.style.display === 'none'
  const visibleDates = getPlannerViewDates(refDate, plannerViewMode)

  plannerContainerRef.innerHTML = renderPlannerShell(visibleDates, plannerViewMode)
  attachPlannerHeaderListeners()
  if (wasCollapsed) {
    togglePanelBody('planner-panel-body', 'icon-toggle-planner')
  }
  await loadPlanner(visibleDates, plannerViewMode)
}

function shiftPlannerReferenceDate(refDate, mode, direction) {
  const d = new Date(refDate)
  if (mode === 'day') {
    d.setDate(d.getDate() + (direction * 1))
    return d
  }
  if (mode === 'month') {
    d.setMonth(d.getMonth() + direction)
    return d
  }
  d.setDate(d.getDate() + (direction * 7))
  return d
}

function getPlannerViewDates(refDate, mode) {
  if (mode === 'day') {
    return [toYmd(refDate)]
  }
  if (mode === 'month') {
    return getMonthDates(refDate)
  }
  return getWeekDates(refDate)
}

function toYmd(date) {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Obtener las fechas de la semana actual (Lun-Dom)
 * @param {Date} ref - Fecha de referencia
 * @returns {Array<string>} Array de YYYY-MM-DD
 */
function getWeekDates(ref) {
  const d = new Date(ref)
  const day = d.getDay() || 7 // domingo = 7, lunes = 1
  d.setDate(d.getDate() - day + 1) // start on Monday

  return Array.from({ length: 7 }, (_, i) => {
    const dd = new Date(d)
    dd.setDate(d.getDate() + i)
    return toYmd(dd)
  })
}

function getMonthDates(ref) {
  const d = new Date(ref)
  const year = d.getFullYear()
  const month = d.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  return Array.from({ length: daysInMonth }, (_, i) => {
    const dayDate = new Date(year, month, i + 1)
    return toYmd(dayDate)
  })
}

/**
 * Renderizar la estructura del planificador
 */
function renderPlannerShell(visibleDates, mode) {
  const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
  const rangeLabel = getPlannerRangeLabel(visibleDates, mode)

  const renderDayCard = (date, dayIndex, includeAddButton) => {
    const d = new Date(date + 'T00:00:00')
    const dayNum = d.getDate()
    const dayName = DAYS[dayIndex]
    return `
      <div class="planner-day" data-date="${date}">
        <div class="planner-day-label">
          <span class="day-name">${dayName}</span>
          <span class="day-num text-muted small">${dayNum}</span>
        </div>
        <div class="planner-sessions" id="sessions-${date}">
          <div class="text-center py-2">
            <div class="spinner-border spinner-border-sm text-muted" role="status">
              <span class="visually-hidden">Cargando...</span>
            </div>
          </div>
        </div>
        ${includeAddButton ? `
          <button
            class="btn btn-link btn-sm px-0 mt-1"
            data-add-session="${date}"
            title="Agregar sesión"
          >
            <i class="bi bi-plus-circle"></i> Agregar
          </button>
        ` : ''}
      </div>
    `
  }

  const bodyHtml = (() => {
    if (mode === 'day') {
      const dayIndex = (new Date(visibleDates[0] + 'T00:00:00').getDay() + 6) % 7
      return `<div class="planner-days planner-days-day">${renderDayCard(visibleDates[0], dayIndex, true)}</div>`
    }

    if (mode === 'month') {
      const monthGrid = renderMonthGridShell(visibleDates)
      return `<div class="planner-month-grid">${monthGrid}</div>`
    }

    const weekCards = visibleDates.map((date, i) => renderDayCard(date, i, false)).join('')
    return `
      <div class="planner-week-preview-note tiny text-muted mb-2">
        Vista previa semanal: muestra asignación por día sin el detalle de sesiones individuales.
      </div>
      <div class="planner-days planner-days-week">${weekCards}</div>
    `
  })()

  return `
    <div class="planner-panel">
      <div class="planner-header">
        <div class="d-flex align-items-center gap-2">
          <h6 class="mb-0">📅 Planificador</h6>
          <span class="planner-week-label">${rangeLabel}</span>
        </div>
        <div class="d-flex align-items-center gap-1">
          <button class="btn btn-sm btn-outline-secondary panel-toggle-btn planner-view-btn ${mode === 'day' ? 'active' : ''}" data-planner-view="day" title="Vista día">Día</button>
          <button class="btn btn-sm btn-outline-secondary panel-toggle-btn planner-view-btn ${mode === 'week' ? 'active' : ''}" data-planner-view="week" title="Vista semana">Semana</button>
          <button class="btn btn-sm btn-outline-secondary panel-toggle-btn planner-view-btn ${mode === 'month' ? 'active' : ''}" data-planner-view="month" title="Vista mes">Mes</button>
          <button class="btn btn-sm btn-outline-secondary panel-toggle-btn" id="btn-prev-week" title="Periodo anterior">
            <i class="bi bi-chevron-left"></i>
          </button>
          <button class="btn btn-sm btn-outline-secondary panel-toggle-btn" id="btn-next-week" title="Periodo siguiente">
            <i class="bi bi-chevron-right"></i>
          </button>
          <button class="btn btn-sm btn-outline-secondary panel-toggle-btn" id="btn-toggle-planner" title="Colapsar/expandir planificador">
            <i class="bi bi-chevron-up panel-toggle-icon" id="icon-toggle-planner"></i>
          </button>
        </div>
      </div>
      <div id="planner-panel-body" class="panel-collapsible-body">
        ${bodyHtml}
      </div>
    </div>
  `
}

function getPlannerRangeLabel(visibleDates, mode) {
  if (!visibleDates?.length) return ''
  const fmt = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
  if (mode === 'day') {
    const d = new Date(`${visibleDates[0]}T00:00:00`)
    return fmt(d)
  }
  if (mode === 'month') {
    const d = new Date(`${visibleDates[0]}T00:00:00`)
    const monthName = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(d)
    return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${d.getFullYear()}`
  }
  const first = new Date(`${visibleDates[0]}T00:00:00`)
  const last = new Date(`${visibleDates[visibleDates.length - 1]}T00:00:00`)
  return `${fmt(first)} - ${fmt(last)}`
}

function renderMonthGridShell(monthDates) {
  if (!monthDates?.length) return ''

  const firstDate = new Date(`${monthDates[0]}T00:00:00`)
  const mondayBasedDay = (firstDate.getDay() + 6) % 7
  const leadingEmpty = Array.from({ length: mondayBasedDay }, () => '<div class="planner-month-cell planner-month-cell-empty"></div>').join('')

  const dayCells = monthDates.map(date => {
    const d = new Date(`${date}T00:00:00`)
    return `
      <div class="planner-month-cell" data-date="${date}">
        <div class="planner-month-day-num">${d.getDate()}</div>
        <div class="planner-month-day-count" id="month-count-${date}">-</div>
      </div>
    `
  }).join('')

  return `
    <div class="planner-month-weekdays">
      <span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span><span>Dom</span>
    </div>
    <div class="planner-month-cells">
      ${leadingEmpty}
      ${dayCells}
    </div>
  `
}

/**
 * Cargar sesiones planificadas de la semana
 */
async function loadPlanner(visibleDates, mode) {
  try {
    const startDate = visibleDates[0]
    const endDate = visibleDates[visibleDates.length - 1]
    const { data, error } = await getPlannedSessionsForWeek(
      startDate,
      endDate
    )

    if (error) {
      console.error('Error loading planned sessions:', error)
      showError('No se pudieron cargar las sesiones planificadas')
      return
    }

    // Agrupar por fecha
    const byDate = {}
    visibleDates.forEach(d => {
      byDate[d] = []
    })

    data.forEach(ps => {
      if (byDate[ps.date]) {
        byDate[ps.date].push(ps)
      }
    })

    setState({ plannedByDate: byDate })

    if (mode === 'month') {
      renderMonthCounts(visibleDates, byDate)
      return
    }

    const showSessionItems = mode === 'day'
    visibleDates.forEach(date => {
      renderDaySessions(date, byDate[date] ?? [], { showSessionItems })
    })

    if (mode === 'day') {
      attachPlannerEvents(visibleDates)
    }
  } catch (err) {
    console.error('Unexpected error:', err)
    showError('Error cargando planificador')
  }
}

/**
 * Renderizar sesiones de un día
 */
function renderDaySessions(date, sessions, options = {}) {
  const { showSessionItems = true } = options
  const container = document.getElementById(`sessions-${date}`)
  if (!container) return

  const activePlannedId = window.__academicBridge?.activePlannedId ?? null

  if (!sessions || sessions.length === 0) {
    container.innerHTML = `
      <div class="text-center py-2">
        <span class="text-muted tiny">—</span>
      </div>
    `
    return
  }

  const topicGroups = {}
  sessions.forEach(ps => {
    const key = ps.topic_id || 'unknown'
    if (!topicGroups[key]) {
      topicGroups[key] = []
    }
    topicGroups[key].push(ps)
  })

  const summaryHtml = Object.values(topicGroups).map(group => {
    const first = group[0]
    const topicName = first.topics?.name ?? 'Sin tema'
    const subjectName = first.topics?.subjects?.name ?? ''
    const totalEstimated = first.topics?.estimated_sessions ?? group.length
    const assignedToday = group.length
    const assignedBefore = getTopicPlannedBeforeDate(first.topic_id, date)
    const remaining = Math.max(totalEstimated - (assignedBefore + assignedToday), 0)
    const progressText = assignedBefore > 0
      ? `${assignedToday}/(${assignedBefore})${totalEstimated}`
      : `${assignedToday}/${totalEstimated}`

    return `
      <div class="planner-topic-summary">
        <div class="pts-main">${escapeHtml(subjectName)} › ${escapeHtml(topicName)}</div>
        <div class="pts-meta">
          <span class="pts-progress">${progressText}</span>
          <span class="pts-remaining text-muted tiny">Quedan ${remaining}</span>
        </div>
      </div>
    `
  }).join('')

  const sessionsHtml = showSessionItems ? sessions.map(ps => {
    const topicName = ps.topics?.name ?? 'Sin tema'
    const subjectName = ps.topics?.subjects?.name ?? ''
    const isCompleted = ps.completed
    const isActive = activePlannedId && ps.id === activePlannedId
    const sessionDateLabel = formatSessionDateLabel(date)

    return `
      <div class="planned-session-item ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}" data-ps-id="${ps.id}">
        <div class="planned-session-check">
          <input
            class="form-check-input"
            type="checkbox"
            data-complete-ps="${ps.id}"
            ${isCompleted ? 'checked disabled' : ''}
            title="Marcar como completada"
          >
        </div>
        <div class="ps-index">[${ps.session_index}]</div>
        <div class="ps-info flex-grow-1">
          <div class="ps-topic">${escapeHtml(topicName)}</div>
          ${subjectName ? `<div class="ps-subject text-muted tiny">${escapeHtml(subjectName)}</div>` : ''}
          ${isActive ? `<div class="ps-active-label tiny">Sesión activa: ${sessionDateLabel}</div>` : ''}
        </div>
        <!-- Phase 6: Button to activate session for timer -->
        ${!isCompleted ? `
          <button 
            class="btn btn-link btn-sm p-0 text-success" 
            data-activate-ps="${ps.id}"
            title="Establecer como sesión activa para el timer"
          >
            <i class="bi bi-play-circle"></i>
          </button>
        ` : ''}
        <button 
          class="btn btn-link btn-sm p-0 text-danger" 
          data-del-ps="${ps.id}"
          title="Eliminar"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>
    `
  }).join('') : ''

  container.innerHTML = `
    ${summaryHtml}
    ${sessionsHtml}
  `

  if (!showSessionItems) {
    return
  }

  // Adjuntar listeners a botones
  sessions.forEach(ps => {
    // Complete checkbox
    const completeChk = container.querySelector(`[data-complete-ps="${ps.id}"]`)
    if (completeChk) {
      completeChk.addEventListener('change', async (ev) => {
        if (!ev.target.checked) {
          ev.target.checked = true
          return
        }

        const { error } = await completePlannedSession(ps.id)
        if (error) {
          ev.target.checked = false
          showError('Error al marcar sesión como completada: ' + error)
          return
        }

        if (window.__academicBridge?.activePlannedId === ps.id && typeof window.clearAcademicSession === 'function') {
          window.clearAcademicSession()
        }

        showSuccess('✅ Sesión marcada como completada')
        await renderAndLoadPlanner(plannerCurrentWeekRefDate)
        await loadAndRender()
        animateCoverageChange()
      })
    }

    // Delete button
    const delBtn = container.querySelector(`[data-del-ps="${ps.id}"]`)
    if (delBtn) {
      delBtn.addEventListener('click', () => handleDeletePlannedSession(ps.id, date))
    }

    // Phase 6: Activate button (set session for timer)
    const activateBtn = container.querySelector(`[data-activate-ps="${ps.id}"]`)
    if (activateBtn) {
      activateBtn.addEventListener('click', () => {
        const topicId = ps.topic_id
        const psId = ps.id
        window.setAcademicSession({
          topicId,
          plannedId: psId,
          plannedDate: date,
          topicName: ps.topics?.name ?? 'Sin tema',
          subjectName: ps.topics?.subjects?.name ?? ''
        })
        showSuccess(`✅ Sesión activa: ${ps.topics?.name} (${ps.topics?.subjects?.name})`)

        const currentSessions = state.plannedByDate[date] ?? []
        renderDaySessions(date, currentSessions, { showSessionItems: true })
      })
    }
  })
}

function formatSessionDateLabel(ymdDate) {
  const d = new Date(`${ymdDate}T00:00:00`)
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'numeric',
    year: '2-digit'
  }).format(d)
}

function renderMonthCounts(monthDates, byDate) {
  monthDates.forEach(date => {
    const countEl = document.getElementById(`month-count-${date}`)
    if (!countEl) return
    const planned = byDate[date]?.length ?? 0
    countEl.textContent = `${planned} ses.`
    countEl.classList.toggle('has-sessions', planned > 0)
  })
}

/**
 * Adjuntar listeners generales del planificador
 */
function attachPlannerEvents(weekDates) {
  weekDates.forEach(date => {
    const addBtn = document.querySelector(`[data-add-session="${date}"]`)
    if (addBtn) {
      addBtn.addEventListener('click', () => handleAddPlannedSession(date))
    }
  })
}

/**
 * Agregar sesión planificada para una fecha
 */
async function handleAddPlannedSession(date) {
  const formId = `form-add-session-${date}`

  // Toggle: si el form ya existe, cerrarlo
  if (document.getElementById(formId)) {
    document.getElementById(formId).remove()
    return
  }

  const dayEl = document.querySelector(`[data-date="${date}"]`)
  const addBtn = dayEl?.querySelector(`[data-add-session="${date}"]`)
  if (!addBtn) return

  // Cargar temas disponibles (cache o API)
  const { data: allTopics } = await loadAllTopicsForSelect()

  if (!allTopics?.length) {
    showToast('Crea asignaturas y temas primero', 'warning')
    return
  }

  const optionsHtml = allTopics
    .map(t => `<option value="${t.id}">${escapeHtml(t.subjectName)} › ${escapeHtml(t.name)} (${t.estimated_sessions} sesiones)</option>`)
    .join('')

  const topicsById = new Map(allTopics.map(t => [t.id, t]))

  const formHtml = `
    <div id="${formId}" class="academic-inline-form mt-1 mb-1">
      <select class="form-select form-select-sm mb-2" id="select-topic-${date}">
        <option value="">Elige un tema...</option>
        ${optionsHtml}
      </select>
      <div class="d-flex align-items-center gap-2 mb-2">
        <label class="text-muted tiny mb-0 text-nowrap">Sesiones:</label>
        <input
          type="number"
          class="form-control form-control-sm"
          id="input-qty-session-${date}"
          value="1"
          min="1"
          style="width: 80px"
        >
      </div>
      <div class="planner-assignment-help tiny mb-2" id="session-progress-${date}">
        Selecciona tema y cantidad de sesiones.
      </div>
      <div class="d-flex gap-1">
        <button type="button" id="btn-confirm-session-${date}" class="btn btn-sm btn-success flex-grow-1">
          <i class="bi bi-plus-lg"></i> Añadir
        </button>
        <button type="button" id="btn-cancel-session-${date}" class="btn btn-sm btn-outline-secondary">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>
    </div>
  `

  addBtn.insertAdjacentHTML('beforebegin', formHtml)

  document.getElementById(`btn-cancel-session-${date}`).addEventListener('click', () => {
    document.getElementById(formId)?.remove()
  })

  const selectEl = document.getElementById(`select-topic-${date}`)
  const qtyEl = document.getElementById(`input-qty-session-${date}`)
  const helpEl = document.getElementById(`session-progress-${date}`)

  const updateProgressHint = () => {
    const topicId = selectEl?.value
    if (!topicId) {
      helpEl.textContent = 'Selecciona tema y cantidad de sesiones.'
      return
    }

    const topic = topicsById.get(topicId)
    const total = topic?.estimated_sessions ?? 0
    const alreadyPlanned = getTopicWeekPlannedCount(topicId)
    const remaining = Math.max(total - alreadyPlanned, 0)
    const qty = Math.max(parseInt(qtyEl?.value || '1') || 1, 1)
    const remainingAfter = Math.max(remaining - qty, 0)

    if (qtyEl) {
      qtyEl.max = String(Math.max(remaining, 1))
    }

    helpEl.textContent = `Planificadas: ${alreadyPlanned}/${total}. Esta asignación: ${qty}. Quedarán: ${remainingAfter}.`
  }

  selectEl?.addEventListener('change', updateProgressHint)
  qtyEl?.addEventListener('input', updateProgressHint)
  updateProgressHint()

  document.getElementById(`btn-confirm-session-${date}`).addEventListener('click', async () => {
    const topicId = document.getElementById(`select-topic-${date}`)?.value
    if (!topicId) { showToast('Elige un tema', 'warning'); return }

    const qtyRaw = document.getElementById(`input-qty-session-${date}`)?.value
    const qty = parseInt(qtyRaw)
    if (isNaN(qty) || qty < 1) {
      showToast('Indica una cantidad válida de sesiones', 'warning')
      return
    }

    const topic = topicsById.get(topicId)
    const total = topic?.estimated_sessions ?? 0
    const alreadyPlanned = getTopicWeekPlannedCount(topicId)
    const remaining = Math.max(total - alreadyPlanned, 0)

    if (qty > remaining) {
      showToast(`Solo quedan ${remaining} sesiones por planificar para este tema`, 'warning')
      return
    }

    document.getElementById(formId)?.remove()

    try {
      const topic = topicsById.get(topicId)
      const subjectId = topic?.subjectId ?? null
      for (let i = 0; i < qty; i++) {
        const { error } = await addPlannedSession(topicId, date, subjectId)
        if (error) {
          console.error('addPlannedSession returned error:', error)
          showError(`Error al añadir sesiones: ${error}`)
          return
        }
      }

      showSuccess(`Añadidas ${qty} sesiones`)

      await renderAndLoadPlanner(plannerCurrentWeekRefDate)
      await loadAndRender()
      animateCoverageChange()
    } catch (err) {
      showError('Error inesperado')
    }
  })
}

/**
 * Cargar todos los temas con nombre de asignatura (para selectores)
 * Usa caché si está disponible, sino carga desde API
 */
async function loadAllTopicsForSelect() {
  // Intentar construir desde caché
  const cached = state.subjects.flatMap(s => {
    const topics = state.topicsBySubject[s.id] ?? []
    return topics.map(t => ({
      id: t.id,
      name: t.name,
      subjectName: s.name,
      subjectId: s.id,
      estimated_sessions: t.estimated_sessions ?? 1
    }))
  })
  if (cached.length > 0) return { data: cached }

  // Cargar todos los temas de todas las asignaturas via API
  const allTopics = []
  for (const subject of state.subjects) {
    const { data } = await getTopics(subject.id)
    if (data) {
      data.forEach(t => allTopics.push({
        id: t.id,
        name: t.name,
        subjectName: subject.name,
        subjectId: subject.id,
        estimated_sessions: t.estimated_sessions ?? 1
      }))
      state.topicsBySubject[subject.id] = data
    }
  }
  return { data: allTopics }
}

function getTopicWeekPlannedCount(topicId) {
  return Object.values(state.plannedByDate)
    .flat()
    .filter(ps => ps.topic_id === topicId).length
}

function getTopicPlannedBeforeDate(topicId, date) {
  return Object.entries(state.plannedByDate)
    .filter(([d]) => d < date)
    .flatMap(([, sessions]) => sessions)
    .filter(ps => ps.topic_id === topicId)
    .length
}

/**
 * Eliminar sesión planificada
 */
async function handleDeletePlannedSession(psId, date) {
  if (!confirm('⚠️ ¿Eliminar sesión planificada?')) {
    return
  }

  try {
    const { error } = await deletePlannedSession(psId)

    if (error) {
      console.error('Error deleting session:', error)
      showError('Error al eliminar: ' + error)
      return
    }

    showSuccess('✅ Sesión eliminada')

    // Actualizar state
    if (state.plannedByDate[date]) {
      state.plannedByDate[date] = state.plannedByDate[date].filter(ps => ps.id !== psId)
    }

    // Re-renderizar ese día
    renderDaySessions(date, state.plannedByDate[date])

    // Refrescar cobertura
    await loadAndRender()
    animateCoverageChange()
  } catch (err) {
    console.error('Unexpected error:', err)
    showError('Error inesperado')
  }
}

// ===== UTILITY FUNCTIONS =====

function formatDaysToExam(days) {
  if (days < 0) return '❌ Vencido'
  if (days === 0) return '🔴 Hoy'
  if (days === 1) return '🟠 Mañana'
  if (days <= 7) return `🟡 ${days}d`
  if (days <= 30) return `🟢 ${Math.ceil(days / 7)}w`
  return `🟢 ${Math.ceil(days / 30)}m`
}

function getRandomColor() {
  const colors = [
    '#7c5cff', // Púrpura
    '#ff6b6b', // Rojo
    '#4ecdc4', // Turquesa
    '#45b7d1', // Azul
    '#f9ca24', // Amarillo
    '#6c5ce7', // Índigo
    '#a29bfe', // Violeta
    '#fd79a8'  // Rosa
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

// ===== PHASE 7: TOAST NOTIFICATIONS =====

function showToast(message, type = 'info') {
  let container = document.getElementById('academic-toast-container')
  if (!container) {
    container = document.createElement('div')
    container.id = 'academic-toast-container'
    document.body.appendChild(container)
  }

  const icons = { success: '✅', error: '⚠️', warning: '⚠️', info: 'ℹ️' }
  const toast = document.createElement('div')
  toast.className = `academic-toast academic-toast-${type}`
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] ?? 'ℹ️'}</span>
    <span>${message}</span>
  `
  container.appendChild(toast)

  requestAnimationFrame(() => toast.classList.add('academic-toast-show'))

  setTimeout(() => {
    toast.classList.remove('academic-toast-show')
    setTimeout(() => toast.remove(), 300)
  }, 3200)
}

function showError(msg) {
  console.error(msg)
  showToast(msg, 'error')
}

function showSuccess(msg) {
  console.log(msg)
  showToast(msg, 'success')
}

// ===== PHASE 5: ANIMATIONS =====

/**
 * Animar badges cuando aparecen
 * Efecto de fade-in con scale
 */
function animateBadgesOnAppear() {
  const badges = document.querySelectorAll('.coverage-badge')
  badges.forEach((badge, index) => {
    badge.style.opacity = '0'
    badge.style.transform = 'scale(0.9)'
    setTimeout(() => {
      badge.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
      badge.style.opacity = '1'
      badge.style.transform = 'scale(1)'
    }, index * 50) // Cascada de animaciones
  })
}

/**
 * Animar cambio de cobertura
 * Flash visual cuando la cobertura se actualiza
 */
function animateCoverageChange() {
  const badges = document.querySelectorAll('.coverage-badge')
  badges.forEach(badge => {
    badge.style.animation = 'none'
    // Trigger reflow para reiniciar la animación
    void badge.offsetWidth
    badge.style.animation = 'coverageFlash 0.6s ease-in-out'
  })
}

// Actualizar el archivo CSS para incluir la animación coverageFlash si no existe
// (Ya se incluye en el CSS mediante dangerpulse para los danger badges)
