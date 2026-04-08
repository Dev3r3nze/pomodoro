/**
 * Academic API Module (Phase 2)
 * CRUD functions para Supabase - Subjects, Topics, Planned Sessions, Session Logs
 * 
 * Patrón: Funciones puras sin clases
 * Return: { data, error } o { error } siempre
 */

import { initSupabase } from '../auth/supabase-client.js'

let plannedSessionDateColumnCache = null
let plannedSessionIndexColumnCache = null
let subjectExamDateColumnCache = null
let subjectCloseDateColumnCache = null

// ===== Helper: Get Supabase Client =====

async function getClient() {
  let client = window.__supabase
  if (!client) {
    client = await initSupabase()
  }
  if (!client) {
    throw new Error('Supabase no inicializado')
  }
  return client
}

function pickFirstExistingKey(row, candidates) {
  return candidates.find(key => Object.prototype.hasOwnProperty.call(row, key)) || null
}

async function getPlannedSessionSchema(supabase, userId) {
  if (plannedSessionDateColumnCache) {
    return {
      dateColumn: plannedSessionDateColumnCache,
      indexColumn: plannedSessionIndexColumnCache
    }
  }

  // Importante: esta consulta no referencia columnas opcionales,
  // por lo que no produce 400 aunque el esquema varíe o no haya filas.
  const { data, error } = await supabase
    .from('planned_sessions')
    .select('*')
    .eq('user_id', userId)
    .limit(1)

  if (error) {
    throw new Error(error.message || 'No se pudo leer planned_sessions')
  }

  if (!data || data.length === 0) {
    return {
      dateColumn: null,
      indexColumn: null,
      isEmpty: true
    }
  }

  const row = data[0]
  const detectedDateColumn = pickFirstExistingKey(row, ['date', 'session_date', 'planned_date'])
  const detectedIndexColumn = pickFirstExistingKey(row, ['session_index', 'session_order', 'pomodoro_index'])

  if (!detectedDateColumn) {
    throw new Error('No se encontró columna de fecha en planned_sessions')
  }

  plannedSessionDateColumnCache = detectedDateColumn
  plannedSessionIndexColumnCache = detectedIndexColumn

  return {
    dateColumn: detectedDateColumn,
    indexColumn: detectedIndexColumn,
    isEmpty: false
  }
}

async function detectColumn(supabase, table, candidates) {
  let lastError = null

  for (const column of candidates) {
    const { error } = await supabase
      .from(table)
      .select(`id, ${column}`)
      .limit(1)

    if (!error) {
      return column
    }

    lastError = error
  }

  throw new Error(lastError?.message || `No se pudo detectar columna en ${table}`)
}

async function getSubjectExamDateColumn(supabase) {
  if (subjectExamDateColumnCache) {
    return subjectExamDateColumnCache
  }

  subjectExamDateColumnCache = await detectColumn(supabase, 'subjects', ['exam_date', 'exam_day'])
  return subjectExamDateColumnCache
}

async function getSubjectCloseDateColumn(supabase) {
  if (subjectCloseDateColumnCache !== null) {
    return subjectCloseDateColumnCache || null
  }

  try {
    subjectCloseDateColumnCache = await detectColumn(
      supabase,
      'subjects',
      ['close_date', 'recommended_close_date']
    )
  } catch {
    subjectCloseDateColumnCache = ''
  }

  return subjectCloseDateColumnCache || null
}

// ===== SUBJECTS =====
// Representan asignaturas (Matemáticas, Historia, etc)

/**
 * Obtener todas las asignaturas del usuario actual
 */
export async function getSubjects() {
  try {
    const supabase = await getClient()
    const examDateColumn = await getSubjectExamDateColumn(supabase)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: [], error: 'No hay usuario autenticado' }
    }

    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('user_id', user.id)
      .order(examDateColumn)

    const normalizedData = (data ?? []).map(row => ({
      ...row,
      exam_date: row[examDateColumn] ?? row.exam_date ?? null
    }))

    return { data: normalizedData, error }
  } catch (err) {
    console.error('getSubjects error:', err)
    return { data: [], error: err.message }
  }
}

