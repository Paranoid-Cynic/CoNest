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
  const [verifiedToken, setVerifiedToken] = useState(null)
  const [sessionVersion, setSessionVersion] = useState(0)

  useEffect(() => {
    if (!auth?.token) {
      delete api.defaults.headers.common.Authorization
      return
    }

    let active = true
    api.defaults.headers.common.Authorization = `Bearer ${auth.token}`
    api.get('/auth/me')
      .then(({ data }) => {
        if (!active) return
        setAuth((current) => {
          if (current?.token !== auth.token) return current
          const session = { ...current, user: data.user }
          localStorage.setItem('conest_auth', JSON.stringify(session))
          return session
        })
        setVerifiedToken(auth.token)
      })
      .catch((error) => {
        if (!active) return
        setAuth(null)
        setVerifiedToken(null)
        localStorage.removeItem('conest_auth')
        delete api.defaults.headers.common.Authorization
        if (![401, 403].includes(error.response?.status)) {
          console.error('Unable to verify the CoNest authentication session:', error)
        }
      })

    return () => { active = false }
  }, [auth?.token, sessionVersion])

  const setSession = (session) => {
    setAuth(session)
    setVerifiedToken(null)
    setSessionVersion((version) => version + 1)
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
    setVerifiedToken(null)
    localStorage.removeItem('conest_auth')
  }

  const isAuthReady = !auth?.token || verifiedToken === auth.token
  const value = useMemo(() => ({
    user: auth?.user || null,
    token: auth?.token || null,
    isAuthenticated: Boolean(auth?.token && isAuthReady),
    isAuthReady,
    setSession,
    updateUser,
    logout,
  }), [auth, isAuthReady, updateUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
