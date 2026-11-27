import { useEffect, useRef, useState } from 'react'
import { MapPin, Search, X } from 'lucide-react'
import './LocationPicker.css'

const searchEndpoint = 'https://photon.komoot.io/api/'

const toLocation = (match) => ({
  address: match.display_name.slice(0, 200),
  latitude: match.lat,
  longitude: match.lon,
})

const mapUrl = (location) => {
  const span = 0.02
  const west = Math.max(-180, location.longitude - span)
  const south = Math.max(-90, location.latitude - span)
  const east = Math.min(180, location.longitude + span)
  const north = Math.min(90, location.latitude + span)
  const url = new URL('https://www.openstreetmap.org/export/embed.html')
  url.search = new URLSearchParams({
    bbox: [west, south, east, north].join(','),
    layer: 'mapnik',
    marker: `${location.latitude},${location.longitude}`,
  }).toString()
  return url.toString()
}

function LocationPicker({ location, onSelect, error, inputRef }) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [searchMode, setSearchMode] = useState(null)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [previewLocation, setPreviewLocation] = useState(null)
  const controllerRef = useRef(null)
  const hasCoordinates = Number.isFinite(location?.latitude) && Number.isFinite(location?.longitude)

  useEffect(() => () => controllerRef.current?.abort(), [])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  useEffect(() => {
    const searchTerm = query.trim()
    controllerRef.current?.abort()

    if (!searchMode || searchTerm.length < 3) {
      return undefined
    }

    const controller = new AbortController()
    controllerRef.current = controller
    const timeout = window.setTimeout(async () => {
      try {
        const url = new URL(searchEndpoint)
        url.search = new URLSearchParams({ limit: '6', q: searchTerm }).toString()
        const response = await fetch(url, {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Location search is temporarily unavailable.')
        const data = await response.json()
        if (!Array.isArray(data.features)) throw new Error('Location search returned an invalid response.')
        const validMatches = data.features.flatMap((feature) => {
          const properties = feature.properties || {}
          const coordinates = feature.geometry?.coordinates
          const name = properties.name || [properties.housenumber, properties.street].filter(Boolean).join(' ')
          const addressParts = [name, properties.district, properties.city || properties.locality, properties.state, properties.country]
            .filter(Boolean)
            .filter((part, index, parts) => parts.indexOf(part) === index)
          const longitude = Number(coordinates?.[0])
          const latitude = Number(coordinates?.[1])
          if (!addressParts.length || !Number.isFinite(latitude) || !Number.isFinite(longitude)
            || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return []
          return [{
            place_id: feature.id || (properties.osm_type && properties.osm_id
              ? `${properties.osm_type}:${properties.osm_id}`
              : coordinates.join(',')),
            display_name: addressParts.join(', '),
            lat: latitude,
            lon: longitude,
          }]
        })
        setResults(validMatches)
        if (!validMatches.length) setSearchError('No matching locations found. Try a nearby area or city.')
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setSearchError(requestError.message || 'Unable to search for this location. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 400)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [query, searchMode])

  const updateManualAddress = (event) => {
    const value = event.target.value
    setSearchMode('manual')
    setQuery(value)
    setLoading(value.trim().length >= 3)
    setResults([])
    setSearchError('')
    setPreviewLocation(null)
    onSelect({ address: value, latitude: undefined, longitude: undefined })
  }

  const selectManualResult = (match) => {
    const selectedLocation = toLocation(match)
    onSelect(selectedLocation)
    setSearchMode(null)
    setQuery('')
    setLoading(false)
    setResults([])
    setSearchError('')
  }

  const openPicker = () => {
    setIsOpen(true)
    setPreviewLocation(hasCoordinates ? location : null)
    setQuery(location?.address || '')
    setSearchMode('dialog')
    setLoading((location?.address || '').trim().length >= 3)
    setResults([])
    setSearchError('')
  }

  const closePicker = () => {
    setIsOpen(false)
    setSearchMode(null)
    setQuery('')
    setLoading(false)
    setResults([])
    setSearchError('')
  }

  const selectMapResult = (match) => {
    const selectedLocation = toLocation(match)
    setPreviewLocation(selectedLocation)
    onSelect(selectedLocation)
  }

  const suggestions = (onChoose) => (
    <>
      {loading && <p className="worker-location-search-status" role="status">Searching locations…</p>}
      {searchError && <p className="worker-location-search-message" role="status">{searchError}</p>}
      {results.length > 0 && (
        <ul className="worker-location-results" aria-label="Matching locations" role="listbox">
          {results.map((result) => (
            <li key={result.place_id} role="none">
              <button
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onChoose(result)}
              >
                <MapPin size={17} aria-hidden="true" />
                <span>{result.display_name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )

  return (
    <div className="worker-location-picker">
      <div className="worker-location-entry">
        <div className="worker-location-entry-field">
          <MapPin size={17} aria-hidden="true" />
          <input
            ref={inputRef}
            value={location?.address || ''}
            onChange={updateManualAddress}
            placeholder="Search an address, area, or city"
            autoComplete="off"
            aria-label="Service location"
            aria-invalid={Boolean(error || (location?.address && !hasCoordinates))}
            aria-describedby={error ? 'worker-location-error' : undefined}
          />
        </div>
        <button className="worker-location-open" type="button" onClick={openPicker}>
          <MapPin size={17} aria-hidden="true" />
          Select from Map
        </button>
        {searchMode === 'manual' && query.trim().length >= 3 && (
          <div className="worker-location-manual-results">
            {suggestions(selectManualResult)}
          </div>
        )}
      </div>
      <p className="worker-location-hint">
        Type an address and choose a match, or select a location from the map.
      </p>
      {hasCoordinates && (
        <div className="worker-selected-location">
          <span className="worker-location-marker"><MapPin size={18} aria-hidden="true" /></span>
          <div>
            <strong>Selected service location</strong>
            <p>{location.address}</p>
            <small>{location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</small>
          </div>
        </div>
      )}
      {error && <span id="worker-location-error" className="worker-form-error" role="alert">{error}</span>}

      {isOpen && (
        <div className="worker-location-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closePicker()
        }}>
          <section
            className="worker-location-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="worker-location-title"
          >
            <header>
              <div>
                <h2 id="worker-location-title">Choose your service location</h2>
                <p>Search for an address or place to pinpoint your service area.</p>
              </div>
              <button
                type="button"
                className="worker-location-close"
                aria-label="Close location picker"
                onClick={closePicker}
              >
                <X size={19} aria-hidden="true" />
              </button>
            </header>
            <label className="worker-location-search">
              <span>Address, area, or city</span>
              <div className="worker-location-search-input">
                <Search size={18} aria-hidden="true" />
                <input
                  value={query}
                  onChange={(event) => {
                    const value = event.target.value
                    setQuery(value)
                    setSearchMode('dialog')
                    setLoading(value.trim().length >= 3)
                    setResults([])
                    setSearchError('')
                    setPreviewLocation(null)
                  }}
                  placeholder="e.g. Indiranagar, Bengaluru"
                  autoFocus
                  autoComplete="off"
                  aria-label="Search locations"
                />
              </div>
            </label>
            {query.trim().length >= 3 && (
              <div className="worker-location-dialog-results">
                {suggestions(selectMapResult)}
              </div>
            )}
            {query.trim().length > 0 && query.trim().length < 3 && (
              <p className="worker-location-search-status" role="status">Enter at least 3 characters to search.</p>
            )}
            {previewLocation ? (
              <div className="worker-location-map">
                <iframe
                  title={`Map preview for ${previewLocation.address}`}
                  src={mapUrl(previewLocation)}
                  loading="lazy"
                />
                <p><MapPin size={15} aria-hidden="true" />{previewLocation.address}</p>
              </div>
            ) : (
              <div className="worker-location-map-empty">
                <MapPin size={22} aria-hidden="true" />
                <span>Choose a search result to preview it on the map.</span>
              </div>
            )}
            <footer className="worker-location-actions">
              <button type="button" onClick={closePicker}>Done</button>
            </footer>
          </section>
        </div>
      )}
    </div>
  )
}

export default LocationPicker
