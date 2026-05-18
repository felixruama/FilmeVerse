import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './HamburgerMenu.css'

export default function HamburgerMenu({ isOpen, onClose }) {
  const { isAuthenticated, isStaff, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    onClose()
    navigate('/')
  }

  return (
    <>
      {isOpen && <div className="menu-overlay" onClick={onClose} />}
      <div className={`hamburger-menu ${isOpen ? 'open' : ''}`}>
        <div className="menu-header">
          <h5 className="text-warning mb-0">Filme Verse</h5>
          <button className="btn-close btn-close-white" onClick={onClose} />
        </div>
        <hr className="text-secondary" />
        <nav className="menu-nav">
          <Link to="/" className="menu-link" onClick={onClose}>
            <span className="me-2">&#127968;</span> Home
          </Link>
          <Link to="/eventos" className="menu-link" onClick={onClose}>
            <span className="me-2">&#128197;</span> Events
          </Link>
          {isAuthenticated && (
            <>
              <Link to="/perfil" className="menu-link" onClick={onClose}>
                <span className="me-2">&#128100;</span> Profile
              </Link>
              <Link to="/mensagens" className="menu-link" onClick={onClose}>
                <span className="me-2">&#128172;</span> Messages
              </Link>
              {isStaff && (
                <Link to="/importar" className="menu-link" onClick={onClose}>
                  <span className="me-2">&#128218;</span> Import Movies
                </Link>
              )}
            </>
          )}
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="menu-link" onClick={onClose}>
                <span className="me-2">&#128273;</span> Log In
              </Link>
              <Link to="/register" className="menu-link" onClick={onClose}>
                <span className="me-2">&#9997;</span> Sign Up
              </Link>
            </>
          ) : (
            <a href="#" className="menu-link text-danger" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
              <span className="me-2">&#128682;</span> Log Out
            </a>
          )}
        </nav>
      </div>
    </>
  )
}
