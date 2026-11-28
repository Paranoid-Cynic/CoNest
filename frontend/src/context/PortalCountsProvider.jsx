import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import PortalCountsContext from './PortalCountsContext.js'
import { getPortalCounts } from '../services/portalApi.js'

const emptyCounts = { pendingRequests: 0, unreadMessages: 0, unreadNotifications: 0 }

function PortalCountsProvider({ children }) {
  const { user, isAuthenticated, token } = useAuth()
  const userId = user?.id
  const role = user?.role
  const [countState, setCountState] = useState({ sessionKey: null, counts: emptyCounts })

  const refreshCounts = useCallback(async () => {
    if (!isAuthenticated || !userId || !['customer', 'worker'].includes(role)) return
    try {
      const counts = await getPortalCounts(role)
      setCountState({ sessionKey: token, counts: { ...emptyCounts, ...counts } })
    } catch (error) {
      console.error('Unable to refresh portal counts:', error)
    }
  }, [isAuthenticated, role, token, userId])

  useEffect(() => {
    if (!isAuthenticated || !userId || !['customer', 'worker'].includes(role)) return undefined
    const initialTimer = window.setTimeout(refreshCounts, 0)
    const timer = window.setInterval(refreshCounts, 5000)
    return () => {
      window.clearTimeout(initialTimer)
      window.clearInterval(timer)
    }
  }, [isAuthenticated, refreshCounts, role, userId])

  const markNotificationsSeen = useCallback(() => {
    setCountState((current) => current.sessionKey === token
      ? { ...current, counts: { ...current.counts, unreadNotifications: 0 } }
      : current)
  }, [token])

  const counts = countState.sessionKey === token && isAuthenticated ? countState.counts : emptyCounts
  const value = useMemo(() => ({
    counts,
    refreshCounts,
    markNotificationsSeen,
  }), [counts, markNotificationsSeen, refreshCounts])

  return <PortalCountsContext.Provider value={value}>{children}</PortalCountsContext.Provider>
}

export default PortalCountsProvider
