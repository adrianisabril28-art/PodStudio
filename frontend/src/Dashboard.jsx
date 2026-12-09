import { useState } from 'react'
import './Dashboard.css'

const datosIniciales = {
estudios: [
{
id: 1,
nombre: 'Estudio Central',
ubicacion: 'Bogotá',
capacidad: 5,
estado: 'Disponible',
},
{
id: 2,
nombre: 'Estudio Pro',
ubicacion: 'Bogotá',
capacidad: 8,
estado: 'Ocupado',
},
],
sesiones: [
{
id: 1,
cliente: 'Laura Gómez',
estudio: 'Estudio Central',
fecha: '2026-12-10',
hora: '16:00',
estado: 'Confirmada',
},
{
id: 2,
cliente: 'Carlos Rodríguez',
estudio: 'Estudio Pro',
fecha: '2026-12-12',
hora: '14:00',
estado: 'Pendiente',
},
],
usuarios: [
{
id: 1,
nombre: 'Zaida',
correo: 'zaida@podstudio.com',
rol: 'Administrador',
},
{
id: 2,
nombre: 'Laura Gómez',
correo: 'laura@podstudio.com',
rol: 'Usuario',
},
],
}

const configuracion = {
estudios: {
titulo: 'Gestión de Estudios',
descripcion: 'Administra los espacios disponibles para grabar tus podcasts.',
boton: 'Agregar estudio',
campos: [
{ name: 'nombre', label: 'Nombre del estudio', type: 'text' },
{ name: 'ubicacion', label: 'Ubicación', type: 'text' },
{ name: 'capacidad', label: 'Capacidad de personas', type: 'number' },
{ name: 'estado', label: 'Estado', type: 'text' },
],
columnas: [
{ key: 'nombre', label: 'Nombre' },
{ key: 'ubicacion', label: 'Ubicación' },
{ key: 'capacidad', label: 'Capacidad' },
{ key: 'estado', label: 'Estado' },
],
},
sesiones: {
titulo: 'Gestión de Sesiones',
descripcion: 'Organiza las reservas y administra las sesiones de grabación.',
boton: 'Agregar sesión',
campos: [
{ name: 'cliente', label: 'Nombre del cliente', type: 'text' },
{ name: 'estudio', label: 'Estudio', type: 'text' },
{ name: 'fecha', label: 'Fecha', type: 'date' },
{ name: 'hora', label: 'Hora', type: 'time' },
{ name: 'estado', label: 'Estado', type: 'text' },
],
columnas: [
{ key: 'cliente', label: 'Cliente' },
{ key: 'estudio', label: 'Estudio' },
{ key: 'fecha', label: 'Fecha' },
{ key: 'hora', label: 'Hora' },
{ key: 'estado', label: 'Estado' },
],
},
usuarios: {
titulo: 'Gestión de Usuarios',
descripcion: 'Consulta y administra las cuentas de los usuarios de PodStudio.',
boton: 'Agregar usuario',
campos: [
{ name: 'nombre', label: 'Nombre completo', type: 'text' },
{ name: 'correo', label: 'Correo electrónico', type: 'email' },
{ name: 'rol', label: 'Rol', type: 'text' },
],
columnas: [
{ key: 'nombre', label: 'Nombre' },
{ key: 'correo', label: 'Correo electrónico' },
{ key: 'rol', label: 'Rol' },
],
},
}

function GestionSeccion({ tipo, datos, setDatos }) {
const config = configuracion[tipo]
const [formulario, setFormulario] = useState({})
const [editando, setEditando] = useState(null)

function actualizarCampo(event) {
const { name, value } = event.target
setFormulario((actual) => ({
...actual,
[name]: value,
}))
}

function guardar(event) {
event.preventDefault()

const camposVacios = config.campos.some(
(campo) => !String(formulario[campo.name] ?? '').trim()
)

if (camposVacios) {
alert('Por favor, completa todos los campos.')
return
}

const nuevoRegistro = {
...formulario,
...(tipo === 'estudios'
? { capacidad: Number(formulario.capacidad) }
: {}),
}

if (editando !== null) {
setDatos((actuales) =>
actuales.map((item) =>
item.id === editando ? { ...item, ...nuevoRegistro } : item
)
)
alert('Registro actualizado correctamente.')
} else {
setDatos((actuales) => [
...actuales,
{ id: Date.now(), ...nuevoRegistro },
])
alert('Registro agregado correctamente.')
}

setFormulario({})
setEditando(null)
}

function editarRegistro(registro) {
const valores = {}

config.campos.forEach((campo) => {
valores[campo.name] = registro[campo.name] ?? ''
})

setFormulario(valores)
setEditando(registro.id)
}

function eliminarRegistro(id) {
const confirmar = window.confirm('¿Seguro que deseas eliminar este registro?')

if (!confirmar) return

setDatos((actuales) => actuales.filter((item) => item.id !== id))
}

function cancelarEdicion() {
setFormulario({})
setEditando(null)
}

return (
<section className="dashboard-section" id={tipo}>
<div className="section-heading">
<div>
<span className="section-kicker">PODSTUDIO / ADMINISTRACIÓN</span>
<h2>{config.titulo}</h2>
<p>{config.descripcion}</p>
</div>
<span className="section-icon">
{tipo === 'estudios' ? '🎙️' : tipo === 'sesiones' ? '📅' : '👥'}
</span>
</div>

<form className="management-form" onSubmit={guardar}>
<h3>{editando !== null ? 'Editar registro' : config.boton}</h3>

<div className="form-grid">
{config.campos.map((campo) => (
<label className="form-field" key={campo.name}>
<span>{campo.label}</span>
<input
type={campo.type}
name={campo.name}
value={formulario[campo.name] ?? ''}
onChange={actualizarCampo}
min={campo.type === 'number' ? '1' : undefined}
required
/>
</label>
))}
</div>

<div className="form-actions">
<button className="primary-button" type="submit">
{editando !== null ? 'Guardar cambios' : config.boton}
</button>

{editando !== null && (
<button
className="secondary-button"
type="button"
onClick={cancelarEdicion}
>
Cancelar
</button>
)}
</div>
</form>

<div className="table-card">
<div className="table-heading">
<div>
<h3>Registros</h3>
<p>{datos.length} registro(s) en total</p>
</div>
</div>

<div className="table-scroll">
<table>
<thead>
<tr>
{config.columnas.map((columna) => (
<th key={columna.key}>{columna.label}</th>
))}
<th>Acciones</th>
</tr>
</thead>

<tbody>
{datos.length === 0 ? (
<tr>
<td colSpan={config.columnas.length + 1} className="empty-table">
Todavía no hay registros. Puedes agregar uno con el formulario.
</td>
</tr>
) : (
datos.map((registro) => (
<tr key={registro.id}>
{config.columnas.map((columna) => (
<td key={columna.key}>
{registro[columna.key]}
</td>
))}
<td>
<div className="table-actions">
<button
type="button"
className="edit-button"
onClick={() => editarRegistro(registro)}
>
Editar
</button>
<button
type="button"
className="delete-button"
onClick={() => eliminarRegistro(registro.id)}
>
Eliminar
</button>
</div>
</td>
</tr>
))
)}
</tbody>
</table>
</div>
</div>
</section>
)
}

