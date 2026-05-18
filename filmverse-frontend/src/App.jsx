import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './components/ProtectedRoute'
import LoginModal from './components/LoginModal'
import Navbar from './components/Navbar'
import HamburgerMenu from './components/HamburgerMenu'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import MovieDetail from './pages/MovieDetail'
import Events from './pages/Events'
import CreateEvent from './pages/CreateEvent'
import EventDetail from './pages/EventDetail'
import Profile from './pages/Profile'
import UserProfile from './pages/UserProfile'
import Messages from './pages/Messages'
import Chat from './pages/Chat'
import ImportMovies from './pages/ImportMovies'
import 'bootstrap/dist/css/bootstrap.min.css'
import './App.css'

function Redirect({ to }) {
  const navigate = useNavigate()
  useEffect(() => {
    navigate(to, { replace: true })
  }, [navigate, to])
  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <div className="spinner-border text-warning" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  )
}

function AppLayout() {
  const [hamburgerOpen, setHamburgerOpen] = useState(false)
  const location = useLocation()
  const { isAuthenticated, loading } = useAuth()

  const hideNavbar = location.pathname === '/login' || location.pathname === '/register'

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      {!hideNavbar && (
        <Navbar toggleHamburger={() => setHamburgerOpen(!hamburgerOpen)} />
      )}
      <HamburgerMenu isOpen={hamburgerOpen} onClose={() => setHamburgerOpen(false)} />
      <LoginModal />

      <div className={`main-content ${hideNavbar ? '' : 'with-navbar'}`}>
        <div className="container py-3">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={isAuthenticated ? <Redirect to="/" /> : <Login />} />
            <Route path="/register" element={isAuthenticated ? <Redirect to="/" /> : <Register />} />
            <Route path="/filme/:id" element={<MovieDetail />} />
            <Route path="/eventos" element={<Events />} />
            <Route path="/eventos/criar" element={<ProtectedRoute><CreateEvent /></ProtectedRoute>} />
            <Route path="/eventos/:id" element={<EventDetail />} />
            <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/perfil/:id" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
            <Route path="/mensagens" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
            <Route path="/mensagens/:userId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
            <Route path="/importar" element={<ProtectedRoute><ImportMovies /></ProtectedRoute>} />
            <Route path="*" element={<Redirect to="/" />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </BrowserRouter>
  )
}
