// Supabase Client Configuration
// Este archivo contiene la configuración de Supabase y funciones de autenticación

// ⏸️ FLAG DE PAUSA: Cambiar a 'true' para desactivar temporalmente Supabase
const SUPABASE_ENABLED = false;

// Credenciales de Supabase (desde .env.local)
// Asegúrate de tener Supabase JS cargado via CDN en index.html

const SUPABASE_URL = 'https://ctfxdvtznkmenimfrzda.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN0ZnhkdnR6bmttZW5pbWZyemRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1ODAyODksImV4cCI6MjA5MTE1NjI4OX0.BEh0Quh-sOaLxX8R97wawhLnn8xt2Tcp8Vi8FQr-aZ0'

// Verifica que estén configuradas (solo si SUPABASE_ENABLED es true)
if (SUPABASE_ENABLED) {
  if (!SUPABASE_URL || SUPABASE_URL.includes('YOUR_PROJECT')) {
    console.warn('⚠️ SUPABASE_URL no está configurada. Configura en src/auth/supabase-client.js')
  }

  if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.includes('YOUR_ANON_KEY')) {
    console.warn('⚠️ SUPABASE_ANON_KEY no está configurada. Configura en src/auth/supabase-client.js')
  }
} else {
  console.log('⏸️ Supabase pausado temporalmente - Modo offline activado')
}

// Crear cliente de Supabase (requiere que @supabase/supabase-js esté cargado)
let supabase = null

export async function initSupabase() {
  if (!SUPABASE_ENABLED) {
    console.log('⏸️ Supabase desactivado. Retornando null.');
    return null
  }

  if (typeof window.supabase === 'undefined') {
    console.error('Supabase JS library no cargada. Agrega: <script src=\"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2\"></script> en index.html');
    return null
  }

  try {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    console.log('✅ Supabase inicializado')
    return supabase
  } catch (error) {
    console.error('❌ Error inicializando Supabase:', error)
    return null
  }
}

export function getSupabase() {
  if (!SUPABASE_ENABLED || !supabase) {
    return null
  }
  return supabase
}

// ===== AUTH FUNCTIONS =====

export async function signUp(email, password) {
  if (!SUPABASE_ENABLED) return { data: null, error: 'Supabase pausado' }
  
  const client = getSupabase()
  if (!client) return { data: null, error: 'Supabase not initialized' }

  const { data, error } = await client.auth.signUp({
    email,
    password
  })
  return { data, error }
}

export async function signIn(email, password) {
  if (!SUPABASE_ENABLED) return { data: null, error: 'Supabase pausado' }
  
  const client = getSupabase()
  if (!client) return { data: null, error: 'Supabase not initialized' }

  const { data, error } = await client.auth.signInWithPassword({
    email,
    password
  })

  if (!error && data.session) {
    // Guardar sesión en localStorage para acceso rápido
    localStorage.setItem('pomodoro.auth.session', JSON.stringify(data.session))
  }

  return { data, error }
}

export async function signOut() {
  if (!SUPABASE_ENABLED) return { error: 'Supabase pausado' }
  
  const client = getSupabase()
  if (!client) return { error: 'Supabase not initialized' }

  const { error } = await client.auth.signOut()
  
  if (!error) {
    localStorage.removeItem('pomodoro.auth.session')
  }

  return { error }
}

export async function getCurrentSession() {
  if (!SUPABASE_ENABLED) return { data: { session: null }, error: null }
  
  const client = getSupabase()
  if (!client) return { data: { session: null }, error: null }

  const { data, error } = await client.auth.getSession()
  return { data, error }
}

export async function getCurrentUser() {
  if (!SUPABASE_ENABLED) return { data: { user: null }, error: null }
  
  const client = getSupabase()
  if (!client) return { data: { user: null }, error: null }

  const { data, error } = await client.auth.getUser()
  return { data, error }
}

export function onAuthStateChange(callback) {
  if (!SUPABASE_ENABLED) {
    console.log('⏸️ onAuthStateChange: Supabase pausado')
    return null
  }

  const client = getSupabase()
  if (!client) return null

  const subscription = client.auth.onAuthStateChange((event, session) => {
    callback(event, session)
  })

  return subscription
}

// ===== UTILITY FUNCTIONS =====

export async function getAuthToken() {
  const { data: { session } } = await getCurrentSession()
  return session?.access_token || null
}

export async function isAuthenticated() {
  const { data: { session } } = await getCurrentSession()
  return !!session
}

// DEBUG: Función para verificar configuración
export function debugSupabase() {
  console.log('🔍 Supabase Debug Info:')
  console.log('  URL:', SUPABASE_URL)
  console.log('  Key:', SUPABASE_ANON_KEY.substring(0, 20) + '...')
  console.log('  Client:', supabase ? '✅ Initialized' : '❌ Not initialized')
}
