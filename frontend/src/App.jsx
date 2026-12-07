import './App.css'

function App() {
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
          <p className="brand-subtitle">Tu espacio para crear</p>

          <h2 className="brand-headline">
            Da voz a tus ideas
          </h2>
          <p className="brand-copy">
            Graba, organiza y comparte tus podcasts desde un solo lugar.
          </p>

          <div className="brand-footer">
            <span className="brand-headphones">🎧</span>
            <span>Tu próxima gran historia empieza aquí</span>
          </div>
        </div>
      </section>

      <main className="login-content">
        <div className="login-card">
          <div className="login-icon">🎙️</div>
          <span className="login-kicker">Bienvenido de nuevo</span>
          <h1>Iniciar Sesión</h1>
          <p className="login-description">Accede a tu cuenta</p>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              alert('La autenticación se conectará próximamente.')
            }}
          >
            <label className="input-group">
              <span aria-hidden="true">✉</span>
              <input
                type="email"
                placeholder="Correo electrónico"
                required
              />
            </label>

            <label className="input-group">
              <span aria-hidden="true">🔒</span>
              <input
                type="password"
                placeholder="Contraseña"
                required
              />
            </label>

            <div className="remember-row">
              <label className="remember">
                <input type="checkbox" />
                Recordar mi sesión
              </label>
              <button type="button" className="text-button">
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            <button type="submit" className="login-button">
              Entrar
            </button>
          </form>

          <p className="register-text">
            ¿No tienes cuenta? Contacta al administrador
          </p>
        </div>
      </main>
    </div>
  )
}

export default App