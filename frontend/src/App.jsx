
import './App.css'

function App() {
return (
<div className="login-page">

<section className="login-brand">
<img
src="/image/podstudio-brand.png.jpeg"
alt="PodStudio"
/>
</section>

<main className="login-content">
<div className="login-card">

<div className="login-icon">🎙️</div>

<h2>Iniciar Sesión</h2>

<p className="login-description">
Accede a tu cuenta
</p>

<form
onSubmit={(event) => {
event.preventDefault()
alert('La autenticación se conectará próximamente.')
}}
>
<input
type="email"
placeholder="✉Correo electrónico"
required
/>

<input
type="password"
placeholder="🔒Contraseña"
required
/>

<label className="remember">
<input type="checkbox" />
Recordar mi sesión
</label>

<button type="submit" className="login-button">
Entrar
</button>
</form>

<button type="button" className="text-button">
¿Olvidaste tu contraseña?
</button>

<p className="register-text">
¿No tienes cuenta? Contacta al administrador
</p>

</div>
</main>

</div>
)
}

export default App