/**
 * Crear una nueva asignatura
 * @param {Object} params - { name, color, exam_date, close_date }
 */
export async function createSubject({ name, color, exam_date, close_date }) {
  try {
    const supabase = await getClient()
    const examDateColumn = await getSubjectExamDateColumn(supabase)
    const closeDateColumn = await getSubjectCloseDateColumn(supabase)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: 'No hay usuario autenticado' }
    }

    const payload = {
      user_id: user.id,
      name,
      color,
      [examDateColumn]: exam_date
    }

    if (closeDateColumn) {
      payload[closeDateColumn] = close_date ?? null
    }

    const { data, error } = await supabase
      .from('subjects')
      .insert([payload])
      .select()
      .single()

    const normalizedData = data
      ? {
          ...data,
          exam_date: data[examDateColumn] ?? data.exam_date ?? null
        }
      : null

    return { data: normalizedData, error }
  } catch (err) {
    console.error('createSubject error:', err)
    return { data: null, error: err.message }
  }
}

/**
 * Eliminar una asignatura
 */
export async function deleteSubject(id) {
  try {
    const supabase = await getClient()
    const { error } = await supabase
      .from('subjects')
      .delete()
      .eq('id', id)

    return { error }
  } catch (err) {
    console.error('deleteSubject error:', err)
    return { error: err.message }
  }
}

// ===== TOPICS =====
// Representan temas dentro de una asignatura (Álgebra, Trigonometría, etc)

/**
 * Obtener todos los temas de una asignatura
 */
export async function getTopics(subjectId) {
  try {
    const supabase = await getClient()
    const { data, error } = await supabase
      .from('topics')
      .select('*')
      .eq('subject_id', subjectId)

    return { data: data ?? [], error }
  } catch (err) {
    console.error('getTopics error:', err)
    return { data: [], error: err.message }
  }
}

/**
 * Crear un nuevo tema
 * @param {Object} params - { subject_id, name, estimated_sessions, sort_order }
 */
export async function createTopic({ subject_id, name, estimated_sessions, sort_order }) {
  try {
    const supabase = await getClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: 'No hay usuario autenticado' }
    }

    const { data, error } = await supabase
      .from('topics')
      .insert([{
        user_id: user.id,
        subject_id,
        name,
        estimated_sessions
      }])
      .select()
      .single()

    return { data, error }
  } catch (err) {
    console.error('createTopic error:', err)
    return { data: null, error: err.message }
  }
}

/**
 * Eliminar un tema
 */
export async function deleteTopic(id) {
  try {
    const supabase = await getClient()
    const { error } = await supabase
      .from('topics')
      .delete()
      .eq('id', id)

    return { error }
  } catch (err) {
    console.error('deleteTopic error:', err)
    return { error: err.message }
  }
}

// ===== PLANNED SESSIONS =====
// Representan pomodoros planificados para un día específico
// REGLA: 1 fila = 1 pomodoro (25 min siempre)

/**
 * Obtener sesiones planificadas para un rango de fechas
 * @param {string} dateFrom - 'YYYY-MM-DD'
 * @param {string} dateTo - 'YYYY-MM-DD'
 */
