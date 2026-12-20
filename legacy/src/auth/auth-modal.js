// Auth Modal Component
// Modal overlay para login y registro sin Bootstrap Modal

import { signUp, signIn, getSupabase, getCurrentSession } from './supabase-client.js'

export class AuthModal {
  constructor() {
    this.modal = null
    this.wrapper = null
    this.isOpen = false
    this.isRegistering = false
  }

  /**
   * Crear y montar el modal en el DOM
   */
  create() {
    const html = `
      <div id="auth-modal-wrapper" class="auth-modal-wrapper" style="display: none;">
        <div id="auth-modal-overlay" class="auth-modal-overlay"></div>
        <div id="auth-modal-content" class="auth-modal-content">
          
          <div class="auth-modal-header">
            <h2>Kaizenith Focus</h2>
            <button id="auth-close-btn" class="auth-close-btn">&times;</button>
          </div>

          <div class="auth-modal-body">
            <div id="auth-form-container" class="auth-form-container">
              
              <!-- LOGIN FORM (default) -->
              <form id="auth-login-form" class="auth-form" style="">
                <h3 class="auth-form-title">Entrar</h3>

                <div class="auth-form-group mt-2">
                  <label for="auth-email-login">Email</label>
                  <input 
                    type="email" 
                    id="auth-email-login" 
                    class="auth-form-input" 
                    placeholder="tu@email.com"
                    required
                  />
                </div>

                <div class="auth-form-group mt-2">
                  <label for="auth-password-login">Contraseña</label>
                  <input 
                    type="password" 
                    id="auth-password-login" 
                    class="auth-form-input" 
                    placeholder="••••••••"
                    required
                  />
                </div>

                <button type="submit" class="auth-submit-btn mt-2">Entrar</button>
              </form>

              <!-- REGISTER FORM (hidden by default) -->
              <form id="auth-register-form" class="auth-form" style="display: none;">
                <h3 class="auth-form-title">Crear Cuenta</h3>

                <div class="auth-form-group mt-4">
                  <label for="auth-email-register">Email</label>
                  <input 
                    type="email" 
                    id="auth-email-register" 
                    class="auth-form-input" 
                    placeholder="tu@email.com"
                    required
                  />
                </div>

                <div class="auth-form-group mt-4">
                  <label for="auth-password-register">Contraseña</label>
                  <input 
                    type="password" 
                    id="auth-password-register" 
                    class="auth-form-input" 
                    placeholder="Mínimo 6 caracteres"
                    required
                  />
                </div>

                <div class="auth-form-group mt-4">
                  <label for="auth-password-confirm">Confirmar</label>
                  <input 
                    type="password" 
                    id="auth-password-confirm" 
                    class="auth-form-input" 
                    placeholder="Confirma tu contraseña"
                    required
                  />
                </div>

                <button type="submit" class="auth-submit-btn mt-4">Registrarse</button>
              </form>

              <!-- Messages -->
              <div id="auth-message" class="auth-message" style="display: none;"></div>

              <!-- Toggle between login/register -->
              <div class="auth-form-toggle">
                <span id="auth-toggle-text">¿No tienes cuenta?</span>
                <a href="#" id="auth-toggle-link">Registrarse</a>
              </div>
            </div>
          </div>

          <div class="auth-modal-footer">
            <small>© 2026 Kaizenith Focus</small>
          </div>
        </div>
      </div>
    `

    // Insertar en DOM
    const wrapper = document.createElement('div')
    wrapper.innerHTML = html
    document.body.appendChild(wrapper.firstElementChild)

    this.wrapper = document.getElementById('auth-modal-wrapper')
    this.modal = document.getElementById('auth-modal-content')

    this.attachEventListeners()
  }

  /**
   * Adjuntar event listeners a botones y formularios
   */
  attachEventListeners() {
    // Cerrar modal
    document.getElementById('auth-close-btn').addEventListener('click', () => this.close())
    document.getElementById('auth-modal-overlay').addEventListener('click', () => this.close())

    // Alternar entre login/registro
    document.getElementById('auth-toggle-link').addEventListener('click', (e) => {
      e.preventDefault()
      this.isRegistering ? this.switchToLogin() : this.switchToRegister()
    })

    // Formularios
    document.getElementById('auth-login-form').addEventListener('submit', (e) => {
      e.preventDefault()
      this.handleLogin()
    })

    document.getElementById('auth-register-form').addEventListener('submit', (e) => {
      e.preventDefault()
      this.handleRegister()
    })
  }

