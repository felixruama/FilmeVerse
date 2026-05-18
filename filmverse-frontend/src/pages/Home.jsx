import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import MovieCard from '../components/MovieCard'
import './Home.css'

export default function Home() {
  const [newMovies, setNewMovies] = useState([])
  const [trendingMovies, setTrendingMovies] = useState([])
  const [genres, setGenres] = useState([])
  const [selectedGenre, setSelectedGenre] = useState(null)
  const [favoriteIds, setFavoriteIds] = useState(new Set())
  const [recentReviews, setRecentReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const res = await api.get('/catalog/genres/')
        setGenres(res.data)
      } catch (err) {
        console.error('Failed to load genres:', err)
      }
    }
    fetchGenres()
  }, [])

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        let base = '/catalog/movies/?'
        if (selectedGenre) base += `genre=${selectedGenre}&`

        const [newRes, trendingRes] = await Promise.all([
          api.get(base + 'sort=-created_at'),
          api.get(base + 'sort=-review_count'),
        ])

        setNewMovies(newRes.data)
        setTrendingMovies(trendingRes.data)
      } catch (err) {
        console.error('Failed to load movies:', err)
      }
      setLoading(false)
    }
    fetchAll()
  }, [selectedGenre])

  useEffect(() => {
    if (!isAuthenticated) return
    const fetchFavorites = async () => {
      try {
        const meRes = await api.get('/auth/me/')
        const favIds = meRes.data.profile?.favorite_movies || []
        setFavoriteIds(new Set(favIds))
      } catch (err) {
        console.error('Failed to load favorites:', err)
      }
    }
    fetchFavorites()
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated) return
    const fetchFriendsActivity = async () => {
      try {
        const res = await api.get('/accounts/followers/reviews/')
        setRecentReviews(res.data.slice(0, 8))
      } catch (err) {
        console.error('Failed to load friends activity:', err)
      }
    }
    fetchFriendsActivity()
  }, [isAuthenticated])

  const handleFavoriteToggle = (movieId) => {
    setFavoriteIds(prev => {
      const next = new Set(prev)
      if (next.has(movieId)) next.delete(movieId)
      else next.add(movieId)
      return next
    })
  }

  const genreMovies = useMemo(() => {
    const all = [...newMovies, ...trendingMovies]
    const seen = new Set()
    return all.filter(m => {
      if (seen.has(m.id)) return false
      seen.add(m.id)
      return true
    })
  }, [newMovies, trendingMovies])

  const renderCarousel = (title, movies) => {
    if (loading) return null
    if (movies.length === 0) return null
    return (
      <section className="home-section">
        <h2 className="section-title">{title}</h2>
        <div className="movie-scroll">
          {movies.map(movie => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isFavorite={favoriteIds.has(movie.id)}
              onFavoriteToggle={handleFavoriteToggle}
            />
          ))}
        </div>
      </section>
    )
  }

  return (
    <div className="home-page">
      <div className="section-header">
        <h2 className="section-title">Browse Movies</h2>
        <button className="btn btn-outline-warning btn-sm" onClick={() => navigate('/eventos')}>
          Events
        </button>
      </div>

      {genres.length > 0 && (
        <div className="genre-filter">
          {genres.map(genre => (
            <button
              key={genre.id}
              className={`genre-chip ${selectedGenre === genre.id ? 'active' : ''}`}
              onClick={() => setSelectedGenre(selectedGenre === genre.id ? null : genre.id)}
            >
              {genre.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-warning" role="status" />
        </div>
      ) : selectedGenre ? (
        <section className="home-section">
          <h2 className="section-title">
            Genre: {genres.find(g => g.id === selectedGenre)?.name || 'Filtered'}
          </h2>
          <div className="movie-scroll">
            {genreMovies.map(movie => (
              <MovieCard
                key={movie.id}
                movie={movie}
                isFavorite={favoriteIds.has(movie.id)}
                onFavoriteToggle={handleFavoriteToggle}
              />
            ))}
          </div>
        </section>
      ) : (
        <>
          {renderCarousel('New Movies', newMovies)}
          {renderCarousel('Trending Movies', trendingMovies)}
          {newMovies.length === 0 && trendingMovies.length === 0 && (
            <p className="text-muted text-center py-4">
              No movies found{selectedGenre ? ' for this genre' : ''}.
            </p>
          )}
        </>
      )}

      {recentReviews.length > 0 && (
        <section className="home-section">
          <h2 className="section-title">Friends' Activity</h2>
          <div className="activity-feed">
            {recentReviews.map((review, i) => (
              <div key={i} className="activity-item" onClick={() => navigate(`/filme/${review.movie}`)}>
                <span className="activity-user">@{review.user_username}</span>
                <span className="activity-action">reviewed</span>
                <span className="activity-rating">
                  {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                </span>
                {review.comment && (
                  <p className="activity-comment">{review.comment.slice(0, 100)}{review.comment.length > 100 ? '...' : ''}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