function Dashboard({ onLogout }) {
const [estudios, setEstudios] = useState(datosIniciales.estudios)
const [sesiones, setSesiones] = useState(datosIniciales.sesiones)
const [usuarios, setUsuarios] = useState(datosIniciales.usuarios)

return (
<div className="dashboard">
<aside className="sidebar">
<a className="sidebar-brand" href="#inicio">
<span className="sidebar-logo">🎙️</span>
<span>
<strong>PodStudio</strong>
<small>Panel de administración</small>
</span>
</a>

<span className="sidebar-label">MENÚ PRINCIPAL</span>

<nav className="sidebar-nav">
<a href="#inicio" className="sidebar-link">
<span>⌂</span> Inicio
</a>
<a href="#estudios" className="sidebar-link">
<span>🎙️</span> Estudios
</a>
<a href="#sesiones" className="sidebar-link">
<span>📅</span> Sesiones
</a>
<a href="#usuarios" className="sidebar-link">
<span>👥</span> Usuarios
</a>
</nav>

<div className="sidebar-bottom">
<div className="sidebar-user">
<div className="user-avatar">Z</div>
<div>
<strong>Zaida</strong>
<small>Administrador</small>
</div>
</div>

<button className="logout-button" onClick={onLogout}>
<span>↪</span> Cerrar sesión
</button>
</div>
</aside>

<main className="dashboard-main">
<header className="topbar">
<div>
<span className="topbar-eyebrow">ESPACIO DE TRABAJO</span>
<h1>Panel principal</h1>
</div>
<div className="topbar-profile">
<span className="online-dot"></span>
<span>Hola, Zaida</span>
<div className="user-avatar">Z</div>
</div>
</header>

<div className="dashboard-content">
<section className="welcome-section" id="inicio">
<div className="welcome-copy">
<span className="welcome-tag">✦ TU ESPACIO CREATIVO</span>
<h2>Bienvenido a <span>PodStudio</span></h2>
<p>
Organiza tus estudios, administra tus sesiones y gestiona
los usuarios desde un solo lugar.
</p>
<a className="welcome-button" href="#estudios">
Explorar módulos <span>→</span>
</a>
</div>
<div className="welcome-decoration">🎧</div>
</section>

<section className="stats-grid" aria-label="Resumen">
<article className="stat-card">
<div className="stat-icon purple">🎙️</div>
<div>
<span>Estudios registrados</span>
<strong>{estudios.length}</strong>
</div>
</article>

<article className="stat-card">
<div className="stat-icon pink">📅</div>
<div>
<span>Sesiones registradas</span>
<strong>{sesiones.length}</strong>
</div>
</article>

<article className="stat-card">
<div className="stat-icon blue">👥</div>
<div>
<span>Usuarios registrados</span>
<strong>{usuarios.length}</strong>
</div>
</article>
</section>

<div className="content-intro">
<span className="section-kicker">GESTIONA TU PLATAFORMA</span>
<h2>Todos tus módulos</h2>
<p>
Puedes recorrer cada módulo bajando por esta misma página.
Usa el menú lateral para ir directamente a una sección.
</p>
</div>

<GestionSeccion
tipo="estudios"
datos={estudios}
setDatos={setEstudios}
/>

<GestionSeccion
tipo="sesiones"
datos={sesiones}
setDatos={setSesiones}
/>

<GestionSeccion
tipo="usuarios"
datos={usuarios}
setDatos={setUsuarios}
/>

<footer className="dashboard-footer">
<span>🎙️ PodStudio</span>
<span>Tu espacio para crear · 2026</span>
</footer>
</div>
</main>
</div>
)
}

export default Dashboard