import { useEffect, useMemo, useState } from 'react'
import {
AlertCircle,
ArrowLeft,
ArrowRight,
Bell,
Building2,
Calendar,
CalendarCheck2,
CalendarClock,
ChevronLeft,
ChevronRight,
ChevronsRight,
Home,
LogOut,
Mic,
Music,
Pencil,
Plus,
Save,
Search,
Trash2,
UploadCloud,
} from 'lucide-react'
import './Dashboard.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
const DEFAULT_IMG = '/image/podstudio-banner.png.png'

const DEMO_ESTUDIOS = [
{
id: 1,
nombre: 'Estudio Central',
ubicacion: 'Bogotá, Colombia',
tarifa_hora: 50000,
estado: 'Activo',
imagen_url: DEFAULT_IMG,
},
{
id: 2,
nombre: 'Estudio Pro',
ubicacion: 'Medellín, Colombia',
tarifa_hora: 60000,
estado: 'Activo',
imagen_url: DEFAULT_IMG,
},
{
id: 3,
nombre: 'Estudio Creativo',
ubicacion: 'Cali, Colombia',
tarifa_hora: 45000,
estado: 'Inactivo',
imagen_url: DEFAULT_IMG,
},
]

const DEMO_SESIONES = [
{
id: 1,
estudio_id: 1,
estudio_nombre: 'Estudio Central',
artista: 'Laura Gómez',
fecha: '2026-12-05',
hora_inicio: '16:00:00',
hora_fin: '17:00:00',
estado: 'Confirmada',
},
{
id: 2,
estudio_id: 2,
estudio_nombre: 'Estudio Pro',
artista: 'Carlos Ruiz',
fecha: '2026-12-05',
hora_inicio: '18:00:00',
hora_fin: '19:00:00',
estado: 'Pendiente',
},
{
id: 3,
estudio_id: 3,
estudio_nombre: 'Estudio Creativo',
artista: 'Andrea Torres',
fecha: '2026-12-06',
hora_inicio: '15:00:00',
hora_fin: '16:00:00',
estado: 'Cancelada',
},
]

const ITEMS_PER_PAGE = 5

function formatMoney(value) {
const num = Number(value || 0)
return '$' + num.toLocaleString('es-CO')
}

function formatDate(dateStr) {
if (!dateStr) return ''
const clean = String(dateStr).slice(0, 10)
const [y, m, d] = clean.split('-')
if (!y || !m || !d) return clean
return `${d}/${m}/${y}`
}

function formatTime12h(timeStr) {
if (!timeStr) return ''
const [hRaw, mRaw] = String(timeStr).split(':')
const hour = Number(hRaw)
const minutes = mRaw || '00'
if (Number.isNaN(hour)) return timeStr
const suffix = hour >= 12 ? 'PM' : 'AM'
const h12 = hour % 12 || 12
return `${h12}:${minutes} ${suffix}`
}

function timeToInput(timeStr) {
if (!timeStr) return ''
return String(timeStr).slice(0, 5)
}

