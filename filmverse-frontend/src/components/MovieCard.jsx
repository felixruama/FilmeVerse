import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import './MovieCard.css'

export default function MovieCard({ movie, isFavorite, onFavoriteToggle }) {
  const navigate = useNavigate()
  const { isAuthenticated, openLoginModal } = useAuth()
  const [fav, setFav] = useState(isFavorite)

  useEffect(() => {
    setFav(isFavorite)
  }, [isFavorite])

  const handleFavorite = async (e) => {
    e.stopPropagation()
    if (!isAuthenticated) { openLoginModal(); return }
    try {
      if (fav) {
        await api.delete(`/accounts/favorites/${movie.id}/`)
        setFav(false)
      } else {
        await api.post(`/accounts/favorites/${movie.id}/`)
        setFav(true)
      }
      if (onFavoriteToggle) onFavoriteToggle(movie.id)
    } catch {}
  }

  const imdbRating = movie.imdb_rating || '—'

  return (
    <div className="movie-card" onClick={() => navigate(`/filme/${movie.id}`)}>
      <div className="movie-poster">
        {movie.poster_url && movie.poster_url !== 'N/A' ? (
          <img src={movie.poster_url} alt={movie.title} />
        ) : (
          <div className="poster-placeholder">
            <span>🎬</span>
            <small>{movie.title}</small>
          </div>
        )}
        <button
          className={`favorite-btn ${fav ? 'favorited' : ''}`}
          onClick={handleFavorite}
          title={fav ? 'Remove from favorites' : 'Add to favorites'}
        >
          {fav ? '\u2665' : '\u2661'}
        </button>
      </div>
      <div className="movie-info">
        <h6 className="movie-title">{movie.title}</h6>
        <div className="movie-meta">
          <span className="movie-year">{movie.year}</span>
          <span className="movie-rating text-warning">{imdbRating} ★</span>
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
