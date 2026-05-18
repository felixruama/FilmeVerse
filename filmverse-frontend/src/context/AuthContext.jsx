import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showLoginModal, setShowLoginModal] = useState(false)

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const response = await api.get('/auth/me/')
        setUser(response.data.user)
        setProfile(response.data.profile)
      } catch {
        setUser(null)
        setProfile(null)
      } finally {
        setLoading(false)
      }
    }
    fetchMe()
  }, [])

  const login = async (username, password) => {
    const response = await api.post('/auth/login/', { username, password })
    setUser(response.data)
    const meResponse = await api.get('/auth/me/')
    setProfile(meResponse.data.profile)
    return response.data
  }

  const register = async (username, email, password) => {
    const response = await api.post('/auth/register/', { username, email, password })
    setUser(response.data)
    const meResponse = await api.get('/auth/me/')
    setProfile(meResponse.data.profile)
    return response.data
  }

  const logout = async () => {
    await api.post('/auth/logout/')
    setUser(null)
    setProfile(null)
  }

  const updateProfile = (data) => {
    setProfile(data)
  }

  const isAuthenticated = !!user
  const isStaff = user?.is_staff || false

  const openLoginModal = () => setShowLoginModal(true)
  const closeLoginModal = () => setShowLoginModal(false)

  return (
    <AuthContext.Provider value={{
      user, profile, loading, isAuthenticated, isStaff,
      login, register, logout, updateProfile,
      showLoginModal, openLoginModal, closeLoginModal
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export default AuthContext
