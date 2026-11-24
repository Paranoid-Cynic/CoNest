import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'

const AuthContext = createContext(null)

const readStoredAuth = () => {
  try {
    const stored = localStorage.getItem('conest_auth')
    return stored ? JSON.parse(stored) : null
  } catch {
    localStorage.removeItem('conest_auth')
    return null
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth)

  useEffect(() => {
    if (!auth?.token) {
      delete api.defaults.headers.common.Authorization
      return
    }

    api.defaults.headers.common.Authorization = `Bearer ${auth.token}`
    api.get('/auth/me').catch((error) => {
      if (error.response?.status === 401) {
        setAuth(null)
        localStorage.removeItem('conest_auth')
      }
    })
  }, [auth?.token])

  const setSession = (session) => {
    setAuth(session)
    localStorage.setItem('conest_auth', JSON.stringify(session))
  }

  const updateUser = useCallback((updates) => {
    if (!auth) return
    const session = { ...auth, user: { ...auth.user, ...updates } }
    setAuth(session)
    localStorage.setItem('conest_auth', JSON.stringify(session))
  }, [auth])

  const logout = () => {
    setAuth(null)
    localStorage.removeItem('conest_auth')
  }

  const value = useMemo(() => ({
    user: auth?.user || null,
    token: auth?.token || null,
    isAuthenticated: Boolean(auth?.token),
    setSession,
    updateUser,
    logout,
  }), [auth, updateUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
