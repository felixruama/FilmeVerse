import './MessageBubble.css'

export default function MessageBubble({ message, isOwn }) {
  return (
    <div className={`message-wrapper ${isOwn ? 'own' : 'other'}`}>
      <div className="message-bubble">
        {!isOwn && (
          <div className="message-sender">{message.sender_username}</div>
        )}
        <div className="message-content">{message.content}</div>
        <div className="message-meta">
          {message.is_read && isOwn && <span className="read-receipt">✓✓</span>}
        </div>
      </div>
    </div>
  )
}
