import { createContext, useState, useContext, useEffect } from 'react'
import { AuthService } from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('eduUser')
    if (savedUser) {
      try { setUser(JSON.parse(savedUser)) } catch (e) { localStorage.removeItem('eduUser') }
    }
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    try {
      const response = await AuthService.login({ username, password })
      if (response.data?.success) {
        const userData = {
          id: response.data.userId,
          username: response.data.username,
          email: response.data.email,
          role: response.data.role
        }
        setUser(userData)
        localStorage.setItem('eduUser', JSON.stringify(userData))
        return { success: true }
      }
      return { success: false, error: response.data?.message || 'Помилка входу' }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message || 'Не вдалося підключитися' }
    }
  }

  const register = async (username, email, password) => {
    try {
      const response = await AuthService.register({ username, email, password })
      if (response.data?.success) return { success: true }
      return { success: false, error: response.data?.message || 'Помилка реєстрації' }
    } catch (error) {
      return { success: false, error: 'Не вдалося підключитися' }
    }
  }

  const logout = () => { setUser(null); localStorage.removeItem('eduUser') }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}