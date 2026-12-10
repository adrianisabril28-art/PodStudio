
import { useState } from 'react'
import './Estudios.css'

function Estudios() {
const [estudios, setEstudios] = useState([
{
id: 1,
nombre: 'Estudio Central',
ubicacion: 'Bogotá',
capacidad: 5,
estado: 'Disponible',
image: '/estudios/estudio1.jpg.png'
},
{
id: 2,
nombre: 'Estudio Pro',
ubicacion: 'Bogotá',
capacidad: 8,
estado: 'Ocupado',
image: '/estudios/estudio2.jpg.png'
},
{
id: 3,
nombre: 'Estudio Premium',
ubicacion: 'Bogotá',
capacidad: 10,
estado: 'Disponible',
imagen: '/estudios/estudio3.jpg'
}
])

const [nombre, setNombre] = useState('')
const [ubicacion, setUbicacion] = useState('')
const [capacidad, setCapacidad] = useState('')
const [imagen, setImagen] = useState('')
const [editando, setEditando] = useState(null)

function guardarEstudio(event) {
event.preventDefault()

if (!nombre.trim() || !ubicacion.trim() || !capacidad) {
alert('Completa todos los campos.')
return
}

const estudioExistente = estudios.find(
estudio => estudio.id === editando
)

const nuevoEstudio = {
id: editando ?? Date.now(),
nombre: nombre.trim(),
ubicacion: ubicacion.trim(),
capacidad: Number(capacidad),
estado: estudioExistente?.estado || 'Disponible',
imagen: imagen || estudioExistente?.image || '/estudios/estudio1.jpg.png'
}

if (editando !== null) {
setEstudios(prev =>
prev.map(estudio =>
estudio.id === editando ? nuevoEstudio : estudio
)
)
} else {
setEstudios(prev => [...prev, nuevoEstudio])
}

limpiarFormulario()
}

function editarEstudio(estudio) {
setEditando(estudio.id)
setNombre(estudio.nombre)
setUbicacion(estudio.ubicacion)
setCapacidad(String(estudio.capacidad))
setImagen(estudio.imagen || '')
}

function eliminarEstudio(id) {
if (window.confirm('¿Seguro que deseas eliminar este estudio?')) {
setEstudios(prev =>
prev.filter(estudio => estudio.id !== id)
)

if (editando === id) {
limpiarFormulario()
}
}
}

function limpiarFormulario() {
setNombre('')
setUbicacion('')
setCapacidad('')
setImagen('')
setEditando(null)

const archivoInput = document.getElementById('imagen-estudio-input')
if (archivoInput) archivoInput.value = ''
}

function seleccionarImagen(event) {
const archivo = event.target.files?.[0]

if (!archivo) return

if (!archivo.type.startsWith('image/')) {
alert('Selecciona un archivo de imagen válido.')
event.target.value = ''
return
}

const reader = new FileReader()

reader.onload = () => {
setImagen(reader.result)
}

reader.readAsDataURL(archivo)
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

{/* FORMULARIO */}
<section className="estudios-form-card">

<h2>
{editando !== null
? 'Editar estudio'
: 'Registrar nuevo estudio'}
</h2>

<form onSubmit={guardarEstudio}>

<label className="estudio-campo">
<span>Nombre del estudio</span>
<input
value={nombre}
onChange={e => setNombre(e.target.value)}
placeholder="Ej. Estudio Central"
required
/>
</label>

<label className="estudio-campo">
<span>Ubicación</span>
<input
value={ubicacion}
onChange={e => setUbicacion(e.target.value)}
placeholder="Ej. Bogotá"
required
/>
</label>

<label className="estudio-campo">
<span>Capacidad de personas</span>
<input
type="number"
min="1"
value={capacidad}
onChange={e => setCapacidad(e.target.value)}
placeholder="Ej. 5"
required
/>
</label>

<div className="estudio-campo">
<label htmlFor="imagen-estudio-input">
Imagen del estudio
</label>

<input
id="imagen-estudio-input"
type="file"
accept="image/*"
onChange={seleccionarImagen}
/>
</div>

{imagen && (
<div className="imagen-preview-container">
<p>Vista previa de la imagen:</p>
<img
src={imagen}
alt="Vista previa del estudio"
className="imagen-estudio-preview"
/>
</div>
)}

<div className="estudios-form-actions">

<button type="submit" className="guardar-estudio">
{editando !== null
? 'Guardar cambios'
: 'Registrar estudio'}
</button>

{editando !== null && (
<button
type="button"
className="cancelar-estudio"
onClick={limpiarFormulario}
>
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
<p className="sin-estudios">
Todavía no hay estudios registrados.
</p>
) : (

<div className="estudios-cards">

{estudios.map(estudio => (

<article className="estudio-card" key={estudio.id}>

<img
src={estudio.imagen || '/estudios/estudio1.jpg.png'}
alt={estudio.nombre}
className="estudio-card-imagen"
onError={e => {
e.currentTarget.onerror = null
e.currentTarget.src = '/estudios/estudio1.jpg.png'
}}
/>

<div className="estudio-card-info">

<h3>{estudio.nombre}</h3>

<p>📍 {estudio.ubicacion}</p>

<p>👥 Capacidad: {estudio.capacidad} personas</p>

<span className={`estado-estudio ${estudio.estado.toLowerCase()}`}>
{estudio.estado}
</span>

<div className="acciones-estudio">

<button
type="button"
onClick={() => editarEstudio(estudio)}
>
Editar
</button>

<button
type="button"
onClick={() => eliminarEstudio(estudio.id)}
>
Eliminar
</button>

</div>

</div>

</article>

))}

</div>
)}

</section>

</main>
)
}

export default Estudios
