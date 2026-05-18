import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../api/axios'
import './CreateEvent.css'

export default function CreateEvent() {
  const navigate = useNavigate()
  const location = useLocation()
  const preselectedMovieId = location.state?.movieId

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dateTime, setDateTime] = useState('')
  const [locationField, setLocationField] = useState('')
  const [movieId, setMovieId] = useState(preselectedMovieId || '')
  const [isPrivate, setIsPrivate] = useState(false)
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await api.get('/catalog/movies/')
        setMovies(res.data)
      } catch (err) {
        console.error('Failed to load movies:', err)
      }
    }
    fetchMovies()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/events/', {
        title,
        description,
        date_time: dateTime,
        location: locationField,
        movie: movieId || null,
        is_private: isPrivate
      })
      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
        navigate('/eventos')
      }, 1500)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-event-page">
      <h2 className="events-title">Create Event</h2>
      <form onSubmit={handleSubmit} className="create-event-form">
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <div className="mb-3">
          <label className="form-label" style={{ color: '#ccc' }}>Event Name</label>
          <input
            type="text"
            className="form-control event-form-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" style={{ color: '#ccc' }}>Movie</label>
          <select
            className="form-select event-form-input"
            value={movieId}
            onChange={(e) => setMovieId(e.target.value)}
          >
            <option value="">No specific movie</option>
            {movies.map(m => (
              <option key={m.id} value={m.id}>{m.title} ({m.year})</option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label" style={{ color: '#ccc' }}>Date & Time</label>
          <input
            type="datetime-local"
            className="form-control event-form-input"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" style={{ color: '#ccc' }}>Location</label>
          <input
            type="text"
            className="form-control event-form-input"
            value={locationField}
            onChange={(e) => setLocationField(e.target.value)}
            placeholder="Cinema Nimas, Cinemateca..."
          />
        </div>
        <div className="mb-3">
          <label className="form-label" style={{ color: '#ccc' }}>Description</label>
          <textarea
            className="form-control event-form-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>
        <div className="mb-3 form-check">
          <input
            type="checkbox"
            className="form-check-input"
            id="privateEvent"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
          />
          <label className="form-check-label" style={{ color: '#ccc' }} htmlFor="privateEvent">
            Private event (only friends)
          </label>
        </div>
        <button type="submit" className="btn btn-warning fw-bold" disabled={loading}>
          {loading ? 'Creating...' : 'Create'}
        </button>
      </form>

      {showSuccess && (
        <div className="success-modal">
          <div className="success-content">
            <h3 className="text-warning">Event Created!</h3>
            <p className="text-muted">Your event has been created successfully.</p>
          </div>
        </div>
      )}
    </div>
  )
}
