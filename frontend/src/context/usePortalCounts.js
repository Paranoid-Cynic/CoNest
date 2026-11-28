import { useContext } from 'react'
import PortalCountsContext from './PortalCountsContext.js'

export function usePortalCounts() {
  const context = useContext(PortalCountsContext)
  if (!context) throw new Error('usePortalCounts must be used within PortalCountsProvider')
  return context
}
