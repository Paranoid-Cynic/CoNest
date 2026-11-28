import './CountBadge.css'

function CountBadge({ count, className = '' }) {
  if (!count) return null
  const displayedCount = count > 99 ? '99+' : count
  return <span className={`count-badge ${className}`.trim()} aria-hidden="true">{displayedCount}</span>
}

export default CountBadge
