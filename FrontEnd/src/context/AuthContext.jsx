import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check if user is already logged in on app load
  useEffect(() => {
    const token = localStorage.getItem('cd_token')
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data.user))
        .catch(() => {
          localStorage.removeItem('cd_token')
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  function login(email, password) {
    return api.post('/auth/login', { email, password })
      .then(res => {
        localStorage.setItem('cd_token', res.data.token)
        setUser(res.data.user)
        return res.data.user
      })
  }

  function logout() {
    localStorage.removeItem('cd_token')
    setUser(null)
  }

  function register(name, email, password) {
    return api.post('/auth/register', { name, email, password })
      .then(res => {
        localStorage.setItem('cd_token', res.data.token)
        setUser(res.data.user)
        return res.data.user
      })
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}