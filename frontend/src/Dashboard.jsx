
import { useEffect, useState } from 'react'
import {
  Home,
  Mic,
  Headphones,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Save,
  ArrowLeft,
  BookOpen,
  FileAudio,
  RefreshCw,
} from 'lucide-react'
import './Dashboard.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const EMPTY_PODCAST = {
  name: '',
  topic: '',
  presenter: '',
  description: '',
}

const EMPTY_EPISODE = {
  title: '',
  episode_number: '',
  duration_minutes: '',
  publication_date: '',
  status: 'draft',
}

export default function Dashboard({ session, onLogout }) {
  const [activeNav, setActiveNav] = useState('inicio')

  // Datos
  const [podcasts, setPodcasts] = useState([])
  const [episodes, setEpisodes] = useState([])
  const [selectedPodcastId, setSelectedPodcastId] = useState('')

  // Carga
  const [loadingPodcasts, setLoadingPodcasts] = useState(true)
  const [loadingEpisodes, setLoadingEpisodes] = useState(false)
  const [saving, setSaving] = useState(false)

  // Formularios de podcasts
  const [podcastForm, setPodcastForm] = useState(EMPTY_PODCAST)
  const [editingPodcastId, setEditingPodcastId] = useState(null)
  const [showPodcastForm, setShowPodcastForm] = useState(false)
  const [podcastError, setPodcastError] = useState('')

  // Formularios de episodios
  const [episodeForm, setEpisodeForm] = useState(EMPTY_EPISODE)
  const [editingEpisodeId, setEditingEpisodeId] = useState(null)
  const [showEpisodeForm, setShowEpisodeForm] = useState(false)
  const [episodeError, setEpisodeError] = useState('')

  const [generalError, setGeneralError] = useState('')

  const userEmail = session?.user?.email || ''
  const rawName =
    session?.user?.user_metadata?.full_name ||
    userEmail.split('@')[0] ||
    'Usuario'

  const displayName =
    rawName.charAt(0).toUpperCase() + rawName.slice(1)

  const userInitial = displayName.charAt(0).toUpperCase()

  const selectedPodcast = podcasts.find(
    (podcast) => String(podcast.id) === String(selectedPodcastId)
  )

  // Solicitudes autenticadas al backend
  async function apiFetch(endpoint, options = {}) {
    const token = session?.access_token
console.log('TOKEN:', token ? 'EXISTE' : 'NO EXISTE')
    if (!token) {
      throw new Error('No hay una sesión activa. Inicia sesión nuevamente.')
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    })

    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(
        result.message ||
          result.error ||
          `Error del servidor (${response.status})`
      )
    }

    return result
  }

  // CARGAR PODCASTS
  async function cargarPodcasts() {
    setLoadingPodcasts(true)
    setGeneralError('')

    try {
      const result = await apiFetch('/podcasts')
      const lista = Array.isArray(result.data) ? result.data : []

      setPodcasts(lista)

      setSelectedPodcastId((currentId) => {
        const existe = lista.some(
          (podcast) => String(podcast.id) === String(currentId)
        )

        if (existe) return currentId

        return lista.length > 0 ? String(lista[0].id) : ''
      })
    } catch (error) {
      setGeneralError(error.message)
      setPodcasts([])
      setSelectedPodcastId('')
    } finally {
      setLoadingPodcasts(false)
    }
  }

  // CARGAR EPISODIOS DEL PODCAST SELECCIONADO
  async function cargarEpisodios(podcastId) {
    if (!podcastId) {
      setEpisodes([])
      return
    }

    setLoadingEpisodes(true)
    setEpisodeError('')

    try {
      const result = await apiFetch(
        `/episodes/podcast/${podcastId}`
      )

      setEpisodes(Array.isArray(result.data) ? result.data : [])
    } catch (error) {
      setEpisodes([])
      setEpisodeError(error.message)
    } finally {
      setLoadingEpisodes(false)
    }
  }

  useEffect(() => {
    cargarPodcasts()
  }, [session?.access_token])

  useEffect(() => {
    cargarEpisodios(selectedPodcastId)
  }, [selectedPodcastId])

  // NAVEGACIÓN
  function scrollToSection(id, navKey) {
    if (navKey) setActiveNav(navKey)

    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  // FORMULARIO DE PODCAST
  function iniciarNuevoPodcast() {
    setEditingPodcastId(null)
    setPodcastForm(EMPTY_PODCAST)
    setPodcastError('')
    setShowPodcastForm(true)
    scrollToSection('formulario-podcast')
  }

  function editarPodcast(podcast) {
    setEditingPodcastId(podcast.id)

    setPodcastForm({
      name: podcast.name || '',
      topic: podcast.topic || '',
      presenter: podcast.presenter || '',
      description: podcast.description || '',
    })

    setPodcastError('')
    setShowPodcastForm(true)
    scrollToSection('formulario-podcast')
  }

  async function guardarPodcast(event) {
    event.preventDefault()
    setPodcastError('')

    if (!podcastForm.name.trim()) {
      setPodcastError('El nombre del podcast es obligatorio.')
      return
    }

    const payload = {
      name: podcastForm.name.trim(),
      topic: podcastForm.topic.trim(),
      presenter: podcastForm.presenter.trim(),
      description: podcastForm.description.trim(),
    }

    setSaving(true)

    try {
      let result

      if (editingPodcastId) {
        result = await apiFetch(`/podcasts/${editingPodcastId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      } else {
        result = await apiFetch('/podcasts', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      }

      await cargarPodcasts()

      if (result.data?.id) {
        setSelectedPodcastId(String(result.data.id))
      }

      setShowPodcastForm(false)
      setEditingPodcastId(null)
      setPodcastForm(EMPTY_PODCAST)
      setGeneralError('')

      scrollToSection('podcasts', 'podcasts')
    } catch (error) {
      setPodcastError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function eliminarPodcast(id) {
    const confirmar = window.confirm(
      '¿Seguro que deseas eliminar este podcast? También pueden eliminarse sus episodios asociados.'
    )

    if (!confirmar) return

    try {
      await apiFetch(`/podcasts/${id}`, {
        method: 'DELETE',
      })

      await cargarPodcasts()

      setEpisodes([])
      setShowEpisodeForm(false)
      setShowPodcastForm(false)
    } catch (error) {
      setGeneralError(error.message)
    }
  }

  // FORMULARIO DE EPISODIOS
  function iniciarNuevoEpisodio() {
    if (!selectedPodcastId) {
      setEpisodeError('Primero debes seleccionar un podcast.')
      return
    }

    setEditingEpisodeId(null)
    setEpisodeForm({
      ...EMPTY_EPISODE,
      episode_number: String(episodes.length + 1),
    })
    setEpisodeError('')
    setShowEpisodeForm(true)
    scrollToSection('formulario-episodio')
  }

  function editarEpisodio(episode) {
    setEditingEpisodeId(episode.id)

    setEpisodeForm({
      title: episode.title || '',
      episode_number: String(episode.episode_number ?? ''),
      duration_minutes:
        episode.duration_minutes == null
          ? ''
          : String(episode.duration_minutes),
      publication_date: episode.publication_date
        ? String(episode.publication_date).slice(0, 10)
        : '',
      status: episode.status || 'draft',
    })

    setEpisodeError('')
    setShowEpisodeForm(true)
    scrollToSection('formulario-episodio')
  }

  async function guardarEpisodio(event) {
    event.preventDefault()
    setEpisodeError('')

    if (!selectedPodcastId) {
      setEpisodeError('Selecciona un podcast.')
      return
    }

    const numero = Number(episodeForm.episode_number)
    const duracion =
      episodeForm.duration_minutes === ''
        ? null
        : Number(episodeForm.duration_minutes)

    if (!Number.isInteger(numero) || numero <= 0) {
      setEpisodeError('El número de episodio debe ser un entero positivo.')
      return
    }

    if (
      duracion !== null &&
      (!Number.isInteger(duracion) || duracion <= 0)
    ) {
      setEpisodeError('La duración debe ser un número entero positivo.')
      return
    }

    if (
      episodeForm.status === 'published' &&
      (
        !episodeForm.title.trim() ||
        !episodeForm.publication_date ||
        !duracion
      )
    ) {
      setEpisodeError(
        'Para publicar un episodio debes completar el título, la fecha y una duración positiva.'
      )
      return
    }

    const payload = {
      title: episodeForm.title.trim(),
      episode_number: numero,
      duration_minutes: duracion,
      publication_date: episodeForm.publication_date || null,
      status: episodeForm.status,
    }

    setSaving(true)

    try {
      const endpoint = editingEpisodeId
        ? `/episodes/podcast/${selectedPodcastId}/${editingEpisodeId}`
        : `/episodes/podcast/${selectedPodcastId}`

      await apiFetch(endpoint, {
        method: editingEpisodeId ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })

      await cargarEpisodios(selectedPodcastId)

      setShowEpisodeForm(false)
      setEditingEpisodeId(null)
      setEpisodeForm(EMPTY_EPISODE)
      setEpisodeError('')

      scrollToSection('episodios', 'episodios')
    } catch (error) {
      setEpisodeError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function eliminarEpisodio(id) {
    const confirmar = window.confirm(
      '¿Seguro que deseas eliminar este episodio?'
    )

    if (!confirmar) return

    try {
      await apiFetch(
        `/episodes/podcast/${selectedPodcastId}/${id}`,
        { method: 'DELETE' }
      )

      await cargarEpisodios(selectedPodcastId)
    } catch (error) {
      setEpisodeError(error.message)
    }
  }

  const publishedCount = episodes.filter(
    (episode) => episode.status === 'published'
  ).length

  const draftCount = episodes.filter(
    (episode) => episode.status === 'draft'
  ).length

  return (
    <div className="ps-layout">
      {/* MENÚ LATERAL */}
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
            className={`ps-nav-item ${activeNav === 'podcasts' ? 'active' : ''}`}
            onClick={() => scrollToSection('podcasts', 'podcasts')}
          >
            <Mic size={18} />
            <span>Mis podcasts</span>
          </button>

          <button
            type="button"
            className={`ps-nav-item ${activeNav === 'episodios' ? 'active' : ''}`}
            onClick={() => scrollToSection('episodios', 'episodios')}
          >
            <Headphones size={18} />
            <span>Episodios</span>
          </button>
        </nav>

        <div className="ps-sidebar-footer">
          <button
            type="button"
            className="ps-nav-item logout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* CONTENIDO */}
      <div className="ps-main">
        <header className="ps-topbar">
          <div className="ps-topbar-right">
            <div className="ps-user-pill">
              <div className="ps-avatar">{userInitial}</div>
              <span>Hola, {displayName}</span>
            </div>
          </div>
        </header>

        <main className="ps-content">
          {generalError && (
            <div className="ps-form-error" role="alert">
              {generalError}
              <button
                type="button"
                onClick={() => setGeneralError('')}
              >
                Cerrar
              </button>
            </div>
          )}

          {/* INICIO */}
          <section id="inicio" className="ps-section">
            <div className="ps-hero-banner">
              <div className="ps-hero-text">
                <h1>¡Bienvenida, {displayName}!</h1>
                <p>
                  Organiza tus podcasts, administra tus episodios
                  y comparte tus ideas.
                </p>

                <button
                  type="button"
                  className="ps-btn-primary"
                  onClick={iniciarNuevoPodcast}
                >
                  <Plus size={17} />
                  <span>Crear podcast</span>
                </button>
              </div>

              <div className="ps-hero-visual">
                <Mic size={90} />
              </div>
            </div>

            <div className="ps-kpi-grid">
              <article className="ps-kpi-card">
                <div className="ps-kpi-icon purple">
                  <Mic size={22} />
                </div>
                <div>
                  <span className="ps-kpi-label">Mis podcasts</span>
                  <strong className="ps-kpi-value">
                    {podcasts.length}
                  </strong>
                </div>
              </article>

              <article className="ps-kpi-card">
                <div className="ps-kpi-icon indigo">
                  <FileAudio size={22} />
                </div>
                <div>
                  <span className="ps-kpi-label">Total episodios</span>
                  <strong className="ps-kpi-value">
                    {episodes.length}
                  </strong>
                </div>
              </article>

              <article className="ps-kpi-card">
                <div className="ps-kpi-icon green">
                  <BookOpen size={22} />
                </div>
                <div>
                  <span className="ps-kpi-label">Publicados</span>
                  <strong className="ps-kpi-value">
                    {publishedCount}
                  </strong>
                </div>
              </article>
            </div>

            <div className="ps-home-split">
              <div className="ps-card">
                <div className="ps-card-header">
                  <h3>Resumen de episodios</h3>
                </div>

                <p className="ps-empty-text">
                  {draftCount} episodios en borrador y {publishedCount}{' '}
                  publicados en el podcast seleccionado.
                </p>
              </div>

              <div className="ps-promo-card">
                <div>
                  <h3>PodStudio</h3>
                  <p>Tu espacio para dar voz a tus ideas.</p>
                </div>
                <div className="ps-eq-bars" aria-hidden="true">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <span key={index} />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* PODCASTS */}
          <section id="podcasts" className="ps-section">
            <div className="ps-section-top">
              <h2>Mis podcasts</h2>

              <button
                type="button"
                className="ps-btn-primary"
                onClick={iniciarNuevoPodcast}
              >
                <Plus size={17} />
                <span>Nuevo podcast</span>
              </button>
            </div>

            <div className="ps-card ps-table-card">
              <div className="ps-table-wrap">
                <table className="ps-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Tema</th>
                      <th>Presentador</th>
                      <th>Descripción</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loadingPodcasts ? (
                      <tr>
                        <td colSpan={5} className="ps-table-empty">
                          Cargando podcasts...
                        </td>
                      </tr>
                    ) : podcasts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="ps-table-empty">
                          Todavía no tienes podcasts registrados.
                        </td>
                      </tr>
                    ) : (
                      podcasts.map((podcast) => (
                        <tr key={podcast.id}>
                          <td className="ps-bold-cell">
                            {podcast.name}
                          </td>
                          <td>{podcast.topic || '—'}</td>
                          <td>{podcast.presenter || '—'}</td>
                          <td>{podcast.description || '—'}</td>
                          <td>
                            <div className="ps-actions">
                              <button
                                type="button"
                                className="ps-icon-btn edit"
                                title="Seleccionar podcast"
                                onClick={() =>
                                  setSelectedPodcastId(String(podcast.id))
                                }
                              >
                                <BookOpen size={15} />
                              </button>

                              <button
                                type="button"
                                className="ps-icon-btn edit"
                                title="Editar podcast"
                                onClick={() => editarPodcast(podcast)}
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                type="button"
                                className="ps-icon-btn delete"
                                title="Eliminar podcast"
                                onClick={() => eliminarPodcast(podcast.id)}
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
            </div>
          </section>

          {/* FORMULARIO PODCAST */}
          {showPodcastForm && (
            <section id="formulario-podcast" className="ps-section">
              <div className="ps-card ps-form-card">
                <div className="ps-form-header">
                  <button
                    type="button"
                    className="ps-back-btn"
                    onClick={() => setShowPodcastForm(false)}
                  >
                    <ArrowLeft size={16} />
                    <span>Volver</span>
                  </button>

                  <h2>
                    {editingPodcastId
                      ? 'Editar podcast'
                      : 'Registrar podcast'}
                  </h2>
                </div>

                {podcastError && (
                  <div className="ps-form-error" role="alert">
                    {podcastError}
                  </div>
                )}

                <form onSubmit={guardarPodcast}>
                  <label className="ps-field">
                    <span>Nombre del podcast *</span>
                    <input
                      type="text"
                      maxLength={150}
                      value={podcastForm.name}
                      onChange={(event) =>
                        setPodcastForm({
                          ...podcastForm,
                          name: event.target.value,
                        })
                      }
                      placeholder="Ej: Voces del futuro"
                      required
                    />
                  </label>

                  <label className="ps-field">
                    <span>Tema</span>
                    <input
                      type="text"
                      maxLength={100}
                      value={podcastForm.topic}
                      onChange={(event) =>
                        setPodcastForm({
                          ...podcastForm,
                          topic: event.target.value,
                        })
                      }
                      placeholder="Ej: Tecnología"
                    />
                  </label>

                  <label className="ps-field">
                    <span>Presentador</span>
                    <input
                      type="text"
                      maxLength={150}
                      value={podcastForm.presenter}
                      onChange={(event) =>
                        setPodcastForm({
                          ...podcastForm,
                          presenter: event.target.value,
                        })
                      }
                      placeholder="Nombre del presentador"
                    />
                  </label>

                  <label className="ps-field">
                    <span>Descripción</span>
                    <textarea
                      rows={4}
                      value={podcastForm.description}
                      onChange={(event) =>
                        setPodcastForm({
                          ...podcastForm,
                          description: event.target.value,
                        })
                      }
                      placeholder="Describe de qué trata tu podcast..."
                    />
                  </label>

                  <div className="ps-form-submit-row">
                    <button
                      type="submit"
                      className="ps-btn-primary"
                      disabled={saving}
                    >
                      <Save size={17} />
                      <span>
                        {saving
                          ? 'Guardando...'
                          : editingPodcastId
                            ? 'Actualizar podcast'
                            : 'Guardar podcast'}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="ps-btn-secondary"
                      onClick={() => setShowPodcastForm(false)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}

          {/* EPISODIOS */}
          <section id="episodios" className="ps-section">
            <div className="ps-section-top">
              <h2>Gestión de episodios</h2>

              <button
                type="button"
                className="ps-btn-primary"
                onClick={iniciarNuevoEpisodio}
                disabled={!selectedPodcastId}
              >
                <Plus size={17} />
                <span>Nuevo episodio</span>
              </button>
            </div>

            <div className="ps-card ps-form-card">
              <label className="ps-field">
                <span>Selecciona un podcast para consultar sus episodios</span>
                <select
                  value={selectedPodcastId}
                  onChange={(event) =>
                    setSelectedPodcastId(event.target.value)
                  }
                >
                  <option value="">Selecciona un podcast...</option>
                  {podcasts.map((podcast) => (
                    <option key={podcast.id} value={podcast.id}>
                      {podcast.name}
                    </option>
                  ))}
                </select>
              </label>

              {selectedPodcast && (
                <p className="ps-empty-text">
                  Administrando episodios de:{' '}
                  <strong>{selectedPodcast.name}</strong>
                </p>
              )}
            </div>

            <div className="ps-card ps-table-card">
              <div className="ps-table-wrap">
                <table className="ps-table">
                  <thead>
                    <tr>
                      <th>Número</th>
                      <th>Título</th>
                      <th>Duración</th>
                      <th>Fecha de publicación</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loadingEpisodes ? (
                      <tr>
                        <td colSpan={6} className="ps-table-empty">
                          Cargando episodios...
                        </td>
                      </tr>
                    ) : !selectedPodcastId ? (
                      <tr>
                        <td colSpan={6} className="ps-table-empty">
                          Selecciona un podcast para ver sus episodios.
                        </td>
                      </tr>
                    ) : episodes.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="ps-table-empty">
                          Este podcast todavía no tiene episodios.
                        </td>
                      </tr>
                    ) : (
                      episodes.map((episode) => (
                        <tr key={episode.id}>
                          <td>{episode.episode_number}</td>
                          <td className="ps-bold-cell">
                            {episode.title || 'Sin título'}
                          </td>
                          <td>
                            {episode.duration_minutes
                              ? `${episode.duration_minutes} min`
                              : '—'}
                          </td>
                          <td>
                            {episode.publication_date
                              ? String(episode.publication_date).slice(0, 10)
                              : '—'}
                          </td>
                          <td>
                            <span
                              className={`ps-status-badge ${
                                episode.status === 'published'
                                  ? 'activo'
                                  : 'pendiente'
                              }`}
                            >
                              {episode.status === 'published'
                                ? 'Publicado'
                                : 'Borrador'}
                            </span>
                          </td>
                          <td>
                            <div className="ps-actions">
                              <button
                                type="button"
                                className="ps-icon-btn edit"
                                title="Editar episodio"
                                onClick={() => editarEpisodio(episode)}
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                type="button"
                                className="ps-icon-btn delete"
                                title="Eliminar episodio"
                                onClick={() => eliminarEpisodio(episode.id)}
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
            </div>
          </section>

          {/* FORMULARIO EPISODIO */}
          {showEpisodeForm && (
            <section id="formulario-episodio" className="ps-section">
              <div className="ps-card ps-form-card">
                <div className="ps-form-header">
                  <button
                    type="button"
                    className="ps-back-btn"
                    onClick={() => setShowEpisodeForm(false)}
                  >
                    <ArrowLeft size={16} />
                    <span>Volver</span>
                  </button>

                  <h2>
                    {editingEpisodeId
                      ? 'Editar episodio'
                      : 'Registrar episodio'}
                  </h2>
                </div>

                {episodeError && (
                  <div className="ps-form-error" role="alert">
                    {episodeError}
                  </div>
                )}

                <form onSubmit={guardarEpisodio}>
                  <label className="ps-field">
                    <span>Título del episodio</span>
                    <input
                      type="text"
                      maxLength={200}
                      value={episodeForm.title}
                      onChange={(event) =>
                        setEpisodeForm({
                          ...episodeForm,
                          title: event.target.value,
                        })
                      }
                      placeholder="Ej: El futuro de la inteligencia artificial"
                    />
                  </label>

                  <label className="ps-field">
                    <span>Número de episodio *</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={episodeForm.episode_number}
                      onChange={(event) =>
                        setEpisodeForm({
                          ...episodeForm,
                          episode_number: event.target.value,
                        })
                      }
                      required
                    />
                  </label>

                  <label className="ps-field">
                    <span>Duración en minutos</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={episodeForm.duration_minutes}
                      onChange={(event) =>
                        setEpisodeForm({
                          ...episodeForm,
                          duration_minutes: event.target.value,
                        })
                      }
                      placeholder="Ej: 35"
                    />
                  </label>

                  <label className="ps-field">
                    <span>Fecha de publicación</span>
                    <input
                      type="date"
                      value={episodeForm.publication_date}
                      onChange={(event) =>
                        setEpisodeForm({
                          ...episodeForm,
                          publication_date: event.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="ps-field">
                    <span>Estado del episodio</span>
                    <select
                      value={episodeForm.status}
                      onChange={(event) =>
                        setEpisodeForm({
                          ...episodeForm,
                          status: event.target.value,
                        })
                      }
                    >
                      <option value="draft">Borrador</option>
                      <option value="published">Publicado</option>
                    </select>
                  </label>

                  <p className="ps-empty-text">
                    Para publicar un episodio debes completar el título,
                    la fecha de publicación y una duración positiva.
                  </p>

                  <div className="ps-form-submit-row">
                    <button
                      type="submit"
                      className="ps-btn-primary"
                      disabled={saving}
                    >
                      <Save size={17} />
                      <span>
                        {saving
                          ? 'Guardando...'
                          : editingEpisodeId
                            ? 'Actualizar episodio'
                            : 'Guardar episodio'}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="ps-btn-secondary"
                      onClick={() => setShowEpisodeForm(false)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}

          <div className="ps-form-submit-row">
            <button
              type="button"
              className="ps-btn-secondary"
              onClick={cargarPodcasts}
            >
              <RefreshCw size={16} />
              Actualizar información
            </button>
          </div>
        </main>
      </div>
    </div>
  )
}