export async function getPlannedSessionsForWeek(dateFrom, dateTo) {
  try {
    const supabase = await getClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: [], error: 'No hay usuario autenticado' }
    }

    const { dateColumn, indexColumn, isEmpty } = await getPlannedSessionSchema(supabase, user.id)

    if (isEmpty) {
      return { data: [], error: null }
    }

    let query = supabase
      .from('planned_sessions')
      .select(`
        *,
        topics (
          id,
          name,
          subject_id,
          estimated_sessions,
          subjects (
            id,
            name,
            color
          )
        )
      `)
      .eq('user_id', user.id)
      .gte(dateColumn, dateFrom)
      .lte(dateColumn, dateTo)
      .order(dateColumn)

    if (indexColumn) {
      query = query.order(indexColumn)
    }

    const { data, error } = await query

    const normalizedData = (data ?? []).map(row => ({
      ...row,
      date: row[dateColumn] ?? row.date ?? null,
      session_index: indexColumn ? (row[indexColumn] ?? row.session_index ?? 1) : (row.session_index ?? 1)
    }))

    return { data: normalizedData, error }
  } catch (err) {
    console.error('getPlannedSessionsForWeek error:', err)
    return { data: [], error: err.message }
  }
}

/**
 * Agregar una nueva sesión planificada para un tema y fecha
 * Automáticamente calcula el siguiente session_index para esa fecha+tema
 * @param {string} topicId - ID del tema
 * @param {string} date - 'YYYY-MM-DD'
 */
export async function addPlannedSession(topicId, date, subjectId = null) {
  try {
    const supabase = await getClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: 'No hay usuario autenticado' }
    }

    const schema = await getPlannedSessionSchema(supabase, user.id)

    // Candidatos de columna de fecha. Si ya fue detectada usamos solo esa.
    const dateColumnCandidates = schema.dateColumn
      ? [schema.dateColumn]
      : ['planned_date', 'date', 'session_date', 'scheduled_date', 'plan_date', 'session_day', 'scheduled_for']

    // indexColumn: solo si fue detectado desde filas reales, no asumir por defecto.
    const indexColumn = schema.indexColumn || null

    for (const dateColumn of dateColumnCandidates) {
      // Obtener siguiente index para ese tema y fecha (solo si la columna de index existe)
      let nextIndex = null
      if (indexColumn) {
        const { count, error: countError } = await supabase
          .from('planned_sessions')
          .select('id', { count: 'exact', head: true })
          .eq('topic_id', topicId)
          .eq(dateColumn, date)

        if (countError) {
          console.error('addPlannedSession count error:', countError)
          return { data: null, error: countError.message || countError }
        }
        nextIndex = (count ?? 0) + 1
      }

      const payload = {
        user_id: user.id,
        topic_id: topicId,
        [dateColumn]: date,
        completed: false
      }

      if (subjectId) payload.subject_id = subjectId

      if (indexColumn && nextIndex !== null) {
        payload[indexColumn] = nextIndex
      }

      const { data, error } = await supabase
        .from('planned_sessions')
        .insert([payload])
        .select()
        .single()

      if (!error) {
        // Inserción exitosa — cachear columna detectada
        plannedSessionDateColumnCache = dateColumn
        return { data, error: null }
      }

      // Loguear el error completo para diagnóstico
      console.error('addPlannedSession insert error:', { dateColumn, code: error.code, message: error.message, details: error.details })

      // Si la columna no existe (42703 = PostgreSQL, PGRST204 = PostgREST), probar la siguiente candidata
      if (error.code === '42703' || error.code === 'PGRST204') continue

      // Cualquier otro error es definitivo
      return { data: null, error: `[${error.code}] ${error.message}` }
    }

    return { data: null, error: 'No se encontró una columna de fecha válida en planned_sessions. Revisa el esquema de la tabla.' }
  } catch (err) {
    console.error('addPlannedSession error:', err)
    return { data: null, error: err.message }
  }
}

/**
 * Marcar una sesión planificada como completada
 */
