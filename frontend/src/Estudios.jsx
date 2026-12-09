
import { useState } from 'react'
import './Estudios.css'

function Estudios() {
const [estudios, setEstudios] = useState([
{
id: 1,
nombre: 'Estudio Central',
ubicacion: 'Bogotá',
capacidad: 5,
estado: 'Disponible'
},
{
id: 2,
nombre: 'Estudio Pro',
ubicacion: 'Bogotá',
capacidad: 8,
estado: 'Ocupado'
}
])

const [nombre, setNombre] = useState('')
const [ubicacion, setUbicacion] = useState('')
const [capacidad, setCapacidad] = useState('')
const [editando, setEditando] = useState(null)

function guardarEstudio(event) {
event.preventDefault()

if (!nombre.trim() || !ubicacion.trim() || !capacidad) {
alert('Completa todos los campos.')
return
}

const nuevoEstudio = {
id: editando ?? Date.now(),
nombre: nombre.trim(),
ubicacion: ubicacion.trim(),
capacidad: Number(capacidad),
estado: 'Disponible'
}

if (editando !== null) {
setEstudios(estudios.map(estudio =>
estudio.id === editando
? { ...estudio, ...nuevoEstudio, estado: estudio.estado }
: estudio
))
} else {
setEstudios([...estudios, nuevoEstudio])
}

limpiarFormulario()
}

function editarEstudio(estudio) {
setEditando(estudio.id)
setNombre(estudio.nombre)
setUbicacion(estudio.ubicacion)
setCapacidad(String(estudio.capacidad))
}

function eliminarEstudio(id) {
if (window.confirm('¿Seguro que deseas eliminar este estudio?')) {
setEstudios(estudios.filter(estudio => estudio.id !== id))
}
}

function limpiarFormulario() {
setNombre('')
setUbicacion('')
setCapacidad('')
setEditando(null)
}

return (
<main className="estudios-page">
<header className="estudios-header">
<div>
<span className="estudios-eyebrow">PODSTUDIO</span>
<h1>Gestión de Estudios</h1>
<p>Administra los espacios disponibles para tus grabaciones.</p>
</div>
</header>

<section className="estudios-form-card">
<h2>{editando !== null ? 'Editar estudio' : 'Registrar nuevo estudio'}</h2>

<form onSubmit={guardarEstudio}>
<label>Nombre del estudio</label>
<input
value={nombre}
onChange={e => setNombre(e.target.value)}
placeholder="Ej. Estudio Central"
required
/>

<label>Ubicación</label>
<input
value={ubicacion}
onChange={e => setUbicacion(e.target.value)}
placeholder="Ej. Bogotá"
required
/>

<label>Capacidad de personas</label>
<input
type="number"
min="1"
value={capacidad}
onChange={e => setCapacidad(e.target.value)}
placeholder="Ej. 5"
required
/>

<div className="estudios-form-actions">
<button type="submit" className="guardar-estudio">
{editando !== null ? 'Guardar cambios' : 'Registrar estudio'}
</button>

{editando !== null && (
<button type="button" className="cancelar-estudio" onClick={limpiarFormulario}>
Cancelar
</button>
)}
</div>
</form>
</section>

<section className="estudios-list-card">
<div className="estudios-list-heading">
<h2>Estudios registrados</h2>
<span>{estudios.length} estudios</span>
</div>

{estudios.length === 0 ? (
<p className="sin-estudios">Todavía no hay estudios registrados.</p>
) : (
<div className="estudios-table-wrapper">
<table className="estudios-table">
<thead>
<tr>
<th>Estudio</th>
<th>Ubicación</th>
<th>Capacidad</th>
<th>Estado</th>
<th>Acciones</th>
</tr>
</thead>

<tbody>
{estudios.map(estudio => (
<tr key={estudio.id}>
<td>{estudio.nombre}</td>
<td>{estudio.ubicacion}</td>
<td>{estudio.capacidad} personas</td>
<td>
<span className={`estado-estudio ${estudio.estado.toLowerCase()}`}>
{estudio.estado}
</span>
</td>
<td>
<div className="acciones-estudio">
<button onClick={() => editarEstudio(estudio)}>
Editar
</button>
<button onClick={() => eliminarEstudio(estudio.id)}>
Eliminar
</button>
</div>
</td>
</tr>
))}
</tbody>
</table>
</div>
)}
</section>
</main>
)
}

export default Estudios
