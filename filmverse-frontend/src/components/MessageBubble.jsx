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
          <span className="message-time">{message.sent_at ? new Date(message.sent_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}</span>
        </div>
      </div>
    </div>
  )
}
