import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './LoginModal.css'

export default function LoginModal() {
  const { showLoginModal, closeLoginModal } = useAuth()
  const navigate = useNavigate()

  if (!showLoginModal) return null

  const handleLogin = () => {
    closeLoginModal()
    navigate('/login')
  }

  const handleRegister = () => {
    closeLoginModal()
    navigate('/register')
  }

  return (
    <div className="login-modal-overlay" onClick={closeLoginModal}>
      <div className="login-modal" onClick={(e) => e.stopPropagation()}>
        <div className="login-modal-icon">&#128274;</div>
        <h4 className="login-modal-title">Login Required</h4>
        <p className="login-modal-text">
          You need to be logged in to access this feature.
        </p>
        <div className="login-modal-actions">
          <button className="btn btn-warning" onClick={handleLogin}>
            Log In
          </button>
          <button className="btn btn-outline-light" onClick={handleRegister}>
            Sign Up
          </button>
        </div>
        <button className="login-modal-close" onClick={closeLoginModal}>
          Close
        </button>
      </div>
    </div>
  )
}
