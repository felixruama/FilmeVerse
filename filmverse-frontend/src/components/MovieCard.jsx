import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import './MovieCard.css'

export default function MovieCard({ movie, isFavorite, onFavoriteToggle }) {
  const navigate = useNavigate()
  const { isAuthenticated, openLoginModal } = useAuth()

  const handleFavorite = async (e) => {
    e.stopPropagation()
    if (!isAuthenticated) { openLoginModal(); return }
    try {
      if (isFavorite) {
        await api.delete(`/accounts/favorites/${movie.id}/`)
      } else {
        await api.post(`/accounts/favorites/${movie.id}/`)
      }
      if (onFavoriteToggle) onFavoriteToggle(movie.id)
    } catch (err) {
      console.error('Favorite toggle failed:', err)
    }
  }

  const imdbRating = movie.imdb_rating || '—'

  return (
    <div className="movie-card" onClick={() => navigate(`/filme/${movie.id}`)}>
      <div className="movie-poster">
        {movie.poster_url && movie.poster_url !== 'N/A' ? (
          <img src={movie.poster_url} alt={movie.title} />
        ) : (
          <div className="poster-placeholder">
            <span>&#127909;</span>
            <small>{movie.title}</small>
          </div>
        )}
        <button
          className={`favorite-btn ${isFavorite ? 'favorited' : ''}`}
          onClick={handleFavorite}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isFavorite ? '\u2665' : '\u2661'}
        </button>
      </div>
      <div className="movie-info">
        <h6 className="movie-title">{movie.title}</h6>
        <div className="movie-meta">
          <span className="movie-year">{movie.year}</span>
          <span className="movie-rating text-warning">{imdbRating} &#9733;</span>
        </div>
        <div className="movie-genres">
          {movie.genres?.slice(0, 3).map(g => (
            <span key={g.id} className="genre-tag">{g.name}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
