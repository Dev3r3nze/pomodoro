// Supabase Client Configuration
// Este archivo contiene la configuración de Supabase y funciones de autenticación

// Credenciales de Supabase (desde .env.local)
// Asegúrate de tener Supabase JS cargado via CDN en index.html

const SUPABASE_URL = 'https://ctfxdvtznkmenimfrzda.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN0ZnhkdnR6bmttZW5pbWZyemRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1ODAyODksImV4cCI6MjA5MTE1NjI4OX0.BEh0Quh-sOaLxX8R97wawhLnn8xt2Tcp8Vi8FQr-aZ0'

// Verifica que estén configuradas
if (!SUPABASE_URL || SUPABASE_URL.includes('YOUR_PROJECT')) {
  console.warn('⚠️ SUPABASE_URL no está configurada. Configura en src/auth/supabase-client.js')
}

if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.includes('YOUR_ANON_KEY')) {
  console.warn('⚠️ SUPABASE_ANON_KEY no está configurada. Configura en src/auth/supabase-client.js')
}

// Crear cliente de Supabase (requiere que @supabase/supabase-js esté cargado)
let supabase = null

export async function initSupabase() {
  if (typeof window.supabase === 'undefined') {
    console.error('Supabase JS library no cargada. Agrega: <script src=\"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2\"></script> en index.html');
    return null
  }

  supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  console.log('✅ Supabase inicializado')
  return supabase
}

export function getSupabase() {
  if (!supabase) {
    console.error('Supabase no inicializado. Llama a initSupabase() primero.')
  }
  return supabase
}

// ===== AUTH FUNCTIONS =====

export async function signUp(email, password) {
  const client = getSupabase()
  if (!client) return { data: null, error: 'Supabase not initialized' }

  const { data, error } = await client.auth.signUp({
    email,
    password
  })
  return { data, error }
}

export async function signIn(email, password) {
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
  const client = getSupabase()
  if (!client) return { error: 'Supabase not initialized' }

  const { error } = await client.auth.signOut()
  
  if (!error) {
    localStorage.removeItem('pomodoro.auth.session')
  }

  return { error }
}

export async function getCurrentSession() {
  const client = getSupabase()
  if (!client) return { data: null, error: 'Supabase not initialized' }

  const { data, error } = await client.auth.getSession()
  return { data, error }
}

export async function getCurrentUser() {
  const client = getSupabase()
  if (!client) return { data: null, error: 'Supabase not initialized' }

  const { data, error } = await client.auth.getUser()
  return { data, error }
}

export function onAuthStateChange(callback) {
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
