import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, CheckCircle2, Save } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import LocationPicker from '../../components/worker/LocationPicker.jsx'
import ServiceImageUploader from '../../components/worker/ServiceImageUploader.jsx'
import { serviceCategories } from '../../data/services.js'
import { createWorkerService, getServiceImageUrl, getWorkerService, updateWorkerService } from '../../services/workerApi.js'
import './WorkerPortal.css'
import './AddService.css'

const availableDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const createEmptyForm = () => ({
  businessName: '',
  name: '',
  category: '',
  experienceYears: '',
  hourlyRate: '',
  dailyRate: '',
  location: null,
  radiusKm: '10',
  startTime: '09:00',
  endTime: '17:00',
  availableDays: [],
})

function AddService() {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(serviceId)
  const [form, setForm] = useState(createEmptyForm)
  const [images, setImages] = useState([])
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [requestError, setRequestError] = useState('')
  const [imageError, setImageError] = useState('')
  const [success, setSuccess] = useState('')
  const [loadedServiceId, setLoadedServiceId] = useState(null)
  const [saving, setSaving] = useState(false)
  const redirectTimer = useRef(null)
  const loading = isEditing && loadedServiceId !== serviceId

  useEffect(() => () => {
    if (redirectTimer.current) window.clearTimeout(redirectTimer.current)
  }, [])

  useEffect(() => {
    if (!isEditing) return undefined

    let active = true
    getWorkerService(serviceId)
      .then((service) => {
        if (!active) return
        setForm({
          businessName: service.businessName || '',
          name: service.name,
          category: service.category,
          experienceYears: String(service.experienceYears),
          hourlyRate: service.hourlyRate === undefined || service.hourlyRate === null ? '' : String(service.hourlyRate),
          dailyRate: service.dailyRate === undefined || service.dailyRate === null ? '' : String(service.dailyRate),
          location: service.location,
          radiusKm: String(service.radiusKm),
          startTime: service.workingHours.start,
          endTime: service.workingHours.end,
          availableDays: service.availableDays,
        })
        setImages(service.images.map((image) => ({
          kind: 'existing',
          filename: image.filename,
          url: image.url,
          preview: getServiceImageUrl(image.url),
        })))
      })
      .catch((error) => {
        if (active) setRequestError(error.response?.data?.message || 'Unable to load this service.')
      })
      .finally(() => {
        if (active) setLoadedServiceId(serviceId)
      })
    return () => { active = false }
  }, [isEditing, serviceId])

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    const relatedErrors = [
      field === 'hourlyRate' || field === 'dailyRate' ? 'pricing' : '',
      field === 'startTime' || field === 'endTime' ? 'workingHours' : '',
    ].filter(Boolean)
    setFieldErrors((current) => ({ ...current, [field]: '', ...Object.fromEntries(relatedErrors.map((key) => [key, ''])) }))
    setServerErrors((current) => ({ ...current, [field]: '', ...Object.fromEntries(relatedErrors.map((key) => [key, ''])) }))
    setRequestError('')
  }

  const toggleDay = (day) => {
    setForm((current) => ({
      ...current,
      availableDays: current.availableDays.includes(day)
        ? current.availableDays.filter((selectedDay) => selectedDay !== day)
        : [...current.availableDays, day],
    }))
    setFieldErrors((current) => ({ ...current, availableDays: '' }))
    setServerErrors((current) => ({ ...current, availableDays: '' }))
    setRequestError('')
  }

  const handleLocationSelect = (location) => {
    setForm((current) => ({ ...current, location }))
    setFieldErrors((current) => ({ ...current, locationAddress: '' }))
    setServerErrors((current) => ({ ...current, locationAddress: '', latitude: '', longitude: '' }))
    setRequestError('')
  }

  const validate = () => {
    const errors = {}
    if (form.businessName.trim().length > 100) errors.businessName = 'Business name must be 100 characters or fewer.'
    if (form.name.trim().length < 2 || form.name.trim().length > 100) {
      errors.name = 'Enter a service name between 2 and 100 characters.'
    }
    if (!form.category) errors.category = 'Choose a service category.'
    const experience = form.experienceYears.trim() === '' ? NaN : Number(form.experienceYears)
    if (!Number.isInteger(experience) || experience < 0 || experience > 60) {
      errors.experienceYears = 'Enter a whole number between 0 and 60.'
    }

    const validateRate = (value, label, key) => {
      if (value === '') return undefined
      const rate = Number(value)
      if (!Number.isFinite(rate) || rate < 0 || rate > 10000000) {
        errors[key] = `${label} must be a valid non-negative amount.`
        return NaN
      }
      return rate
    }
    const hourlyRate = validateRate(form.hourlyRate, 'Per hour charge', 'hourlyRate')
    const dailyRate = validateRate(form.dailyRate, 'Per day charge', 'dailyRate')
    if (hourlyRate === undefined && dailyRate === undefined) {
      errors.pricing = 'Enter a per hour charge, a per day charge, or both.'
    }

    if (!form.location?.address || !Number.isFinite(Number(form.location.latitude))
      || !Number.isFinite(Number(form.location.longitude))) {
      errors.locationAddress = 'Select your service location.'
    }
    const radius = form.radiusKm.trim() === '' ? NaN : Number(form.radiusKm)
    if (!Number.isFinite(radius) || radius < 0.1 || radius > 500) {
      errors.radiusKm = 'Enter a service radius between 0.1 and 500 km.'
    }
    if (!form.startTime || !form.endTime || form.startTime >= form.endTime) {
      errors.workingHours = 'Choose a valid start and end time.'
    }
    if (!form.availableDays.length) errors.availableDays = 'Select at least one available day.'
    if (imageError) errors.images = imageError
    else if (images.length > 5) errors.images = 'Upload no more than 5 images.'
    return errors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (saving || success) return
    const errors = validate()
    setFieldErrors(errors)
    setServerErrors({})
    setRequestError('')
    setSuccess('')
    if (Object.keys(errors).length) {
      setRequestError('Please review the highlighted fields before saving.')
      return
    }

    const body = new FormData()
    body.append('businessName', form.businessName.trim())
    body.append('name', form.name.trim())
    body.append('category', form.category)
    body.append('experienceYears', form.experienceYears)
    body.append('hourlyRate', form.hourlyRate)
    body.append('dailyRate', form.dailyRate)
    body.append('locationAddress', form.location.address)
    body.append('latitude', String(form.location.latitude))
    body.append('longitude', String(form.location.longitude))
    body.append('radiusKm', form.radiusKm)
    body.append('startTime', form.startTime)
    body.append('endTime', form.endTime)
    body.append('timeZone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
    body.append('availableDays', JSON.stringify(form.availableDays))
    body.append('existingImages', JSON.stringify(images
      .filter((image) => image.kind === 'existing')
      .map((image) => image.filename)))
    images.filter((image) => image.kind === 'new').forEach((image) => body.append('images', image.file))

    setSaving(true)
    try {
      const response = isEditing
        ? await updateWorkerService(serviceId, body)
        : await createWorkerService(body)
      setSuccess(response.message)
      redirectTimer.current = window.setTimeout(() => {
        navigate('/worker/dashboard', {
          state: { success: response.message },
          replace: true,
        })
      }, 650)
    } catch (error) {
      setServerErrors(error.response?.data?.errors || {})
      setRequestError(error.response?.data?.message || 'Unable to save your service. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const getFieldError = (field) => fieldErrors[field] || serverErrors[field]

  if (loading) return <main className="worker-portal-main"><p className="worker-loading" role="status">Loading service details...</p></main>
  if (requestError && isEditing && !form.name) {
    return (
      <main className="worker-portal-main">
        <p className="worker-notice worker-notice--error" role="alert">{requestError}</p>
        <Link className="worker-outline-link" to="/worker/dashboard"><ArrowLeft size={16} aria-hidden="true" /> Back to dashboard</Link>
      </main>
    )
  }

  return (
    <main className="worker-portal-main worker-add-service-page">
      <header className="worker-page-heading">
        <Link className="worker-back-link" to="/worker/dashboard"><ArrowLeft size={16} aria-hidden="true" /> Dashboard</Link>
        <p className="worker-eyebrow">Worker portal</p>
        <h1>{isEditing ? 'Edit Service' : 'Add a New Service'}</h1>
        <p>Showcase your services and make them available to customers on CoNest.</p>
      </header>

      <form className="worker-portal-card worker-service-form" onSubmit={handleSubmit} noValidate>
        {requestError && <p className="worker-notice worker-notice--error" role="alert">{requestError}</p>}
        {success && <p className="worker-notice worker-notice--success" role="status"><CheckCircle2 size={17} aria-hidden="true" />{success}</p>}

        <fieldset className="worker-service-form-section">
          <legend>Organization &amp; Service Information</legend>
          <div className="worker-profile-grid">
            <label className="worker-profile-field">
              <span>Organization / Business Name <small>Optional</small></span>
              <input
                value={form.businessName}
                onChange={updateField('businessName')}
                maxLength="100"
                placeholder="Your business name"
                aria-invalid={Boolean(getFieldError('businessName'))}
              />
              {getFieldError('businessName') && <small className="worker-form-error">{getFieldError('businessName')}</small>}
            </label>
            <label className="worker-profile-field">
              <span>Service Name</span>
              <input
                value={form.name}
                onChange={updateField('name')}
                required
                maxLength="100"
                placeholder="e.g. Home cleaning"
                aria-invalid={Boolean(getFieldError('name'))}
              />
              {getFieldError('name') && <small className="worker-form-error">{getFieldError('name')}</small>}
            </label>
            <label className="worker-profile-field">
              <span>Service Category</span>
              <select
                value={form.category}
                onChange={updateField('category')}
                required
                aria-invalid={Boolean(getFieldError('category'))}
              >
                <option value="">Select a category</option>
                {serviceCategories.map((category) => <option key={category.title} value={category.title}>{category.title}</option>)}
              </select>
              {getFieldError('category') && <small className="worker-form-error">{getFieldError('category')}</small>}
            </label>
            <label className="worker-profile-field">
              <span>Years of Experience</span>
              <input
                type="number"
                min="0"
                max="60"
                step="1"
                value={form.experienceYears}
                onChange={updateField('experienceYears')}
                required
                aria-invalid={Boolean(getFieldError('experienceYears'))}
              />
              {getFieldError('experienceYears') && <small className="worker-form-error">{getFieldError('experienceYears')}</small>}
            </label>
          </div>
        </fieldset>

        <fieldset className="worker-service-form-section">
          <legend>Pricing</legend>
          <div className="worker-profile-grid">
            <label className="worker-profile-field">
              <span>Per Hour Charge (₹) <small>Optional if per day is provided</small></span>
              <div className="worker-currency-input">
                <span aria-hidden="true">₹</span>
                <input
                  type="number"
                  min="0"
                  max="10000000"
                  step="0.01"
                  value={form.hourlyRate}
                  onChange={updateField('hourlyRate')}
                  placeholder="0.00"
                  aria-invalid={Boolean(getFieldError('hourlyRate') || getFieldError('pricing'))}
                />
              </div>
              {getFieldError('hourlyRate') && <small className="worker-form-error">{getFieldError('hourlyRate')}</small>}
            </label>
            <label className="worker-profile-field">
              <span>Per Day Charge (₹) <small>Optional if per hour is provided</small></span>
              <div className="worker-currency-input">
                <span aria-hidden="true">₹</span>
                <input
                  type="number"
                  min="0"
                  max="10000000"
                  step="0.01"
                  value={form.dailyRate}
                  onChange={updateField('dailyRate')}
                  placeholder="0.00"
                  aria-invalid={Boolean(getFieldError('dailyRate') || getFieldError('pricing'))}
                />
              </div>
              {getFieldError('dailyRate') && <small className="worker-form-error">{getFieldError('dailyRate')}</small>}
              {getFieldError('pricing') && <small className="worker-form-error">{getFieldError('pricing')}</small>}
            </label>
          </div>
        </fieldset>

        <fieldset className="worker-service-form-section">
          <legend>Location &amp; Service Radius</legend>
          <div className="worker-profile-grid">
            <div className="worker-profile-field worker-profile-field--full">
              <span>Service Location</span>
              <LocationPicker
                location={form.location}
                onSelect={handleLocationSelect}
                error={getFieldError('locationAddress') || getFieldError('latitude') || getFieldError('longitude')}
              />
            </div>
            <label className="worker-profile-field">
              <span>Service Radius</span>
              <div className="worker-unit-input">
                <input
                  type="number"
                  min="0.1"
                  max="500"
                  step="0.1"
                  value={form.radiusKm}
                  onChange={updateField('radiusKm')}
                  required
                  aria-invalid={Boolean(getFieldError('radiusKm'))}
                />
                <span>km</span>
              </div>
              {getFieldError('radiusKm') && <small className="worker-form-error">{getFieldError('radiusKm')}</small>}
            </label>
          </div>
        </fieldset>

        <fieldset className="worker-service-form-section">
          <legend>Working Hours</legend>
          <div className="worker-profile-grid">
            <label className="worker-profile-field">
              <span>Start Time</span>
              <input type="time" value={form.startTime} onChange={updateField('startTime')} required />
            </label>
            <label className="worker-profile-field">
              <span>End Time</span>
              <input type="time" value={form.endTime} onChange={updateField('endTime')} required />
            </label>
            {getFieldError('workingHours') && <small className="worker-form-error worker-profile-field--full">{getFieldError('workingHours')}</small>}
          </div>
        </fieldset>

        <fieldset className="worker-service-form-section">
          <legend>Available Days</legend>
          <p className="worker-form-section-hint">Choose all the days you are available to provide this service.</p>
          <div className="worker-available-days">
            {availableDays.map((day) => (
              <label className="worker-day-option" key={day}>
                <input
                  type="checkbox"
                  checked={form.availableDays.includes(day)}
                  onChange={() => toggleDay(day)}
                />
                <span>{day}</span>
              </label>
            ))}
          </div>
          {getFieldError('availableDays') && <small className="worker-form-error">{getFieldError('availableDays')}</small>}
        </fieldset>

        <fieldset className="worker-service-form-section">
          <legend>Service Images</legend>
          <ServiceImageUploader
            images={images}
            onChange={setImages}
            error={imageError || getFieldError('images')}
            onError={(message) => {
              setImageError(message)
              if (!message) {
                setFieldErrors((current) => ({ ...current, images: '' }))
                setRequestError('')
              }
              setServerErrors((current) => ({ ...current, images: '' }))
            }}
          />
        </fieldset>

        <div className="worker-service-form-actions">
          <button className="worker-outline-link worker-form-cancel" type="button" onClick={() => navigate('/worker/dashboard')} disabled={saving || Boolean(success)}>
            Cancel
          </button>
          <button className="worker-save-button" type="submit" disabled={saving || Boolean(success)}>
            <Save size={17} aria-hidden="true" />
            {saving ? 'Saving service...' : 'Save Service'}
          </button>
        </div>
      </form>
    </main>
  )
}

export default AddService
