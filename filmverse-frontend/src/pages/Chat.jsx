import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import ChatList from '../components/ChatList'
import MessageBubble from '../components/MessageBubble'
import './Chat.css'

export default function Chat() {
  const location = useLocation()
  const userIdNum = parseInt(location.pathname.split('/')[2])
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [conversations, setConversations] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [otherUser, setOtherUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const res = await api.get('/messages/')
        setConversations(res.data)
      } catch (err) {
        console.error('Failed to load conversations:', err)
      }
    }

    const loadMessages = async () => {
      try {
        const res = await api.get(`/messages/${userIdNum}/`)
        setMessages(res.data)
      } catch (err) {
        console.error('Failed to load messages:', err)
      }
      setLoading(false)
    }

    loadConversations()
    loadMessages()
  }, [userIdNum])

  useEffect(() => {
    setTimeout(() => {
      document.getElementById('messages-end')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }, [messages])

  useEffect(() => {
    const loadOtherUser = async () => {
      try {
        const res = await api.get(`/accounts/users/${userIdNum}/`)
        setOtherUser(res.data.user)
      } catch (err) {
        console.error('Failed to load other user:', err)
      }
    }
    loadOtherUser()
  }, [userIdNum])

  const refreshConversations = async () => {
    try {
      const res = await api.get('/messages/')
      setConversations(res.data)
    } catch (err) {
      console.error('Failed to refresh conversations:', err)
    }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!newMessage.trim()) return
    try {
      const res = await api.post(`/messages/${userIdNum}/`, { content: newMessage })
      setMessages(prev => [...prev, res.data])
      setNewMessage('')
      refreshConversations()
    } catch (err) {
      console.error('Failed to send message:', err)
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
    <div className="chat-page">
      <div className="chat-sidebar">
        <ChatList conversations={conversations} activeUserId={userIdNum} />
      </div>
      <div className="chat-main">
        <div className="chat-header">
          <h5 className="chat-partner">
            {otherUser ? `@${otherUser.username}` : `Chat`}
          </h5>
        </div>
        <div className="chat-messages">
          {messages.length === 0 ? (
            <p className="text-muted text-center py-4">
              No messages yet. Say hello!
            </p>
          ) : (
            messages.map(msg => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isOwn={msg.sender === user?.id}
              />
            ))
          )}
          <div id="messages-end" />
        </div>
        <form onSubmit={handleSend} className="chat-input-area">
          <input
            type="text"
            className="chat-input"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <button type="submit" className="btn btn-warning btn-sm">
            Send
          </button>
        </form>
      </div>
    </div>
  )
}
