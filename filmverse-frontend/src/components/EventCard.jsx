import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import moment from 'moment'
import './EventCard.css'

export default function EventCard({ event, onUpdate }) {
  const navigate = useNavigate()
  const { isAuthenticated, openLoginModal } = useAuth()

  const handleRsvp = async (e) => {
    e.stopPropagation()
    if (!isAuthenticated) { openLoginModal(); return }
    try {
      if (event.is_attending) {
        await api.delete(`/events/${event.id}/rsvp/`)
      } else {
        await api.post(`/events/${event.id}/rsvp/`)
      }
      if (onUpdate) onUpdate()
    } catch (err) {
      console.error('RSVP failed:', err)
    }
  }

  return (
    <div className="event-card" onClick={() => navigate(`/eventos/${event.id}`)}>
      <div className="event-card-top">
        <h6 className="event-title">{event.title}</h6>
        {event.movie_title && (
          <span className="event-movie">{event.movie_title}</span>
        )}
      </div>
      <div className="event-details">
        <span className="event-datetime">
          {moment(event.date_time).format('DD/MM/YYYY HH:mm')}
        </span>
        {event.location && (
          <span className="event-location">{event.location}</span>
        )}
      </div>
      <div className="event-actions">
        <span className="event-attendees">
          {event.attendee_count} attending
        </span>
        <div className="event-buttons">
          <button
            className={`btn btn-sm ${event.is_attending ? 'btn-success' : 'btn-outline-light'}`}
            onClick={handleRsvp}
          >
            {event.is_attending ? '✓ Confirmed' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}
