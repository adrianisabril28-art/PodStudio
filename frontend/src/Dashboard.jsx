
import { useState } from 'react'
import './Dashboard.css'

const initialData = {
  estudios: [
{ id: 1, nombre: 'Estudio Central', ubicacion: 'Bogotá', capacidad: 5, estado: 'Disponible' },
{ id: 2, nombre: 'Estudio Pro', ubicacion: 'Bogotá', capacidad: 8, estado: 'Ocupado' }
  ],
  sesiones: [
{ id: 1, cliente: 'Laura Gómez', estudio: 'Estudio Central', fecha: '2026-12-10', hora: '16:00', estado: 'Confirmada' },
{ id: 2, cliente: 'Carlos Rodríguez', estudio: 'Estudio Pro', fecha: '2026-12-12', hora: '14:00', estado: 'Pendiente' }
  ],
  usuarios: [
{ id: 1, nombre: 'Zaida', correo: 'zaida@podstudio.com', rol: 'Administrador' },
{ id: 2, nombre: 'Laura Gómez', correo: 'laura@podstudio.com', rol: 'Usuario' }
  ]
}

const moduleConfig = {
  estudios: {
title: 'Gestión de Estudios',
description: 'Administra los espacios disponibles para tus grabaciones.',
fields: [
 { key: 'nombre', label: 'Nombre del estudio', placeholder: 'Ej. Estudio Central' },
 { key: 'ubicacion', label: 'Ubicación', placeholder: 'Ej. Bogotá' },
 { key: 'capacidad', label: 'Capacidad de personas', placeholder: 'Ej. 5', type: 'number' },
 { key: 'estado', label: 'Estado', placeholder: 'Disponible u Ocupado' }
],
columns: [
 { key: 'nombre', label: 'Estudio' },
 { key: 'ubicacion', label: 'Ubicación' },
 { key: 'capacidad', label: 'Capacidad' },
 { key: 'estado', label: 'Estado' }
]
  },
  sesiones: {
title: 'Gestión de Sesiones',
description: 'Programa y administra las sesiones de grabación.',
fields: [
 { key: 'cliente', label: 'Nombre del cliente', placeholder: 'Nombre del cliente' },
 { key: 'estudio', label: 'Estudio', placeholder: 'Nombre del estudio' },
 { key: 'fecha', label: 'Fecha', type: 'date' },
 { key: 'hora', label: 'Hora', type: 'time' },
 { key: 'estado', label: 'Estado', placeholder: 'Confirmada o Pendiente' }
],
columns: [
 { key: 'cliente', label: 'Cliente' },
 { key: 'estudio', label: 'Estudio' },
 { key: 'fecha', label: 'Fecha' },
 { key: 'hora', label: 'Hora' },
 { key: 'estado', label: 'Estado' }
]
  },
  usuarios: {
title: 'Gestión de Usuarios',
description: 'Administra las personas que utilizan PodStudio.',
fields: [
 { key: 'nombre', label: 'Nombre completo', placeholder: 'Nombre del usuario' },
 { key: 'correo', label: 'Correo electrónico', placeholder: 'correo@ejemplo.com', type: 'email' },
 { key: 'rol', label: 'Rol', placeholder: 'Administrador o Usuario' }
],
columns: [
 { key: 'nombre', label: 'Nombre' },
 { key: 'correo', label: 'Correo electrónico' },
 { key: 'rol', label: 'Rol' }
]
  }
}

