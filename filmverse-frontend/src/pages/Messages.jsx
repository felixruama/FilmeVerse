import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import ChatList from '../components/ChatList'
import './Messages.css'

export default function Messages() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchUsers, setSearchUsers] = useState('')
  const [userSearchResults, setUserSearchResults] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const res = await api.get('/messages/')
        setConversations(res.data)
      } catch (err) {
        console.error('Failed to load conversations:', err)
      }
      setLoading(false)
    }
    loadConversations()
  }, [])

  const handleUserSearch = async (e) => {
    const value = e.target.value
    setSearchUsers(value)
    if (value.length > 1) {
      try {
        const res = await api.get(`/accounts/friends/?search=${encodeURIComponent(value)}`)
        setUserSearchResults(res.data)
      } catch (err) {
        console.error('User search failed:', err)
        setUserSearchResults([])
      }
    } else {
      setUserSearchResults([])
    }
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-warning" role="status" />
      </div>
    )
  }

  return (
    <div className="messages-page">
      <h2 className="messages-title">Messages</h2>
      <div className="mb-3 position-relative">
        <input
          type="text"
          className="form-control search-messages-input"
          placeholder="Search friends..."
          value={searchUsers}
          onChange={handleUserSearch}
        />
        {userSearchResults.length > 0 && (
          <div className="user-search-dropdown">
            {userSearchResults.map(u => (
              <div
                key={u.id}
                className="user-search-item"
                onClick={() => navigate(`/mensagens/${u.id}`)}
              >
                {u.avatar ? (
                  <img src={u.avatar} alt="" className="search-avatar" />
                ) : (
                  <span>&#128100;</span>
                )}
                <span>{u.username}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <ChatList conversations={conversations} />
      {conversations.length === 0 && (
        <p className="text-muted text-center py-4">No messages yet. Search for a user to start a conversation.</p>
      )}
    </div>
  )
}
