import { useEffect, useState } from 'react'
import { supabase } from './services/supabaseClient'
import './App.css'
import Dashboard from './Dashboard'

function App() {
  const [modo, setModo] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [usuario, setUsuario] = useState(null)
  const [sesion, setSesion] = useState(null)

  // Comprobar y mantener la sesión de Supabase
  useEffect(() => {
    let mounted = true

    const comprobarSesion = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        console.error('Error al comprobar la sesión:', error)
        return
      }

      setSesion(data.session ?? null)
      setUsuario(data.session?.user ?? null)
    }

    comprobarSesion()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return

      setSesion(session ?? null)
      setUsuario(session?.user ?? null)

      if (event === 'PASSWORD_RECOVERY') {
        setModo('reset')
        setMensaje('')
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // REGISTRO
  const registrarUsuario = async (event) => {
    event.preventDefault()
    setMensaje('')

    if (password !== confirmPassword) {
      setMensaje('Las contraseñas no coinciden.')
      return
    }

    if (password.length < 6) {
      setMensaje('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password
      })

      if (error) {
        setMensaje(error.message)
      } else if (data.session) {
        setMensaje('¡Registro exitoso! Bienvenido a PodStudio.')
      } else {
        setMensaje(
          'Registro exitoso. Revisa tu correo para confirmar tu cuenta.'
        )
        setModo('login')
        setPassword('')
        setConfirmPassword('')
      }
    } catch (error) {
      console.error('Error en el registro:', error)
      setMensaje('No se pudo completar el registro.')
    } finally {
      setLoading(false)
    }
  }

  // INICIO DE SESIÓN
  const iniciarSesion = async (event) => {
    event.preventDefault()
    setMensaje('')
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        console.error('Error de inicio de sesión:', error)
        setMensaje(error.message)
        return
      }

      const token = data.session.access_token

      const respuesta = await fetch('http://localhost:3000/api/private', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const resultado = await respuesta.json()

      console.log('Respuesta del backend:', resultado)

      if (!respuesta.ok || !resultado.success) {
        setMensaje(
          resultado.message || 'No se pudo validar el acceso al servidor.'
        )
        await supabase.auth.signOut()
        return
      }

      setMensaje(`¡Bienvenido! Tu rol es: ${resultado.role}`)
    } catch (error) {
      console.error('Error al iniciar sesión:', error)
      setMensaje('No se pudo conectar con el servicio de autenticación.')
    } finally {
      setLoading(false)
    }
  }

  // CERRAR SESIÓN
  const cerrarSesion = async () => {
    setLoading(true)
    setMensaje('')

    try {
      const { error } = await supabase.auth.signOut()

      if (error) {
        setMensaje('No se pudo cerrar la sesión.')
      } else {
        setSesion(null)
        setUsuario(null)
        setMensaje('Sesión cerrada correctamente.')
        setPassword('')
        setModo('login')
      }
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
      setMensaje('Ocurrió un error al cerrar sesión.')
    } finally {
      setLoading(false)
    }
  }

  // RECUPERAR CONTRASEÑA
  const enviarRecuperacion = async (event) => {
    event.preventDefault()
    setMensaje('')
    setLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: window.location.origin
        }
      )

      if (error) {
        setMensaje(error.message)
      } else {
        setMensaje(
          'Te enviamos un enlace de recuperación a tu correo.'
        )
      }
    } catch (error) {
      console.error('Error de recuperación:', error)
      setMensaje('No se pudo enviar el correo. Intenta nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  // CAMBIAR CONTRASEÑA
  const cambiarPassword = async (event) => {
    event.preventDefault()
    setMensaje('')

    if (newPassword.length < 6) {
      setMensaje('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) {
        setMensaje(error.message)
        return
      }

      setMensaje('¡Contraseña actualizada correctamente!')
      setNewPassword('')

      await supabase.auth.signOut()

      setSesion(null)
      setUsuario(null)
      setModo('login')
      setPassword('')
    } catch (error) {
      console.error('Error al cambiar contraseña:', error)
      setMensaje('No se pudo actualizar la contraseña.')
    } finally {
      setLoading(false)
    }
  }

  // RECUPERACIÓN DE CONTRASEÑA
  if (modo === 'reset') {
    return (
      <div className="login-page">
        <section className="login-brand">
          <div className="brand-inner">
            <h1 className="brand-title">PodStudio</h1>
            <p className="brand-subtitle">
              Tu espacio para crear
            </p>
          </div>
        </section>

        <main className="login-content">
          <div className="login-card">
            <div className="login-icon">🔑</div>

            <h1>Nueva contraseña</h1>

            <p className="login-description">
              Establece una nueva contraseña para tu cuenta.
            </p>

            <form onSubmit={cambiarPassword}>
              <label className="input-group">
                <span>🔒</span>

                <input
                  type="password"
                  placeholder="Nueva contraseña"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </label>

              {mensaje && (
                <p role="status" aria-live="polite">
                  {mensaje}
                </p>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading
                  ? 'Actualizando...'
                  : 'Cambiar contraseña'}
              </button>
            </form>
          </div>
        </main>
      </div>
    )
  }

  // RECUPERAR CONTRASEÑA
  if (modo === 'forgot') {
    return (
      <div className="login-page">
        <section className="login-brand">
          <div className="brand-inner">
            <h1 className="brand-title">PodStudio</h1>
            <p className="brand-subtitle">
              Tu espacio para crear
            </p>
          </div>
        </section>

        <main className="login-content">
          <div className="login-card">
            <div className="login-icon">🔐</div>

            <h1>Recuperar contraseña</h1>

            <p className="login-description">
              Ingresa tu correo y te enviaremos un enlace
              para recuperar tu cuenta.
            </p>

            <form onSubmit={enviarRecuperacion}>
              <label className="input-group">
                <span>✉</span>

                <input
                  type="email"
                  placeholder="Correo electrónico"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              {mensaje && (
                <p role="status" aria-live="polite">
                  {mensaje}
                </p>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? 'Enviando...' : 'Enviar enlace'}
              </button>
            </form>

            <button
              type="button"
              className="text-button"
              onClick={() => {
                setModo('login')
                setMensaje('')
              }}
            >
              Volver al inicio de sesión
            </button>
          </div>
        </main>
      </div>
    )
  }

  // MOSTRAR DASHBOARD CON SESIÓN REAL
  if (usuario && sesion) {
    return (
      <Dashboard
        session={sesion}
        onLogout={cerrarSesion}
      />
    )
  }

  // LOGIN Y REGISTRO
  return (
    <div className="login-page">
      <section className="login-brand">
        <div className="brand-inner">
          <img
            className="brand-logo"
            src="/image/podstudio-brand.png.jpeg"
            alt="PodStudio"
          />

          <div className="brand-top-icon">🎙️</div>

          <h1 className="brand-title">PodStudio</h1>

          <p className="brand-subtitle">
            Tu espacio para crear
          </p>

          <h2 className="brand-headline">
            Da voz a tus ideas
          </h2>

          <p className="brand-copy">
            Graba, organiza y comparte tus podcasts
            desde un solo lugar.
          </p>

          <div className="brand-footer">
            <span className="brand-headphones">🎧</span>
            <span>
              Tu próxima gran historia empieza aquí
            </span>
          </div>
        </div>
      </section>

      <main className="login-content">
        <div className="login-card">
          <div className="login-icon">🎙️</div>

          <span className="login-kicker">
            {modo === 'login'
              ? 'Bienvenido de nuevo'
              : 'Únete a nosotros'}
          </span>

          <h1>
            {modo === 'login'
              ? 'Iniciar Sesión'
              : 'Crear Cuenta'}
          </h1>

          <p className="login-description">
            {modo === 'login'
              ? 'Accede a tu cuenta'
              : 'Regístrate para comenzar a gestionar tus podcasts'}
          </p>

          <form
            onSubmit={
              modo === 'login'
                ? iniciarSesion
                : registrarUsuario
            }
          >
            <label className="input-group">
              <span>✉</span>

              <input
                type="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="input-group">
              <span>🔒</span>

              <input
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </label>

            {modo === 'register' && (
              <label className="input-group">
                <span>🔒</span>

                <input
                  type="password"
                  placeholder="Confirmar contraseña"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  minLength={6}
                  required
                />
              </label>
            )}

            {mensaje && (
              <p role="status" aria-live="polite">
                {mensaje}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading
                ? 'Procesando...'
                : modo === 'login'
                  ? 'Entrar'
                  : 'Registrarme'}
            </button>
          </form>

          {modo === 'login' && (
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setModo('forgot')
                setMensaje('')
              }}
            >
              ¿Olvidaste tu contraseña?
            </button>
          )}

          <p className="register-text">
            {modo === 'login'
              ? '¿No tienes cuenta?'
              : '¿Ya tienes una cuenta?'}
            {' '}

            <button
              type="button"
              className="text-button"
              onClick={() => {
                setModo(
                  modo === 'login' ? 'register' : 'login'
                )
                setMensaje('')
                setPassword('')
                setConfirmPassword('')
              }}
            >
              {modo === 'login'
                ? 'Regístrate'
                : 'Inicia sesión'}
            </button>
          </p>
        </div>
      </main>
    </div>
  )
}

export default App
