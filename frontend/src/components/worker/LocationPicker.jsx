import { useEffect, useRef, useState } from 'react'
import { MapPin, Search, X } from 'lucide-react'
import './LocationPicker.css'

const searchEndpoint = 'https://nominatim.openstreetmap.org/search'

function LocationPicker({ location, onSelect, error }) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const controllerRef = useRef(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const searchLocations = async (event) => {
    event.preventDefault()
    const searchTerm = query.trim()
    if (searchTerm.length < 3) {
      setSearchError('Enter at least 3 characters to search.')
      return
    }

    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setSearchError('')
    setResults([])

    try {
      const url = new URL(searchEndpoint)
      url.search = new URLSearchParams({
        format: 'jsonv2',
        addressdetails: '1',
        limit: '6',
        q: searchTerm,
      }).toString()
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })
      if (!response.ok) throw new Error('Location search is temporarily unavailable.')
      const matches = await response.json()
      const validMatches = matches.filter((match) => Number.isFinite(Number(match.lat)) && Number.isFinite(Number(match.lon)))
      setResults(validMatches)
      if (!validMatches.length) setSearchError('No matching locations found. Try a nearby area or city.')
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setSearchError(requestError.message || 'Unable to search for this location. Please try again.')
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  const selectLocation = (match) => {
    onSelect({
      address: match.display_name.slice(0, 200),
      latitude: Number(match.lat),
      longitude: Number(match.lon),
    })
    setIsOpen(false)
    setResults([])
    setSearchError('')
  }

  return (
    <div className="worker-location-picker">
      {location?.address ? (
        <div className="worker-selected-location">
          <span className="worker-location-marker"><MapPin size={18} aria-hidden="true" /></span>
          <div>
            <strong>Selected service location</strong>
            <p>{location.address}</p>
            <small>{location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</small>
          </div>
        </div>
      ) : (
        <p className="worker-location-hint">Choose a location customers can use to find your service area.</p>
      )}
      <button
        className="worker-outline-link worker-location-open"
        type="button"
        onClick={() => setIsOpen(true)}
      >
        <MapPin size={17} aria-hidden="true" />
        {location?.address ? 'Change Location' : 'Select from Map'}
      </button>
      {error && <span className="worker-form-error" role="alert">{error}</span>}

      {isOpen && (
        <div className="worker-location-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
        }}>
          <section
            className="worker-location-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="worker-location-title"
          >
            <header>
              <div>
                <p className="worker-eyebrow">OpenStreetMap location search</p>
                <h2 id="worker-location-title">Choose your service location</h2>
              </div>
              <button
                type="button"
                className="worker-location-close"
                aria-label="Close location picker"
                onClick={() => setIsOpen(false)}
              >
                <X size={19} aria-hidden="true" />
              </button>
            </header>
            <form className="worker-location-search" onSubmit={searchLocations}>
              <label className="worker-profile-field" htmlFor="worker-location-query">
                <span>Search by address, area, or city</span>
                <div className="worker-location-search-input">
                  <input
                    id="worker-location-query"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="e.g. Indiranagar, Bengaluru"
                    autoFocus
                  />
                  <button type="submit" disabled={loading}>
                    <Search size={16} aria-hidden="true" />
                    {loading ? 'Searching…' : 'Search'}
                  </button>
                </div>
              </label>
            </form>
            {searchError && <p className="worker-notice worker-notice--error" role="alert">{searchError}</p>}
            {results.length > 0 && (
              <ul className="worker-location-results" aria-label="Matching locations">
                {results.map((result) => (
                  <li key={result.place_id}>
                    <button type="button" onClick={() => selectLocation(result)}>
                      <MapPin size={17} aria-hidden="true" />
                      <span>{result.display_name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="worker-location-attribution">
              Location results by <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>.
            </p>
          </section>
        </div>
      )}
    </div>
  )
}

export default LocationPicker