export default function Dashboard({ session, onLogout }) {
const [activeNav, setActiveNav] = useState('inicio')
const [searchTerm, setSearchTerm] = useState('')
const [backendOffline, setBackendOffline] = useState(false)

const [estudios, setEstudios] = useState([])
const [sesiones, setSesiones] = useState([])
const [loadingData, setLoadingData] = useState(true)

// Paginación
const [estudiosPage, setEstudiosPage] = useState(1)
const [sesionesPage, setSesionesPage] = useState(1)

// Formulario Estudio
const [editingEstudioId, setEditingEstudioId] = useState(null)
const [estudioForm, setEstudioForm] = useState({
nombre: '',
ubicacion: '',
tarifa_hora: '',
estado: 'Activo',
imagen_url: DEFAULT_IMG,
})
const [estudioError, setEstudioError] = useState('')
const [savingEstudio, setSavingEstudio] = useState(false)

// Formulario Sesión
const [editingSesionId, setEditingSesionId] = useState(null)
const [sesionForm, setSesionForm] = useState({
artista: '',
estudio_id: '',
fecha: '',
hora_inicio: '',
hora_fin: '',
estado: 'Pendiente',
})
const [sesionError, setSesionError] = useState('')
const [savingSesion, setSavingSesion] = useState(false)

const userEmail = session?.user?.email || 'Zaida@podstudio.com'
const rawName =
session?.user?.user_metadata?.full_name || userEmail.split('@')[0]
const displayName =
rawName.charAt(0).toUpperCase() + rawName.slice(1).toLowerCase()
const userInitial = displayName.charAt(0).toUpperCase()

async function apiFetch(endpoint, options = {}) {
const token = session?.access_token
const response = await fetch(`${API_URL}${endpoint}`, {
...options,
headers: {
'Content-Type': 'application/json',
...(token ? { Authorization: `Bearer ${token}` } : {}),
...(options.headers || {}),
},
})

const data = await response.json().catch(() => ({}))
if (!response.ok) {
throw new Error(data.message || data.error || 'Error en el servidor')
}
return data
}

async function cargarDatos() {
setLoadingData(true)
try {
const [estData, sesData] = await Promise.all([
apiFetch('/estudios'),
apiFetch('/sesiones'),
])
setEstudios(Array.isArray(estData) ? estData : estData.data || [])
setSesiones(Array.isArray(sesData) ? sesData : sesData.data || [])
setBackendOffline(false)
} catch {
setEstudios(DEMO_ESTUDIOS)
setSesiones(DEMO_SESIONES)
setBackendOffline(true)
} finally {
setLoadingData(false)
}
}

useEffect(() => {
cargarDatos()
}, [])

function scrollToSection(id, navKey) {
if (navKey) setActiveNav(navKey)
const el = document.getElementById(id)
if (el) {
el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
}

// Filtros de búsqueda
const estudiosFiltrados = useMemo(() => {
const q = searchTerm.trim().toLowerCase()
if (!q) return estudios
return estudios.filter(
(e) =>
e.nombre.toLowerCase().includes(q) ||
e.ubicacion.toLowerCase().includes(q) ||
e.estado.toLowerCase().includes(q)
)
}, [estudios, searchTerm])

const sesionesFiltradas = useMemo(() => {
const q = searchTerm.trim().toLowerCase()
if (!q) return sesiones
return sesiones.filter((s) => {
const estudioNom =
s.estudio_nombre ||
estudios.find((e) => e.id === Number(s.estudio_id))?.nombre ||
''
return (
s.artista.toLowerCase().includes(q) ||
estudioNom.toLowerCase().includes(q) ||
s.estado.toLowerCase().includes(q)
)
})
}, [sesiones, estudios, searchTerm])

// Paginación Estudios
const totalEstudiosPages = Math.max(
1,
Math.ceil(estudiosFiltrados.length / ITEMS_PER_PAGE)
)
const estudiosPaginados = estudiosFiltrados.slice(
(estudiosPage - 1) * ITEMS_PER_PAGE,
estudiosPage * ITEMS_PER_PAGE
)

// Paginación Sesiones
const totalSesionesPages = Math.max(
1,
Math.ceil(sesionesFiltradas.length / ITEMS_PER_PAGE)
)
const sesionesPaginadas = sesionesFiltradas.slice(
(sesionesPage - 1) * ITEMS_PER_PAGE,
sesionesPage * ITEMS_PER_PAGE
)

// Estadísticas KPI
const sesionesActivasCount = sesiones.filter(
(s) => s.estado !== 'Cancelada'
).length
const proximasSesiones = sesiones
.filter((s) => s.estado !== 'Cancelada')
.slice(0, 3)

// ========== CRUD ESTUDIOS ==========
function handleImageUpload(e) {
const file = e.target.files?.[0]
if (!file) return
const reader = new FileReader()
reader.onload = () => {
setEstudioForm((prev) => ({ ...prev, imagen_url: reader.result }))
}
reader.readAsDataURL(file)
}

function iniciarNuevoEstudio() {
setEditingEstudioId(null)
setEstudioError('')
setEstudioForm({
nombre: '',
ubicacion: '',
tarifa_hora: '',
estado: 'Activo',
imagen_url: DEFAULT_IMG,
})
scrollToSection('registrar-estudio', 'estudios')
}

function editarEstudio(est) {
setEditingEstudioId(est.id)
setEstudioError('')
setEstudioForm({
nombre: est.nombre,
ubicacion: est.ubicacion,
tarifa_hora: String(est.tarifa_hora),
estado: est.estado,
imagen_url: est.imagen_url || DEFAULT_IMG,
})
scrollToSection('registrar-estudio', 'estudios')
}

async function guardarEstudio(e) {
e.preventDefault()
setEstudioError('')

if (Number(estudioForm.tarifa_hora) <= 0) {
setEstudioError('La tarifa por hora debe ser mayor a 0.')
return
}

const payload = {
nombre: estudioForm.nombre.trim(),
ubicacion: estudioForm.ubicacion.trim(),
tarifa_hora: Number(estudioForm.tarifa_hora),
estado: estudioForm.estado,
imagen_url: estudioForm.imagen_url || DEFAULT_IMG,
}

if (backendOffline) {
if (editingEstudioId) {
setEstudios((prev) =>
prev.map((item) =>
item.id === editingEstudioId ? { ...item, ...payload } : item
)
)
} else {
setEstudios((prev) => [...prev, { id: Date.now(), ...payload }])
}
iniciarNuevoEstudio()
scrollToSection('estudios', 'estudios')
return
}

setSavingEstudio(true)
try {
if (editingEstudioId) {
await apiFetch(`/estudios/${editingEstudioId}`, {
method: 'PUT',
body: JSON.stringify(payload),
})
} else {
await apiFetch('/estudios', {
method: 'POST',
body: JSON.stringify(payload),
})
}
await cargarDatos()
iniciarNuevoEstudio()
scrollToSection('estudios', 'estudios')
} catch (err) {
setEstudioError(err.message)
} finally {
setSavingEstudio(false)
}
}

async function eliminarEstudio(id) {
if (!window.confirm('¿Seguro que deseas eliminar este estudio?')) return

if (backendOffline) {
const tieneSesiones = sesiones.some((s) => Number(s.estudio_id) === id)
if (tieneSesiones) {
alert('No puedes eliminar un estudio que tiene sesiones asociadas.')
return
}
setEstudios((prev) => prev.filter((item) => item.id !== id))
return
}

try {
await apiFetch(`/estudios/${id}`, { method: 'DELETE' })
await cargarDatos()
} catch (err) {
alert(err.message)
}
}

// ========== CRUD SESIONES ==========
function iniciarNuevaSesion() {
setEditingSesionId(null)
setSesionError('')
setSesionForm({
artista: '',
estudio_id: estudios[0]?.id ? String(estudios[0].id) : '',
fecha: '',
hora_inicio: '',
hora_fin: '',
estado: 'Pendiente',
})
scrollToSection('registrar-sesion', 'sesiones')
}

function editarSesion(ses) {
setEditingSesionId(ses.id)
setSesionError('')
setSesionForm({
artista: ses.artista,
estudio_id: String(ses.estudio_id),
fecha: String(ses.fecha).slice(0, 10),
hora_inicio: timeToInput(ses.hora_inicio),
hora_fin: timeToInput(ses.hora_fin),
estado: ses.estado,
})
scrollToSection('registrar-sesion', 'sesiones')
}

async function guardarSesion(e) {
e.preventDefault()
setSesionError('')

if (!sesionForm.estudio_id) {
setSesionError('Debes seleccionar un estudio.')
return
}

if (sesionForm.hora_fin <= sesionForm.hora_inicio) {
setSesionError(
'La hora de finalización debe ser posterior a la hora de inicio.'
)
return
}

const payload = {
artista: sesionForm.artista.trim(),
estudio_id: Number(sesionForm.estudio_id),
fecha: sesionForm.fecha,
hora_inicio: sesionForm.hora_inicio,
hora_fin: sesionForm.hora_fin,
estado: sesionForm.estado,
}

if (backendOffline) {
// Validar cruce en modo demo
if (payload.estado !== 'Cancelada') {
const conflicto = sesiones.some((s) => {
if (editingSesionId && s.id === editingSesionId) return false
if (s.estado === 'Cancelada') return false
if (
Number(s.estudio_id) !== payload.estudio_id ||
String(s.fecha).slice(0, 10) !== payload.fecha
) {
return false
}
const iniA = payload.hora_inicio
const finA = payload.hora_fin
const iniB = timeToInput(s.hora_inicio)
const finB = timeToInput(s.hora_fin)
return iniA < finB && finA > iniB
})
if (conflicto) {
setSesionError(
'Ya existe una sesión activa en ese estudio y horario.'
)
return
}
}

const estNombre =
estudios.find((est) => est.id === payload.estudio_id)?.nombre || ''

if (editingSesionId) {
setSesiones((prev) =>
prev.map((item) =>
item.id === editingSesionId
? { ...item, ...payload, estudio_nombre: estNombre }
: item
)
)
} else {
setSesiones((prev) => [
...prev,
{ id: Date.now(), ...payload, estudio_nombre: estNombre },
])
}
iniciarNuevaSesion()
scrollToSection('sesiones', 'sesiones')
return
}

setSavingSesion(true)
try {
if (editingSesionId) {
await apiFetch(`/sesiones/${editingSesionId}`, {
method: 'PUT',
body: JSON.stringify(payload),
})
} else {
await apiFetch('/sesiones', {
method: 'POST',
body: JSON.stringify(payload),
})
}
await cargarDatos()
iniciarNuevaSesion()
scrollToSection('sesiones', 'sesiones')
} catch (err) {
setSesionError(err.message)
} finally {
setSavingSesion(false)
}
}

async function eliminarSesion(id) {
if (!window.confirm('¿Seguro que deseas eliminar esta sesión?')) return

if (backendOffline) {
setSesiones((prev) => prev.filter((item) => item.id !== id))
return
}

try {
await apiFetch(`/sesiones/${id}`, { method: 'DELETE' })
await cargarDatos()
} catch (err) {
alert(err.message)
}
}

return (
<div className="ps-layout">
{/* SIDEBAR FIJO IZQUIERDO */}
<aside className="ps-sidebar">
<div
className="ps-brand"
onClick={() => scrollToSection('inicio', 'inicio')}
>
<div className="ps-brand-icon">
<Mic size={22} />
</div>
<span>PodStudio</span>
</div>

<nav className="ps-nav">
<button
type="button"
className={`ps-nav-item ${activeNav === 'inicio' ? 'active' : ''}`}
onClick={() => scrollToSection('inicio', 'inicio')}
>
<Home size={18} />
<span>Inicio</span>
</button>

<button
type="button"
className={`ps-nav-item ${activeNav === 'estudios' ? 'active' : ''}`}
onClick={() => scrollToSection('estudios', 'estudios')}
>
<Building2 size={18} />
<span>Estudios</span>
</button>

<button
type="button"
className={`ps-nav-item ${activeNav === 'sesiones' ? 'active' : ''}`}
onClick={() => scrollToSection('sesiones', 'sesiones')}
>
<Calendar size={18} />
<span>Sesiones</span>
</button>
</nav>

<div className="ps-sidebar-footer">
<button type="button" className="ps-nav-item logout" onClick={onLogout}>
<LogOut size={18} />
<span>Cerrar Sesión</span>
</button>
</div>
</aside>

{/* CONTENIDO VERTICAL PRINCIPAL */}
<div className="ps-main">
{/* TOPBAR */}
<header className="ps-topbar">
<div className="ps-search-box">
<Search size={17} className="ps-search-icon" />
<input
type="text"
placeholder="Buscar estudios o sesiones..."
value={searchTerm}
onChange={(e) => {
setSearchTerm(e.target.value)
setEstudiosPage(1)
setSesionesPage(1)
}}
/>
</div>

<div className="ps-topbar-right">
<button
type="button"
className="ps-bell-btn"
title="Notificaciones"
onClick={() => scrollToSection('inicio', 'inicio')}
>
<Bell size={19} />
{sesionesActivasCount > 0 && <span className="ps-bell-dot" />}
</button>

<div className="ps-user-pill">
<div className="ps-avatar">{userInitial}</div>
<span>Hola, {displayName}</span>
</div>
</div>
</header>

<main className="ps-content">
{backendOffline && (
<div className="ps-demo-banner">
<AlertCircle size={17} />
<span>
Vista previa local activa (cuando enciendas tu servidor backend
en el puerto 4000, todo se guardará directo en MySQL).
</span>
</div>
)}

{/* ========== SECCIÓN 1: INICIO ========== */}
<section id="inicio" className="ps-section">
<div className="ps-hero-banner">
<div className="ps-hero-text">
<h1>¡Bienvenida, {displayName}!</h1>
<p>
Gestiona tus estudios y sesiones de forma fácil y segura.
</p>
<button
type="button"
className="ps-btn-primary"
onClick={() => scrollToSection('estudios', 'estudios')}
>
<span>Explorar Estudios</span>
<ArrowRight size={17} />
</button>
</div>
<div className="ps-hero-visual">
<img src={DEFAULT_IMG} alt="Estudio PodStudio" />
</div>
</div>

{/* 3 TARJETAS KPI */}
<div className="ps-kpi-grid">
<article className="ps-kpi-card">
<div className="ps-kpi-icon purple">
<Building2 size={22} />
</div>
<div>
<span className="ps-kpi-label">Total Estudios</span>
<strong className="ps-kpi-value">{estudios.length}</strong>
</div>
</article>

<article className="ps-kpi-card">
<div className="ps-kpi-icon indigo">
<CalendarClock size={22} />
</div>
<div>
<span className="ps-kpi-label">Sesiones Activas</span>
<strong className="ps-kpi-value">
{sesionesActivasCount}
</strong>
</div>
</article>

<article className="ps-kpi-card">
<div className="ps-kpi-icon green">
<CalendarCheck2 size={22} />
</div>
<div>
<span className="ps-kpi-label">Total Sesiones</span>
<strong className="ps-kpi-value">{sesiones.length}</strong>
</div>
</article>
</div>

{/* PRÓXIMAS SESIONES + TARJETA DARK */}
<div className="ps-home-split">
<div className="ps-card">
<div className="ps-card-header">
<h3>Próximas Sesiones</h3>
<button
type="button"
className="ps-link-btn"
onClick={() => scrollToSection('sesiones', 'sesiones')}
>
Ver todas <ArrowRight size={15} />
</button>
</div>

{proximasSesiones.length === 0 ? (
<p className="ps-empty-text">
No hay sesiones próximas programadas.
</p>
) : (
<div className="ps-upcoming-list">
{proximasSesiones.map((ses) => {
const estNom =
ses.estudio_nombre ||
estudios.find((e) => e.id === Number(ses.estudio_id))
?.nombre ||
'Estudio'
return (
<div className="ps-upcoming-item" key={ses.id}>
<div className="ps-upcoming-left">
<div
className={`ps-music-badge ${ses.estado.toLowerCase()}`}
>
<Music size={16} />
</div>
<div>
<strong>{ses.artista}</strong>
<small>{estNom}</small>
</div>
</div>

<div className="ps-upcoming-time">
<span>{formatDate(ses.fecha)}</span>
<small>{formatTime12h(ses.hora_inicio)}</small>
</div>

<span
className={`ps-status-badge ${ses.estado.toLowerCase()}`}
>
{ses.estado}
</span>
</div>
)
})}
</div>
)}
</div>

<div className="ps-promo-card">
<div>
<h3>PodStudio</h3>
<p>
Tu espacio de <strong>creación musical</strong>
</p>
</div>
<div className="ps-eq-bars" aria-hidden="true">
<span />
<span />
<span />
<span />
<span />
<span />
<span />
<span />
<span />
<span />
<span />
<span />
</div>
</div>
</div>
</section>

{/* ========== SECCIÓN 2: GESTIÓN DE ESTUDIOS ========== */}
<section id="estudios" className="ps-section">
<div className="ps-section-top">
<h2>Gestión de Estudios</h2>
<button
type="button"
className="ps-btn-primary"
onClick={iniciarNuevoEstudio}
>
<Plus size={17} />
<span>Nuevo Estudio</span>
</button>
</div>

<div className="ps-card ps-table-card">
<div className="ps-table-wrap">
<table className="ps-table">
<thead>
<tr>
<th>Imagen</th>
<th>Nombre</th>
<th>Ubicación</th>
<th>Tarifa/Hora</th>
<th>Estado</th>
<th>Acciones</th>
</tr>
</thead>
<tbody>
{loadingData ? (
<tr>
<td colSpan={6} className="ps-table-empty">
Cargando estudios...
</td>
</tr>
) : estudiosPaginados.length === 0 ? (
<tr>
<td colSpan={6} className="ps-table-empty">
No se encontraron estudios.
</td>
</tr>
) : (
estudiosPaginados.map((est) => (
<tr key={est.id}>
<td>
<img
src={est.imagen_url || DEFAULT_IMG}
alt={est.nombre}
className="ps-thumb"
onError={(e) => {
e.currentTarget.src = DEFAULT_IMG
}}
/>
</td>
<td className="ps-bold-cell">{est.nombre}</td>
<td>{est.ubicacion}</td>
<td>{formatMoney(est.tarifa_hora)}</td>
<td>
<span
className={`ps-status-badge ${est.estado.toLowerCase()}`}
>
{est.estado}
</span>
</td>
<td>
<div className="ps-actions">
<button
type="button"
className="ps-icon-btn edit"
title="Editar estudio"
onClick={() => editarEstudio(est)}
>
<Pencil size={15} />
</button>
<button
type="button"
className="ps-icon-btn delete"
title="Eliminar estudio"
onClick={() => eliminarEstudio(est.id)}
>
<Trash2 size={15} />
</button>
</div>
</td>
</tr>
))
)}
</tbody>
</table>
</div>

<div className="ps-table-footer">
<span>
Mostrando {estudiosPaginados.length} de{' '}
{estudiosFiltrados.length} estudios
</span>
<div className="ps-pagination">
<button
type="button"
disabled={estudiosPage === 1}
onClick={() => setEstudiosPage((p) => Math.max(1, p - 1))}
>
<ChevronLeft size={15} />
</button>
<button type="button" className="current">
{estudiosPage}
</button>
<button
type="button"
disabled={estudiosPage >= totalEstudiosPages}
onClick={() =>
setEstudiosPage((p) =>
Math.min(totalEstudiosPages, p + 1)
)
}
>
<ChevronRight size={15} />
</button>
<button
type="button"
disabled={estudiosPage >= totalEstudiosPages}
onClick={() => setEstudiosPage(totalEstudiosPages)}
>
<ChevronsRight size={15} />
</button>
</div>
</div>
</div>
</section>

{/* ========== SECCIÓN 2B: REGISTRAR / EDITAR ESTUDIO ========== */}
<section id="registrar-estudio" className="ps-section">
<div className="ps-card ps-form-card">
<div className="ps-form-header">
<button
type="button"
className="ps-back-btn"
onClick={() => scrollToSection('estudios', 'estudios')}
>
<ArrowLeft size={16} />
<span>Volver</span>
</button>
<h2>
{editingEstudioId ? 'Editar Estudio' : 'Registrar Estudio'}
</h2>
</div>

{estudioError && (
<div className="ps-form-error">{estudioError}</div>
)}

<form onSubmit={guardarEstudio} className="ps-estudio-form-grid">
<div className="ps-form-col">
<label className="ps-field">
<span>Nombre del estudio *</span>
<input
type="text"
placeholder="Ej: Estudio Central"
value={estudioForm.nombre}
onChange={(e) =>
setEstudioForm({
...estudioForm,
nombre: e.target.value,
})
}
required
/>
</label>

<label className="ps-field">
<span>Ubicación *</span>
<input
type="text"
placeholder="Ej: Bogotá, Colombia"
value={estudioForm.ubicacion}
onChange={(e) =>
setEstudioForm({
...estudioForm,
ubicacion: e.target.value,
})
}
required
/>
</label>

<label className="ps-field">
<span>Tarifa por hora *</span>
<input
type="number"
min="1"
placeholder="Ej: 50000"
value={estudioForm.tarifa_hora}
onChange={(e) =>
setEstudioForm({
...estudioForm,
tarifa_hora: e.target.value,
})
}
required
/>
</label>

<label className="ps-field">
<span>Estado</span>
<select
value={estudioForm.estado}
onChange={(e) =>
setEstudioForm({
...estudioForm,
estado: e.target.value,
})
}
>
<option value="Activo">Activo</option>
<option value="Inactivo">Inactivo</option>
</select>
</label>
</div>

<div className="ps-form-col ps-upload-col">
<div className="ps-upload-row">
<label className="ps-upload-box">
<UploadCloud size={38} className="ps-upload-icon" />
<strong>Sube una imagen</strong>
<span>Haz clic aquí para elegir un archivo</span>
<input
type="file"
accept="image/*"
onChange={handleImageUpload}
hidden
/>
</label>

<div className="ps-preview-box">
<img
src={estudioForm.imagen_url || DEFAULT_IMG}
alt="Vista previa estudio"
onError={(e) => {
e.currentTarget.src = DEFAULT_IMG
}}
/>
</div>
</div>

<div className="ps-form-submit-row">
<button
type="submit"
className="ps-btn-primary full"
disabled={savingEstudio}
>
<Save size={17} />
<span>
{savingEstudio
? 'Guardando...'
: editingEstudioId
? 'Actualizar Estudio'
: 'Guardar Estudio'}
</span>
</button>

{editingEstudioId && (
<button
type="button"
className="ps-btn-secondary"
onClick={iniciarNuevoEstudio}
>
Cancelar
</button>
)}
</div>
</div>
</form>
</div>
</section>

{/* ========== SECCIÓN 3: GESTIÓN DE SESIONES ========== */}
<section id="sesiones" className="ps-section">
<div className="ps-section-top">
<h2>Gestión de Sesiones</h2>
<button
type="button"
className="ps-btn-primary"
onClick={iniciarNuevaSesion}
>
<Plus size={17} />
<span>Nueva Sesión</span>
</button>
</div>

<div className="ps-card ps-table-card">
<div className="ps-table-wrap">
<table className="ps-table">
<thead>
<tr>
<th>Artista</th>
<th>Estudio</th>
<th>Fecha</th>
<th>Hora Inicio</th>
<th>Hora Fin</th>
<th>Estado</th>
<th>Acciones</th>
</tr>
</thead>
<tbody>
{loadingData ? (
<tr>
<td colSpan={7} className="ps-table-empty">
Cargando sesiones...
</td>
</tr>
) : sesionesPaginadas.length === 0 ? (
<tr>
<td colSpan={7} className="ps-table-empty">
No se encontraron sesiones.
</td>
</tr>
) : (
sesionesPaginadas.map((ses) => {
const estudioNom =
ses.estudio_nombre ||
estudios.find((e) => e.id === Number(ses.estudio_id))
?.nombre ||
'Estudio'
return (
<tr key={ses.id}>
<td className="ps-bold-cell">{ses.artista}</td>
<td>{estudioNom}</td>
<td>{formatDate(ses.fecha)}</td>
<td>{formatTime12h(ses.hora_inicio)}</td>
<td>{formatTime12h(ses.hora_fin)}</td>
<td>
<span
className={`ps-status-badge ${ses.estado.toLowerCase()}`}
>
{ses.estado}
</span>
</td>
<td>
<div className="ps-actions">
<button
type="button"
className="ps-icon-btn edit"
title="Editar sesión"
onClick={() => editarSesion(ses)}
>
<Pencil size={15} />
</button>
<button
type="button"
className="ps-icon-btn delete"
title="Eliminar sesión"
onClick={() => eliminarSesion(ses.id)}
>
<Trash2 size={15} />
</button>
</div>
</td>
</tr>
)
})
)}
</tbody>
</table>
</div>

<div className="ps-table-footer">
<span>
Mostrando {sesionesPaginadas.length} de{' '}
{sesionesFiltradas.length} sesiones
</span>
<div className="ps-pagination">
<button
type="button"
disabled={sesionesPage === 1}
onClick={() => setSesionesPage((p) => Math.max(1, p - 1))}
>
<ChevronLeft size={15} />
</button>
<button type="button" className="current">
{sesionesPage}
</button>
<button
type="button"
disabled={sesionesPage >= totalSesionesPages}
onClick={() =>
setSesionesPage((p) =>
Math.min(totalSesionesPages, p + 1)
)
}
>
<ChevronRight size={15} />
</button>
<button
type="button"
disabled={sesionesPage >= totalSesionesPages}
onClick={() => setSesionesPage(totalSesionesPages)}
>
<ChevronsRight size={15} />
</button>
</div>
</div>
</div>
</section>

<section id="registrar-sesion" className="ps-section">
<div className="ps-card ps-form-card">
<div className="ps-form-header">
<button
type="button"
className="ps-back-btn"
onClick={() => scrollToSection('sesiones', 'sesiones')}
>
<ArrowLeft size={16} />
<span>Volver</span>
</button>
<h2>
{editingSesionId ? 'Editar Sesión' : 'Registrar Sesión'}
</h2>
</div>

{sesionError && (
<div className="ps-form-error">{sesionError}</div>
)}

<form onSubmit={guardarSesion} className="ps-sesion-form-grid">
<label className="ps-field">
<span>Artista *</span>
<input
type="text"
placeholder="Ej: Laura Gómez"
value={sesionForm.artista}
onChange={(e) =>
setSesionForm({ ...sesionForm, artista: e.target.value })
}
required
/>
</label>

<label className="ps-field">
<span>Estudio *</span>
<select
value={sesionForm.estudio_id}
onChange={(e) =>
setSesionForm({
...sesionForm,
estudio_id: e.target.value,
})
}
required
>
<option value="">Selecciona un estudio...</option>
{estudios.map((est) => (
<option key={est.id} value={est.id}>
{est.nombre} ({est.estado})
</option>
))}
</select>
</label>

<label className="ps-field">
<span>Fecha *</span>
<input
type="date"
value={sesionForm.fecha}
onChange={(e) =>
setSesionForm({ ...sesionForm, fecha: e.target.value })
}
required
/>
</label>

<label className="ps-field">
<span>Estado</span>
<select
value={sesionForm.estado}
onChange={(e) =>
setSesionForm({ ...sesionForm, estado: e.target.value })
}
>
<option value="Pendiente">Pendiente</option>
<option value="Confirmada">Confirmada</option>
<option value="Cancelada">Cancelada</option>
</select>
</label>

<label className="ps-field">
<span>Hora de inicio *</span>
<input
type="time"
value={sesionForm.hora_inicio}
onChange={(e) =>
setSesionForm({
...sesionForm,
hora_inicio: e.target.value,
})
}
required
/>
</label>

<label className="ps-field">
<span>Hora de finalización *</span>
<input
type="time"
value={sesionForm.hora_fin}
onChange={(e) =>
setSesionForm({
...sesionForm,
hora_fin: e.target.value,
})
}
required
/>
</label>

<div className="ps-sesion-actions">
<button
type="submit"
className="ps-btn-primary"
disabled={savingSesion}
>
<Save size={17} />
<span>
{savingSesion
? 'Guardando...'
: editingSesionId
? 'Actualizar Sesión'
: 'Guardar Sesión'}
</span>
</button>

{editingSesionId && (
<button
type="button"
className="ps-btn-secondary"
onClick={iniciarNuevaSesion}
>
Cancelar
</button>
)}
</div>
</form>
</div>
</section>
</main>
</div>
</div>
)
}