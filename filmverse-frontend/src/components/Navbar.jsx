import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import './Navbar.css'

export default function Navbar({ toggleHamburger }) {
  const { isAuthenticated, user, profile, logout, openLoginModal } = useAuth()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showSearch, setShowSearch] = useState(false)
  const [showFindFriends, setShowFindFriends] = useState(false)
  const [friendSearch, setFriendSearch] = useState('')
  const [friendResults, setFriendResults] = useState([])
  const [followingSet, setFollowingSet] = useState(new Set())

  useEffect(() => {
    if (!isAuthenticated) return
    api.get('/auth/me/').then(res => {
      const following = res.data.profile?.following || []
      setFollowingSet(new Set(following))
    }).catch((err) => {
      console.error('Failed to load following list:', err)
    })
  }, [isAuthenticated])

  const handleSearch = async (e) => {
    const value = e.target.value
    setSearchQuery(value)
    if (value.length > 1) {
      try {
        const response = await api.get(`/catalog/movies/?search=${encodeURIComponent(value)}`)
        setSearchResults(response.data.slice(0, 5))
        setShowSearch(true)
      } catch (err) {
        console.error('Search failed:', err)
        setSearchResults([])
      }
    } else {
      setSearchResults([])
      setShowSearch(false)
    }
  }

  const handleSelectMovie = (movieId) => {
    setSearchQuery('')
    setShowSearch(false)
    setSearchResults([])
    navigate(`/filme/${movieId}`)
  }

  const handleLogout = async () => {
    await logout()
  }

  const handleFriendSearch = async (e) => {
    const val = e.target.value
    setFriendSearch(val)
    if (val.length > 1) {
      try {
        const res = await api.get(`/accounts/users/?search=${encodeURIComponent(val)}`)
        setFriendResults(res.data.filter(u => u.id !== user?.id))
      } catch (err) {
        console.error('Friend search failed:', err)
        setFriendResults([])
      }
    } else {
      setFriendResults([])
    }
  }

  const handleFollowToggle = async (targetId) => {
    if (!isAuthenticated) { openLoginModal(); return }
    try {
      if (followingSet.has(targetId)) {
        await api.delete(`/accounts/users/${targetId}/follow/`)
        setFollowingSet(prev => { const n = new Set(prev); n.delete(targetId); return n })
      } else {
        await api.post(`/accounts/users/${targetId}/follow/`)
        setFollowingSet(prev => new Set(prev).add(targetId))
      }
    } catch (err) {
      console.error('Follow toggle failed:', err)
    }
  }

  const avatarUrl = profile?.avatar || null

  return (
    <>
      <nav className="navbar navbar-dark bg-dark px-3 fixed-top">
        <div className="d-flex align-items-center gap-3">
          <button className="btn btn-outline-light btn-sm" onClick={toggleHamburger}>
            &#9776;
          </button>
          <Link to="/" className="navbar-brand mb-0 fs-5 fw-bold text-warning">
            Filme Verse
          </Link>
        </div>

        <div className="d-flex align-items-center gap-3 position-relative">
          <Link to="/mensagens" className="btn btn-outline-light btn-sm" title="Messages" onClick={(e) => { if (!isAuthenticated) { e.preventDefault(); openLoginModal() } }}>
            &#128172;
          </Link>
          <button className="btn btn-outline-light btn-sm" onClick={() => isAuthenticated ? setShowFindFriends(true) : openLoginModal()} title="Find Friends">
            &#128101;
          </button>
          <div className="position-relative">
            <input
              type="text"
              className="form-control form-control-sm search-input"
              placeholder="Search movies..."
              value={searchQuery}
              onChange={handleSearch}
              onFocus={() => searchResults.length > 0 && setShowSearch(true)}
              onBlur={() => setTimeout(() => setShowSearch(false), 200)}
            />
            {showSearch && searchResults.length > 0 && (
              <div className="search-dropdown">
                {searchResults.map(movie => (
                  <div
                    key={movie.id}
                    className="search-item"
                    onClick={() => handleSelectMovie(movie.id)}
                  >
                    {movie.poster_url && (
                      <img src={movie.poster_url} alt="" className="search-thumb" />
                    )}
                    <div>
                      <div className="fw-bold small">{movie.title}</div>
                      <div className="text-muted small">{movie.year}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {isAuthenticated && (
            <>
              <Link to="/perfil" className="btn btn-outline-light btn-sm d-flex align-items-center gap-2" title="Profile">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar"
                    className="rounded-circle"
                    width="24"
                    height="24"
                    style={{ objectFit: 'cover' }}
                  />
                ) : (
                  <span>&#128100;</span>
                )}
                {user?.username}
              </Link>
              <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
                Log Out
              </button>
            </>
          )}
          {!isAuthenticated && (
            <Link to="/login" className="btn btn-outline-warning btn-sm">
              Log In
            </Link>
          )}
        </div>
      </nav>

      {showFindFriends && (
        <div className="friend-modal-overlay" onClick={() => setShowFindFriends(false)}>
          <div className="friend-modal" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="text-warning mb-0">Find Friends</h5>
              <button className="btn-close btn-close-white" onClick={() => setShowFindFriends(false)} />
            </div>
            <input
              type="text"
              className="form-control find-friend-input mb-3"
              placeholder="Search by username..."
              value={friendSearch}
              onChange={handleFriendSearch}
            />
            <div className="friend-results">
              {friendResults.length === 0 && friendSearch.length > 1 && (
                <p className="text-muted text-center py-2">No users found</p>
              )}
              {friendResults.map(u => (
                <div key={u.id} className="find-friend-item">
                  <div className="d-flex align-items-center gap-2">
                    {u.avatar ? (
                      <img src={u.avatar} alt="" className="find-friend-avatar" />
                    ) : (
                      <span>&#128100;</span>
                    )}
                    <div>
                      <span
                        className="find-friend-name"
                        onClick={() => { setShowFindFriends(false); navigate(`/perfil/${u.id}`) }}
                      >
                        @{u.username}
                      </span>
                    </div>
                  </div>
                  <button
                    className={`btn btn-sm ${followingSet.has(u.id) ? 'btn-success' : 'btn-outline-warning'}`}
                    onClick={() => handleFollowToggle(u.id)}
                  >
                    {followingSet.has(u.id) ? 'Following' : 'Follow'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