export async function completePlannedSession(id) {
  try {
    const supabase = await getClient()
    const { data, error } = await supabase
      .from('planned_sessions')
      .update({
        completed: true,
        completed_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    return { data, error }
  } catch (err) {
    console.error('completePlannedSession error:', err)
    return { data: null, error: err.message }
  }
}

/**
 * Eliminar una sesión planificada
 */
export async function deletePlannedSession(id) {
  try {
    const supabase = await getClient()
    const { error } = await supabase
      .from('planned_sessions')
      .delete()
      .eq('id', id)

    return { error }
  } catch (err) {
    console.error('deletePlannedSession error:', err)
    return { error: err.message }
  }
}

// ===== SESSION LOGS =====
// Registro de sesiones completadas (para estadísticas)

/**
 * Registrar una sesión completada
 * @param {string} topicId - ID del tema
 * @param {string} plannedSessionId - ID de la sesión planificada (opcional)
 */
export async function logSession(topicId, plannedSessionId = null) {
  try {
    const supabase = await getClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: 'No hay usuario autenticado' }
    }

    const { data, error } = await supabase
      .from('session_logs')
      .insert([{
        user_id: user.id,
        topic_id: topicId,
        planned_session_id: plannedSessionId,
        completed_at: new Date().toISOString()
      }])
      .select()
      .single()

    return { data, error }
  } catch (err) {
    console.error('logSession error:', err)
    return { data: null, error: err.message }
  }
}

// ===== COVERAGE CALCULATION =====
// Calcula estadísticas de cobertura: estimado/planificado/completado

/**
 * Obtener cobertura para todas las asignaturas del usuario
 * Calcula: estimated, planned, completed sesiones por asignatura
 * También calcula días hasta examen
 */
export async function getCoverageForSubjects() {
  try {
    const supabase = await getClient()
    const examDateColumn = await getSubjectExamDateColumn(supabase)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: [], error: 'No hay usuario autenticado' }
    }

    const { data, error } = await supabase
      .from('subjects')
      .select(`
        id,
        name,
        color,
        ${examDateColumn},
        topics (
          id,
          estimated_sessions,
          planned_sessions (
            id,
            completed
          )
        )
      `)
      .eq('user_id', user.id)
      .order(examDateColumn)

    if (error) {
      return { data: [], error }
    }

    // Calcular cobertura en JavaScript (más flexible que SQL view)
    const result = data.map(subject => {
      // Contar sesiones estimadas totales
      const estimated = subject.topics.reduce((sum, t) => sum + (t.estimated_sessions ?? 0), 0)

      // Contar sesiones planificadas totales
      const allPlanned = subject.topics.flatMap(t => t.planned_sessions ?? [])
      const planned = allPlanned.length

      // Contar sesiones completadas
      const completed = allPlanned.filter(ps => ps.completed).length

      // Calcular días hasta examen
      const normalizedExamDate = subject[examDateColumn] ?? subject.exam_date
      const examDate = new Date(normalizedExamDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      examDate.setHours(0, 0, 0, 0)
      const daysToExam = Math.ceil((examDate - today) / 86400000)

      return {
        ...subject,
        exam_date: normalizedExamDate,
        coverage: { estimated, planned, completed },
        daysToExam
      }
    })

    return { data: result, error: null }
  } catch (err) {
    console.error('getCoverageForSubjects error:', err)
    return { data: [], error: err.message }
  }
}

// ===== UTILITY FUNCTIONS =====

/**
 * Obtener estadísticas generales del usuario
 */
export async function getStudyStats() {
  try {
    const supabase = await getClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: 'No hay usuario autenticado' }
    }

    // Contar sesiones completadas totales
    const { count: completedCount } = await supabase
      .from('session_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)

    // Contar asignaturas
    const { count: subjectsCount } = await supabase
      .from('subjects')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)

    return {
      data: {
        completedSessions: completedCount ?? 0,
        totalSubjects: subjectsCount ?? 0,
        completedMinutes: (completedCount ?? 0) * 25
      },
      error: null
    }
  } catch (err) {
    console.error('getStudyStats error:', err)
    return { data: null, error: err.message }
  }
}

/**
 * Verificar si Supabase está disponible
 */
export async function isSupabaseReady() {
  try {
    const supabase = await getClient()
    const { data, error } = await supabase.auth.getSession()
    return !!data?.session && !error
  } catch (err) {
    return false
  }
}
