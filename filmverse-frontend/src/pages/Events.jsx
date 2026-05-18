import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import EventCard from '../components/EventCard'
import './Events.css'

export default function Events() {
  const [events, setEvents] = useState([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const { isAuthenticated, openLoginModal } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (filter === 'mine') params.set('filter', 'mine')
        const res = await api.get(`/events/?${params.toString()}`)
        setEvents(res.data)
      } catch (err) {
        console.error('Failed to load events:', err)
      }
      setLoading(false)
    }
    fetchEvents()
  }, [filter])

  const refreshEvents = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filter === 'mine') params.set('filter', 'mine')
      if (search) params.set('search', search)
      const res = await api.get(`/events/?${params.toString()}`)
      setEvents(res.data)
    } catch (err) {
      console.error('Failed to load events:', err)
    }
    setLoading(false)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    refreshEvents()
  }

  return (
    <div className="events-page">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="events-title">Events</h2>
        <button className="btn btn-warning" onClick={() => isAuthenticated ? navigate('/eventos/criar') : openLoginModal()}>
          + Create Event
        </button>
      </div>

      <form onSubmit={handleSearch} className="mb-3">
        <input
          type="text"
          className="form-control search-events-input"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>

      <div className="event-tabs">
        <button
          className={`event-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Events
        </button>
        <button
          className={`event-tab ${filter === 'mine' ? 'active' : ''}`}
          onClick={() => isAuthenticated ? setFilter('mine') : openLoginModal()}
        >
          Created by Me
        </button>
      </div>

      {loading ? (
        <div className="text-center py-4">
          <div className="spinner-border text-warning" role="status" />
        </div>
      ) : events.length === 0 ? (
        <p className="text-muted text-center py-4">No events found</p>
      ) : (
        <div className="events-list mt-3">
          {events.map(event => (
            <EventCard key={event.id} event={event} onUpdate={refreshEvents} />
          ))}
        </div>
      )}
    </div>
  )
}
