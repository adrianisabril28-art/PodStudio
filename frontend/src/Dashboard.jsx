
import './Dashboard.css'

function Dashboard({ onLogout }) {
return (
<div className="dashboard">

<aside className="sidebar">
<div className="sidebar-logo">
<span>🎙️</span>
<h2>PodStudio</h2>
</div>

<nav className="sidebar-nav">
<a className="active" href="#inicio">🏠 Inicio</a>
<a href="#estudios">🎛️ Estudios</a>
<a href="#sesiones">🎧 Sesiones</a>
<a href="#usuarios">👥 Usuarios</a>
</nav>

<button className="logout-button" onClick={onLogout}>
↪ Cerrar Sesión
</button>
</aside>

<main className="dashboard-main" id="inicio">

<header className="topbar">
<div className="search-box">
🔎
<input type="text" placeholder="Buscar..." />
</div>

<div className="topbar-user">
<span>🔔</span>
<span className="avatar">Z</span>
<strong>Hola, Zaida</strong>
</div>
</header>

<section className="hero-banner">

<img
className="hero-photo"
src="/image/podstudio-banner.png.png"
alt="Estudio profesional de grabación"
/>

<div className="hero-overlay"></div>

<div className="hero-text">
<span className="hero-label">
✦ TU ESPACIO CREATIVO
</span>

<h1>¡Bienvenida, Zaida!</h1>

<p>
Gestiona tus estudios y sesiones de forma fácil y segura.
</p>

<button
onClick={() =>
document.getElementById('estudios')?.scrollIntoView({
behavior: 'smooth'
})
}
>
Explorar Estudios →
</button>
</div>

<div className="hero-onair">🔴 ON AIR</div>
</section>

<section className="stats-grid" id="estudios">

<article className="stat-card">
<span className="stat-icon purple">▦</span>
<div>
<p>Estudios Totales</p>
<h2>3</h2>
</div>
</article>

<article className="stat-card">
<span className="stat-icon blue">▣</span>
<div>
<p>Sesiones Activas</p>
<h2>2</h2>
</div>
</article>

<article className="stat-card">
<span className="stat-icon green">✓</span>
<div>
<p>Sesiones totales</p>
<h2>24</h2>
</div>
</article>

</section>

<div className="dashboard-bottom">

<section className="sessions-section" id="sesiones">

<div className="section-heading">
<h2>Próximas Sesiones</h2>
<a href="#sesiones">Ver todas →</a>
</div>

<article className="session-card">
<span className="session-icon">♫</span>

<div className="session-info">
<strong>Laura Gómez</strong>
<p>Estudio Central</p>
</div>

<div className="session-date">
<strong>05/12/2026</strong>
<p>04:00 PM</p>
</div>

<span className="status confirmed">
Confirmada
</span>
</article>

<article className="session-card">
<span className="session-icon red">♫</span>

<div className="session-info">
<strong>Carlos Rodríguez</strong>
<p>Estudio Pro</p>
</div>

<div className="session-date">
<strong>06/12/2026</strong>
<p>02:00 PM</p>
</div>

<span className="status pending">
Pendiente
</span>
</article>

</section>

<aside className="podstudio-card">
<span className="podstudio-icon">🎧</span>
<h2>PodStudio</h2>
<p>
Tu espacio de creación musical y podcasts.
</p>
<span className="podstudio-decoration">♫</span>
</aside>

</div>

</main>
</div>
)
}

export default Dashboard
