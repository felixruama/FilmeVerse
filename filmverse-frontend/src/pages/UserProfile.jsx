import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import MovieCard from '../components/MovieCard'
import './Profile.css'

export default function UserProfile() {
  const location = useLocation()
  const id = parseInt(location.pathname.split('/')[2])
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()
  const [userData, setUserData] = useState(null)
  const [profileData, setProfileData] = useState(null)
  const [isFollowing, setIsFollowing] = useState(false)
  const [favoriteMovies, setFavoriteMovies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await api.get(`/accounts/users/${id}/`)
        setUserData(res.data.user)
        setProfileData(res.data.profile)

        if (currentUser && currentUser.id !== parseInt(id)) {
          const meRes = await api.get('/auth/me/')
          const following = meRes.data.profile?.following || []
          setIsFollowing(following.includes(parseInt(id)))
        }

        const favIds = res.data.profile?.favorite_movies || []
        if (favIds.length > 0) {
          const moviesRes = await api.get('/catalog/movies/')
          setFavoriteMovies(moviesRes.data.filter(m => favIds.includes(m.id)))
        }
      } catch (err) {
        console.error('Failed to load user profile:', err)
        navigate('/')
      }
      setLoading(false)
    }
    loadUser()
  }, [id, currentUser, navigate])

  const refreshUser = async () => {
    try {
      const res = await api.get(`/accounts/users/${id}/`)
      setUserData(res.data.user)
      setProfileData(res.data.profile)

      if (currentUser && currentUser.id !== parseInt(id)) {
        const meRes = await api.get('/auth/me/')
        const following = meRes.data.profile?.following || []
        setIsFollowing(following.includes(parseInt(id)))
      }

      const favIds = res.data.profile?.favorite_movies || []
      if (favIds.length > 0) {
        const moviesRes = await api.get('/catalog/movies/')
        setFavoriteMovies(moviesRes.data.filter(m => favIds.includes(m.id)))
      }
    } catch (err) {
      console.error('Failed to refresh user profile:', err)
    }
  }

  const handleFollow = async () => {
    if (!currentUser) return navigate('/login')
    try {
      if (isFollowing) {
        await api.delete(`/accounts/users/${id}/follow/`)
      } else {
        await api.post(`/accounts/users/${id}/follow/`)
      }
      setIsFollowing(!isFollowing)
      refreshUser()
    } catch (err) {
      console.error('Follow action failed:', err)
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-warning" role="status" />
      </div>
    )
  }

  if (!userData || !profileData) return null

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar-section">
          <div className="profile-avatar-lg">
            {profileData.avatar ? (
              <img src={profileData.avatar} alt="Avatar" />
            ) : (
              <div className="avatar-placeholder-lg">&#128100;</div>
            )}
          </div>
        </div>
        <div className="profile-stats">
          <h2 className="profile-username">{userData.username}</h2>
          <div className="profile-stats-grid">
            <div className="profile-stat">
              <span className="stat-number">{profileData.movies_watched || 0}</span>
              <span className="stat-label">Movies Watched</span>
            </div>
            <div className="profile-stat">
              <span className="stat-number">{profileData.following_count || 0}</span>
              <span className="stat-label">Following</span>
            </div>
            <div className="profile-stat">
              <span className="stat-number">{profileData.followers_count || 0}</span>
              <span className="stat-label">Followers</span>
            </div>
          </div>
          {profileData.bio && (
            <p className="profile-bio">{profileData.bio}</p>
          )}
          {currentUser && currentUser.id !== userData.id && (
            <div className="d-flex gap-2 mt-2">
              <button
                className={`btn ${isFollowing ? 'btn-success' : 'btn-warning'}`}
                onClick={handleFollow}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          )}
        </div>
      </div>

      {favoriteMovies.length > 0 && (
        <section className="profile-section mt-4">
          <h3 className="section-subtitle">Favorite Movies</h3>
          <div className="movie-scroll">
            {favoriteMovies.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
