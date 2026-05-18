import { useNavigate } from 'react-router-dom'
import moment from 'moment'
import './ChatList.css'

export default function ChatList({ conversations, activeUserId }) {
  const navigate = useNavigate()

  return (
    <div className="chat-list">
      <h6 className="chat-list-title">Conversations</h6>
      {conversations.length === 0 && (
        <p className="text-muted text-center py-4">No conversations yet</p>
      )}
      {conversations.map(conv => (
        <div
          key={conv.user_id}
          className={`chat-item ${activeUserId === conv.user_id ? 'active' : ''}`}
          onClick={() => navigate(`/mensagens/${conv.user_id}`)}
        >
          <div className="chat-avatar">
            {conv.avatar ? (
              <img src={conv.avatar} alt="" />
            ) : (
              <div className="avatar-placeholder">&#128100;</div>
            )}
          </div>
          <div className="chat-body">
            <div className="chat-top">
              <span className="chat-username">{conv.username}</span>
              <span className="chat-time">
                {conv.last_message_time ? moment(conv.last_message_time).format('HH:mm') : ''}
              </span>
            </div>
            <div className="chat-bottom">
              <span className="chat-preview">{conv.last_message || 'Start a conversation'}</span>
              {conv.unread_count > 0 && (
                <span className="chat-badge">{conv.unread_count}</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
