import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import StarRating from '../components/StarRating'
import ReviewCard from '../components/ReviewCard'
import EventCard from '../components/EventCard'
import './MovieDetail.css'

export default function MovieDetail() {
  const location = useLocation()
  const id = parseInt(location.pathname.split('/')[2])
  const { isAuthenticated, openLoginModal } = useAuth()
  const navigate = useNavigate()

  const [movie, setMovie] = useState(null)
  const [reviews, setReviews] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [isFav, setIsFav] = useState(false)
  const [isWatched, setIsWatched] = useState(false)

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const res = await api.get(`/catalog/movies/${id}/`)
        setMovie(res.data)
      } catch {
        navigate('/')
        return
      }
      setLoading(false)
    }
    fetchMovie()
  }, [id, navigate])

  useEffect(() => {
    if (!movie) return
    const fetchExtras = async () => {
      try {
        const reviewsRes = await api.get(`/catalog/movies/${id}/reviews/`)
        setReviews(reviewsRes.data)
      } catch (err) {
        console.error('Failed to load reviews:', err)
      }
      try {
        const eventsRes = await api.get(`/events/?search=${encodeURIComponent(movie.title)}`)
        setEvents(eventsRes.data.filter(e => e.movie === movie.id))
      } catch (err) {
        console.error('Failed to load events:', err)
      }
    }
    fetchExtras()
  }, [movie, id])

  useEffect(() => {
    if (!isAuthenticated) return
    const checkState = async () => {
      try {
        const res = await api.get('/auth/me/')
        const favs = res.data.profile?.favorite_movies || []
        setIsFav(favs.includes(movie?.id))
        const watched = res.data.profile?.watched_movies || []
        setIsWatched(watched.includes(movie?.id))
      } catch (err) {
        console.error('Failed to check favorite state:', err)
      }
    }
    if (movie) checkState()
  }, [movie, isAuthenticated])

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) { openLoginModal(); return }
    setError('')
    setSubmitting(true)
    try {
      const res = await api.post(`/catalog/movies/${id}/reviews/`, {
        rating: reviewRating,
        comment: reviewComment
      })
      setReviews(prev => [res.data, ...prev])
      setReviewRating(0)
      setReviewComment('')
      setIsWatched(true)
      const movieRes = await api.get(`/catalog/movies/${id}/`)
      setMovie(movieRes.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  const handleFavoriteToggle = async () => {
    if (!isAuthenticated) { openLoginModal(); return }
    try {
      if (isFav) {
        await api.delete(`/accounts/favorites/${id}/`)
      } else {
        await api.post(`/accounts/favorites/${id}/`)
        if (!isWatched) {
          await api.post(`/accounts/watched/${id}/`)
          setIsWatched(true)
        }
      }
      setIsFav(!isFav)
    } catch (err) {
      console.error('Favorite toggle failed:', err)
    }
  }

  const handleWatchedToggle = async () => {
    if (!isAuthenticated) { openLoginModal(); return }
    try {
      if (isWatched) {
        await api.delete(`/accounts/watched/${id}/`)
      } else {
        await api.post(`/accounts/watched/${id}/`)
      }
      setIsWatched(!isWatched)
    } catch (err) {
      console.error('Watched toggle failed:', err)
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-warning" role="status" />
      </div>
    )
  }

  if (!movie) return null

  const imdbRating = movie.imdb_rating || movie.average_rating || 0

  return (
    <div className="movie-detail-page">
      <div className="movie-hero">
        <div className="movie-poster-lg">
          {movie.poster_url && movie.poster_url !== 'N/A' ? (
            <img src={movie.poster_url} alt={movie.title} />
          ) : (
            <div className="poster-placeholder-lg">🎬</div>
          )}
        </div>
        <div className="movie-main-info">
          <h1 className="movie-detail-title">{movie.title}</h1>
          <div className="movie-detail-meta">
            <span className="movie-detail-year">{movie.year}</span>
            <span className="movie-imdb-rating">
              <span className="imdb-star">★</span>
              <span className="imdb-value">{imdbRating}</span>
              <span className="imdb-max">/10</span>
            </span>
            <span className="review-count">({movie.review_count} reviews)</span>
          </div>
          <div className="movie-genre-list">
            {movie.genres?.map(g => (
              <span key={g.id} className="genre-pill">{g.name}</span>
            ))}
          </div>
          {movie.runtime && (
            <p className="movie-runtime">Duration: {movie.runtime}</p>
          )}
          {movie.director && (
            <p className="movie-director">Director: {movie.director}</p>
          )}
          <p className="movie-plot">{movie.plot}</p>

          <div className="d-flex gap-2 mt-2 flex-wrap">
            <button
              className={`btn ${isFav ? 'btn-danger' : 'btn-outline-warning'}`}
              onClick={handleFavoriteToggle}
            >
              {isFav ? '♥ Favorites' : '♡ Add to Favorites'}
            </button>
            <button
              className={`btn ${isWatched ? 'btn-success' : 'btn-outline-light'}`}
              onClick={handleWatchedToggle}
            >
              {isWatched ? '✓ Watched' : 'Mark as Watched'}
            </button>
          </div>
        </div>
      </div>

      {movie.actors?.length > 0 && (
        <div className="movie-actors mt-4">
          <h3 className="section-subtitle">Cast</h3>
          <div className="actor-scroll">
            {movie.actors.map(actor => (
              <div key={actor.id} className="actor-chip">
                {actor.name}
              </div>
            ))}
          </div>
        </div>
      )}

      <section className="review-section mt-4">
        <h3 className="section-subtitle">Reviews ({reviews.length})</h3>

        <form onSubmit={handleReviewSubmit} className="review-form">
            {error && <div className="alert alert-danger py-2">{error}</div>}
            <div className="mb-2">
              <label className="form-label" style={{ color: '#ccc' }}>Your Rating</label>
              <StarRating rating={reviewRating} onChange={setReviewRating} />
            </div>
            <textarea
              className="form-control comment-input"
              placeholder="Write your review..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={3}
            />
            <button
              type="submit"
              className="btn btn-warning mt-2"
              disabled={submitting || reviewRating === 0}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>

        <div className="reviews-list mt-3">
          {reviews.length === 0 && (
            <p className="text-muted">No reviews yet. Be the first!</p>
          )}
          {reviews.map(review => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </section>

      {events.length > 0 && (
        <section className="events-section mt-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="section-subtitle mb-0">Upcoming Events</h3>
            <button
              className="btn btn-outline-warning btn-sm"
              onClick={() => navigate('/eventos/criar', { state: { movieId: movie.id } })}
            >
              + Create Event
            </button>
          </div>
          {events.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </section>
      )}
    </div>
  )
}