  /**
   * Manejar login
   */
  async handleLogin() {
    const email = document.getElementById('auth-email-login').value.trim()
    const password = document.getElementById('auth-password-login').value.trim()

    if (!email || !password) {
      this.showMessage('Por favor completa todos los campos', 'error')
      return
    }

    this.setLoading(true, 'login')

    const { data, error } = await signIn(email, password)

    this.setLoading(false, 'login')

    if (error) {
      this.showMessage('Error: ' + error.message, 'error')
    } else if (data.session) {
      this.showMessage('¡Bienvenido! 🎉', 'success')
      setTimeout(() => {
        this.close()
        window.dispatchEvent(new CustomEvent('auth-success'))
      }, 800)
    }
  }

  /**
   * Manejar registro
   */
  async handleRegister() {
    const email = document.getElementById('auth-email-register').value.trim()
    const password = document.getElementById('auth-password-register').value.trim()
    const confirmPassword = document.getElementById('auth-password-confirm').value.trim()

    if (!email || !password || !confirmPassword) {
      this.showMessage('Por favor completa todos los campos', 'error')
      return
    }

    if (password !== confirmPassword) {
      this.showMessage('Las contraseñas no coinciden', 'error')
      return
    }

    if (password.length < 6) {
      this.showMessage('La contraseña debe tener al menos 6 caracteres', 'error')
      return
    }

    this.setLoading(true, 'register')

    const { data, error } = await signUp(email, password)

    this.setLoading(false, 'register')

    if (error) {
      this.showMessage('Error: ' + error.message, 'error')
    } else {
      this.showMessage('Cuenta creada. Verifica tu email.', 'success')
      setTimeout(() => this.switchToLogin(), 1500)
    }
  }

  /**
   * Mostrar/ocultar mensaje
   */
  showMessage(msg, type) {
    const msgEl = document.getElementById('auth-message')
    msgEl.textContent = msg
    msgEl.className = 'auth-message ' + type
    msgEl.style.display = 'block'
  }

  hideMessage() {
    const msgEl = document.getElementById('auth-message')
    msgEl.style.display = 'none'
  }

  /**
   * Cambiar a formulario de registro
   */
  switchToRegister() {
    document.getElementById('auth-login-form').style.display = 'none'
    document.getElementById('auth-register-form').style.display = 'block'
    document.getElementById('auth-toggle-text').textContent = '¿Ya tienes cuenta?'
    document.getElementById('auth-toggle-link').textContent = 'Entrar'
    this.hideMessage()
    this.isRegistering = true
  }

  /**
   * Cambiar a formulario de login
   */
  switchToLogin() {
    document.getElementById('auth-register-form').style.display = 'none'
    document.getElementById('auth-login-form').style.display = 'block'
    document.getElementById('auth-toggle-text').textContent = '¿No tienes cuenta?'
    document.getElementById('auth-toggle-link').textContent = 'Registrarse'
    this.hideMessage()
    this.isRegistering = false
  }

  /**
   * Cambiar estado de carga en botones
   */
  setLoading(loading, form = 'login') {
    const btn = document.querySelector(`#auth-${form}-form [type="submit"]`)
    if (loading) {
      btn.disabled = true
      btn.textContent = 'Cargando...'
    } else {
      btn.disabled = false
      btn.textContent = form === 'login' ? 'Entrar' : 'Registrarse'
    }
  }

  /**
   * Abrir modal
   */
  open() {
    if (this.wrapper) {
      this.wrapper.style.display = 'flex'
      this.isOpen = true
    }
  }

  /**
   * Cerrar modal
   */
  close() {
    if (this.wrapper) {
      this.wrapper.style.display = 'none'
      this.isOpen = false
    }
  }

  /**
   * Verificar si debe mostrar modal (si no hay sesión activa)
   */
  async checkAndShow() {
    // Solo mostrar si Supabase está inicializado
    if (!getSupabase()) {
      console.warn('Supabase no inicializado. No se mostrará modal de auth.')
      return
    }

    const { data } = await getCurrentSession()
    if (!data.session) {
      this.open()
    }
  }
}
