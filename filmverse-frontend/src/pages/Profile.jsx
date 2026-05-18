import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import MovieCard from '../components/MovieCard'
import EventCard from '../components/EventCard'
import ReviewCard from '../components/ReviewCard'
import './Profile.css'

export default function Profile() {
  const { user, profile, updateProfile } = useAuth()
  const navigate = useNavigate()
  const [favoriteMovies, setFavoriteMovies] = useState([])
  const [recentReviews, setRecentReviews] = useState([])
  const [watchedMovies, setWatchedMovies] = useState([])
  const [myEvents, setMyEvents] = useState([])
  const [bio, setBio] = useState(profile?.bio || '')
  const [editing, setEditing] = useState(false)
  const [avatarFile, setAvatarFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showFollowModal, setShowFollowModal] = useState(false)
  const [followModalType, setFollowModalType] = useState('')
  const [followModalUsers, setFollowModalUsers] = useState([])

  useEffect(() => {
    if (!user) return
    const loadData = async () => {
      setLoading(true)
      try {
        const [reviewsRes, meRes, watchedRes, eventsRes] = await Promise.all([
          api.get('/accounts/me/reviews/'),
          api.get('/auth/me/'),
          api.get('/accounts/me/watched/'),
          api.get('/events/?filter=mine'),
        ])

        setRecentReviews(reviewsRes.data.slice(0, 5))

        const favIds = meRes.data.profile?.favorite_movies || []
        if (favIds.length > 0) {
          const moviesRes = await api.get('/catalog/movies/')
          setFavoriteMovies(moviesRes.data.filter(m => favIds.includes(m.id)))
        } else {
          setFavoriteMovies([])
        }

        setWatchedMovies(watchedRes.data.slice(0, 10))
        setMyEvents(eventsRes.data)
      } catch (err) {
        console.error('Failed to load profile data:', err)
      }
      setLoading(false)
    }
    loadData()
  }, [user])

  const refreshData = async () => {
    setLoading(true)
    try {
      const [reviewsRes, meRes, watchedRes, eventsRes] = await Promise.all([
        api.get('/accounts/me/reviews/'),
        api.get('/auth/me/'),
        api.get('/accounts/me/watched/'),
        api.get('/events/?filter=mine'),
      ])

      setRecentReviews(reviewsRes.data.slice(0, 5))

      const favIds = meRes.data.profile?.favorite_movies || []
      if (favIds.length > 0) {
        const moviesRes = await api.get('/catalog/movies/')
        setFavoriteMovies(moviesRes.data.filter(m => favIds.includes(m.id)))
      } else {
        setFavoriteMovies([])
      }

      setWatchedMovies(watchedRes.data.slice(0, 10))
      setMyEvents(eventsRes.data)
    } catch (err) {
      console.error('Failed to refresh profile data:', err)
    }
    setLoading(false)
  }

  const handleSaveProfile = async () => {
    const formData = new FormData()
    formData.append('bio', bio)
    if (avatarFile) {
      formData.append('avatar', avatarFile)
    }
    try {
      await api.put('/auth/me/', formData)
      const meRes = await api.get('/auth/me/')
      updateProfile(meRes.data.profile)
      setEditing(false)
      setAvatarFile(null)
    } catch (err) {
      console.error('Failed to save profile:', err)
      alert('Failed to save profile. Please try again.')
    }
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setAvatarFile(file)
    }
  }

  const handleFavoriteToggle = () => {
    refreshData()
  }

  const openFollowModal = async (type) => {
    setFollowModalType(type)
    try {
      const res = await api.get(`/accounts/users/${user.id}/${type}/`)
      setFollowModalUsers(res.data)
    } catch (err) {
      console.error('Failed to load follow list:', err)
      setFollowModalUsers([])
    }
    setShowFollowModal(true)
  }

  const startEditing = () => {
    setBio(profile?.bio || '')
    setEditing(true)
  }

  if (!user || !profile) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-warning" role="status" />
      </div>
    )
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar-section">
          <div className="profile-avatar-lg">
            {profile.avatar ? (
              <img src={profile.avatar} alt="Avatar" />
            ) : (
              <div className="avatar-placeholder-lg">&#128100;</div>
            )}
          </div>
          {editing && (
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="mt-2"
              style={{ color: '#fff' }}
            />
          )}
        </div>
        <div className="profile-stats">
          <h2 className="profile-username">{user.username}</h2>
          <div className="profile-stats-grid">
            <div className="profile-stat">
              <span className="stat-number">{profile.movies_watched || 0}</span>
              <span className="stat-label">Movies Watched</span>
            </div>
            <div className="profile-stat">
              <span className="stat-number">{myEvents.length}</span>
              <span className="stat-label">Events</span>
            </div>
            <div className="profile-stat clickable" onClick={() => openFollowModal('following')}>
              <span className="stat-number">{profile.following_count || 0}</span>
              <span className="stat-label">Following</span>
            </div>
            <div className="profile-stat clickable" onClick={() => openFollowModal('followers')}>
              <span className="stat-number">{profile.followers_count || 0}</span>
              <span className="stat-label">Followers</span>
            </div>
          </div>

          {editing ? (
            <div className="mt-2">
              <textarea
                className="form-control profile-bio-input"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                placeholder="Write a short bio..."
              />
              <div className="mt-2 d-flex gap-2">
                <button className="btn btn-warning btn-sm" onClick={handleSaveProfile}>
                  Save
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="profile-bio-section">
              {profile.bio ? (
                <p className="profile-bio">{profile.bio}</p>
              ) : (
                <p className="profile-bio-empty">No bio yet</p>
              )}
              <button className="btn btn-outline-light btn-sm" onClick={startEditing}>
                Edit Profile
              </button>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-4">
          <div className="spinner-border text-warning" role="status" />
        </div>
      ) : (
        <>
          {favoriteMovies.length > 0 && (
            <section className="profile-section mt-4">
              <h3 className="section-subtitle">Favorite Movies</h3>
              <div className="movie-scroll">
                {favoriteMovies.map(movie => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    isFavorite={true}
                    onFavoriteToggle={handleFavoriteToggle}
                  />
                ))}
              </div>
            </section>
          )}

          {watchedMovies.length > 0 && (
            <section className="profile-section mt-4">
              <h3 className="section-subtitle">Watched Movies</h3>
              <div className="movie-scroll">
                {watchedMovies.map(movie => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    isFavorite={favoriteMovies.some(f => f.id === movie.id)}
                    onFavoriteToggle={handleFavoriteToggle}
                  />
                ))}
              </div>
            </section>
          )}

          {recentReviews.length > 0 && (
            <section className="profile-section mt-4">
              <h3 className="section-subtitle">Recently Watched</h3>
              <div className="reviews-list">
                {recentReviews.map(review => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            </section>
          )}

          {myEvents.length > 0 && (
            <section className="profile-section mt-4">
              <h3 className="section-subtitle">My Events</h3>
              {myEvents.slice(0, 5).map(event => (
                <EventCard key={event.id} event={event} onUpdate={refreshData} />
              ))}
            </section>
          )}

          {favoriteMovies.length === 0 && watchedMovies.length === 0 && recentReviews.length === 0 && myEvents.length === 0 && (
            <p className="text-muted text-center py-5">
              Your profile is ready. Start by reviewing movies or creating events!
            </p>
          )}
        </>
      )}

      {showFollowModal && (
        <div className="follow-modal-overlay" onClick={() => setShowFollowModal(false)}>
          <div className="follow-modal" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="text-warning mb-0">
                {followModalType === 'following' ? 'Following' : 'Followers'}
              </h5>
              <button className="btn-close btn-close-white" onClick={() => setShowFollowModal(false)} />
            </div>
            {followModalUsers.length === 0 ? (
              <p className="text-muted text-center py-3">
                {followModalType === 'following' ? 'Not following anyone yet' : 'No followers yet'}
              </p>
            ) : (
              <div className="follow-modal-list">
                {followModalUsers.map(u => (
                  <div key={u.id} className="follow-modal-item">
                    <div className="d-flex align-items-center gap-2">
                      {u.avatar ? (
                        <img src={u.avatar} alt="" className="follow-modal-avatar" />
                      ) : (
                        <span>&#128100;</span>
                      )}
                      <span
                        className="follow-modal-name"
                        onClick={() => { setShowFollowModal(false); navigate(`/perfil/${u.id}`) }}
                      >
                        @{u.username}
                      </span>
                    </div>
                    <button
                      className="btn btn-sm btn-outline-light"
                      onClick={() => { setShowFollowModal(false); navigate(`/perfil/${u.id}`) }}
                    >
                      Profile
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