function Dashboard({ onLogout }) {
  const [pagina, setPagina] = useState('inicio')
  const [datos, setDatos] = useState(initialData)
  const [formulario, setFormulario] = useState({})
  const [editando, setEditando] = useState(null)

  const config = moduleConfig[pagina]

  function abrirModulo(modulo) {
setPagina(modulo)
setFormulario({})
setEditando(null)
  }

  function cambiarCampo(campo, valor) {
setFormulario(actual => ({
 ...actual,
 [campo]: valor
}))
  }

  function guardarRegistro(event) {
event.preventDefault()

const listaActual = datos[pagina]

if (editando !== null) {
 setDatos(actual => ({
...actual,
[pagina]: actual[pagina].map(item =>
  item.id === editando
? { ...item, ...formulario }
: item
)
 }))
} else {
 const nuevo = {
...formulario,
id: Date.now()
 }

 setDatos(actual => ({
...actual,
[pagina]: [...listaActual, nuevo]
 }))
}

setFormulario({})
setEditando(null)
  }

  function editarRegistro(item) {
setFormulario({ ...item })
setEditando(item.id)
window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function eliminarRegistro(id) {
if (window.confirm('¿Seguro que deseas eliminar este registro?')) {
 setDatos(actual => ({
...actual,
[pagina]: actual[pagina].filter(item => item.id !== id)
 }))

 if (editando === id) {
setFormulario({})
setEditando(null)
 }
}
  }

  function cancelarEdicion() {
setFormulario({})
setEditando(null)
  }

  return (
<div className="dashboard">

 <aside className="sidebar">
<div className="sidebar-logo">
  <span>🎙️</span>
  <h2>PodStudio</h2>
  <p>Tu espacio creativo</p>
</div>

<nav className="sidebar-nav">
  <button
className={pagina === 'inicio' ? 'active' : ''}
onClick={() => abrirModulo('inicio')}
  >
🏠 <span>Inicio</span>
  </button>

  <button
className={pagina === 'estudios' ? 'active' : ''}
onClick={() => abrirModulo('estudios')}
  >
🎛️ <span>Estudios</span>
  </button>

  <button
className={pagina === 'sesiones' ? 'active' : ''}
onClick={() => abrirModulo('sesiones')}
  >
🎧 <span>Sesiones</span>
  </button>

  <button
className={pagina === 'usuarios' ? 'active' : ''}
onClick={() => abrirModulo('usuarios')}
  >
👥 <span>Usuarios</span>
  </button>
</nav>

<button className="logout-button" onClick={onLogout}>
  ↪ <span>Cerrar Sesión</span>
</button>
 </aside>

 <main className="dashboard-main">

<header className="topbar">
  <div className="search-box">
🔎
<input type="search" placeholder="Buscar..." />
  </div>

  <div className="topbar-user">
<span>🔔</span>
<span className="avatar">Z</span>
<strong>Hola, Zaida</strong>
  </div>
</header>

{pagina === 'inicio' && (
  <>
<section className="hero-banner">
  <img
className="hero-photo"
src="/image/podstudio-banner.png"
alt="Estudio de grabación"
  />

  <div className="hero-overlay"></div>

  <div className="hero-text">
<span className="hero-label">✦ TU ESPACIO CREATIVO</span>
<h1>¡Bienvenida, Zaida!</h1>
<p>
 Gestiona tus estudios y sesiones de forma fácil y segura.
</p>
<button onClick={() => abrirModulo('estudios')}>
 Explorar Estudios →
</button>
  </div>

  <div className="hero-onair">🔴 ON AIR</div>
</section>

<section className="stats-grid">
  <article className="stat-card">
<span className="stat-icon purple">▦</span>
<div>
 <p>Total Estudios</p>
 <h2>{datos.estudios.length}</h2>
</div>
  </article>

  <article className="stat-card">
<span className="stat-icon blue">▣</span>
<div>
 <p>Sesiones registradas</p>
 <h2>{datos.sesiones.length}</h2>
</div>
  </article>

  <article className="stat-card">
<span className="stat-icon green">✓</span>
<div>
 <p>Total Usuarios</p>
 <h2>{datos.usuarios.length}</h2>
</div>
  </article>
</section>

<div className="dashboard-bottom">
  <section className="sessions-section">
<div className="section-heading">
 <h2>Próximas Sesiones</h2>
 <button onClick={() => abrirModulo('sesiones')}>
Ver todas →
 </button>
</div>

{datos.sesiones.slice(0, 4).map(sesion => (
 <article className="session-card" key={sesion.id}>
<span className="session-icon">♫</span>
<div className="session-info">
  <strong>{sesion.cliente}</strong>
  <p>{sesion.estudio}</p>
</div>
<div className="session-date">
  <strong>{sesion.fecha}</strong>
  <p>{sesion.hora}</p>
</div>
<span className="status">{sesion.estado}</span>
 </article>
))}

{datos.sesiones.length === 0 && (
 <p className="empty-message">No hay sesiones registradas.</p>
)}
  </section>

  <aside className="podstudio-card">
<span className="podstudio-icon">🎧</span>
<h2>PodStudio</h2>
<p>Tu espacio de creación musical y podcasts.</p>
<span className="podstudio-decoration">♫</span>
  </aside>
</div>
  </>
)}

{config && (
  <section className="module-content">
<div className="module-heading">
  <div>
<span className="hero-label">PODSTUDIO / ADMINISTRACIÓN</span>
<h1>{config.title}</h1>
<p>{config.description}</p>
  </div>
  <span className="module-count">
{datos[pagina].length} registros
  </span>
</div>

<section className="module-form-card">
  <h2>
{editando !== null ? 'Editar registro' : 'Registrar nuevo'}
  </h2>

  <form className="module-form" onSubmit={guardarRegistro}>
{config.fields.map(campo => (
 <label key={campo.key}>
{campo.label}
<input
  type={campo.type || 'text'}
  placeholder={campo.placeholder || ''}
  value={formulario[campo.key] ?? ''}
  onChange={event =>
cambiarCampo(campo.key, event.target.value)
  }
  min={campo.type === 'number' ? '1' : undefined}
  required
/>
 </label>
))}

<div className="form-actions">
 <button type="submit" className="primary-button">
{editando !== null ? 'Guardar cambios' : 'Registrar'}
 </button>

 {editando !== null && (
<button
  type="button"
  className="secondary-button"
  onClick={cancelarEdicion}
>
  Cancelar
</button>
 )}
</div>
  </form>
</section>

<section className="module-table-card">
  <h2>Registros</h2>

  <div className="table-wrapper">
<table className="module-table">
 <thead>
<tr>
  {config.columns.map(columna => (
<th key={columna.key}>{columna.label}</th>
  ))}
  <th>Acciones</th>
</tr>
 </thead>

 <tbody>
{datos[pagina].map(item => (
  <tr key={item.id}>
{config.columns.map(columna => (
  <td key={columna.key}>
{item[columna.key]}
  </td>
))}

<td>
  <div className="table-actions">
<button
 className="edit-button"
 onClick={() => editarRegistro(item)}
>
 Editar
</button>

<button
 className="delete-button"
 onClick={() => eliminarRegistro(item.id)}
>
 Eliminar
</button>
  </div>
</td>
  </tr>
))}

{datos[pagina].length === 0 && (
  <tr>
<td
  colSpan={config.columns.length + 1}
  className="empty-message"
>
  No hay registros todavía.
</td>
  </tr>
)}
 </tbody>
</table>
  </div>
</section>
  </section>
)}

 </main>
</div>
  )
}

export default Dashboard
