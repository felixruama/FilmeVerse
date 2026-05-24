import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import moment from 'moment'

export default function EventDetail() {
  const location = useLocation()
  const id = parseInt(location.pathname.split('/')[2])
  const navigate = useNavigate()
  const { user, isAuthenticated, openLoginModal } = useAuth()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.get(`/events/${id}/`)
        setEvent(res.data)
      } catch (err) {
        console.error('Failed to load event:', err)
        navigate('/eventos')
      }
      setLoading(false)
    }
    fetchEvent()
  }, [id, navigate])

  const refreshEvent = async () => {
    try {
      const res = await api.get(`/events/${id}/`)
      setEvent(res.data)
    } catch (err) {
      console.error('Failed to refresh event:', err)
    }
  }

  const handleRsvp = async () => {
    if (!isAuthenticated) { openLoginModal(); return }
    try {
      if (event.is_attending) {
        await api.delete(`/events/${id}/rsvp/`)
      } else {
        await api.post(`/events/${id}/rsvp/`)
      }
      refreshEvent()
    } catch (err) {
      console.error('RSVP failed:', err)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this event?')) return
    try {
      await api.delete(`/events/${id}/`)
      navigate('/eventos')
    } catch (err) {
      console.error('Failed to delete event:', err)
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-warning" role="status" />
      </div>
    )
  }

  if (!event) return null

  const isOwner = user?.id === event.creator

  return (
    <div className="event-detail-page">
      <h2 className="event-detail-title">{event.title}</h2>

      <div className="row g-4">
        {/* Left column: event details */}
        <div className="col-md-8">
          <div className="event-detail-card">
            <div className="event-detail-row">
              <span className="event-detail-label">Date & Time</span>
              <span className="event-detail-value">
                {event.date_time ? moment(event.date_time).format('DD/MM/YYYY HH:mm') : ''}
              </span>
            </div>
            {event.movie_title && (
              <div className="event-detail-row">
                <span className="event-detail-label">Movie</span>
                <span
                  className="event-detail-value event-movie-link"
                  onClick={() => navigate(`/filme/${event.movie}`)}
                >
                  {event.movie_title}
                </span>
              </div>
            )}
            {event.location && (
              <div className="event-detail-row">
                <span className="event-detail-label">Location</span>
                <span className="event-detail-value">{event.location}</span>
              </div>
            )}
            <div className="event-detail-row">
              <span className="event-detail-label">Visibility</span>
              <span className="event-detail-value">
                {event.is_private ? 'Private' : 'Public'}
              </span>
            </div>
            <div className="event-detail-row">
              <span className="event-detail-label">Created by</span>
              <span
                className="event-detail-value event-movie-link"
                onClick={() => navigate(`/perfil/${event.creator}`)}
              >
                {event.creator_username}
              </span>
            </div>
            {event.description && (
              <div className="event-detail-description">
                <span className="event-detail-label">Description</span>
                <p className="mt-1" style={{ color: '#ccc' }}>{event.description}</p>
              </div>
            )}
          </div>

          <div className="event-detail-actions mt-3">
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <span className="attendee-count">
                {event.attendee_count} confirmed
              </span>
              <button
                className={`btn ${event.is_attending ? 'btn-success' : 'btn-warning'}`}
                onClick={handleRsvp}
              >
                {event.is_attending ? 'Cancel' : 'Confirm'}
              </button>
              {isOwner && (
                <button className="btn btn-outline-danger" onClick={handleDelete}>
                  Delete
                </button>
              )}
            </div>
          </div>

          {event.attendees_list && event.attendees_list.length > 0 && (
            <div className="event-detail-card mt-3">
              <h5 className="text-warning mb-2">People attending</h5>
              <div className="attendees-grid">
                {event.attendees_list.map(attendee => (
                  <div
                    key={attendee.id}
                    className="attendee-chip"
                    onClick={() => navigate(`/perfil/${attendee.id}`)}
                  >
                    <div className="attendee-avatar-sm">
                      {attendee.avatar ? (
                        <img src={attendee.avatar} alt="" />
                      ) : (
                        <span>&#128100;</span>
                      )}
                    </div>
                    <span className="attendee-username">@{attendee.username}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column: movie poster (outside event card) */}
        {event.movie_poster && (
          <div className="col-md-4">
            <div className="event-detail-poster">
              <img
                src={event.movie_poster}
                alt={event.movie_title || 'Movie poster'}
                className="img-fluid rounded shadow"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
