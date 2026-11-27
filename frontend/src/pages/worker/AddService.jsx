import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, CheckCircle2, Save } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import LocationPicker from '../../components/worker/LocationPicker.jsx'
import ServiceImageUploader from '../../components/worker/ServiceImageUploader.jsx'
import { serviceCategories } from '../../data/services.js'
import { clearServiceDraft, loadServiceDraft, saveServiceDraft } from '../../services/serviceDraftStorage.js'
import { createWorkerService, getServiceImageUrl, getWorkerService, updateWorkerService } from '../../services/workerApi.js'
import './WorkerPortal.css'
import './AddService.css'

const availableDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const serviceNames = serviceCategories.flatMap((category) => category.services.map((service) => service.name))

const getFirstErrorMessage = (errors) => Object.values(errors)
  .find((message) => typeof message === 'string' && message.trim()) || ''

const getFormTimeZone = () => {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (!timeZone) return 'UTC'
    new Intl.DateTimeFormat('en', { timeZone })
    return timeZone
  } catch {
    return 'UTC'
  }
}

const createEmptyForm = () => ({
  businessName: '',
  name: '',
  experienceYears: '',
  hourlyRate: '',
  dailyRate: '',
  location: null,
  radiusKm: '10',
  startTime: '09:00',
  endTime: '17:00',
  availableDays: [],
})

const createDraftSnapshot = (form, images) => ({
  form: {
    ...form,
    location: form.location ? { ...form.location } : null,
    availableDays: [...form.availableDays],
  },
  images: images
    .filter((image) => image.kind === 'new' && image.file instanceof Blob)
    .map(({ file }) => ({
      name: file.name,
      type: file.type,
      lastModified: file.lastModified,
      blob: file,
    })),
})

const restoreDraftForm = (savedForm = {}) => {
  const savedLocation = savedForm.location
  return {
    ...createEmptyForm(),
    businessName: typeof savedForm.businessName === 'string' ? savedForm.businessName : '',
    name: serviceNames.includes(savedForm.name) ? savedForm.name : '',
    experienceYears: typeof savedForm.experienceYears === 'string' ? savedForm.experienceYears : '',
    hourlyRate: typeof savedForm.hourlyRate === 'string' ? savedForm.hourlyRate : '',
    dailyRate: typeof savedForm.dailyRate === 'string' ? savedForm.dailyRate : '',
    location: savedLocation && typeof savedLocation.address === 'string'
      ? {
        address: savedLocation.address,
        latitude: Number.isFinite(savedLocation.latitude) ? savedLocation.latitude : undefined,
        longitude: Number.isFinite(savedLocation.longitude) ? savedLocation.longitude : undefined,
      }
      : null,
    radiusKm: typeof savedForm.radiusKm === 'string' ? savedForm.radiusKm : '10',
    startTime: typeof savedForm.startTime === 'string' ? savedForm.startTime : '09:00',
    endTime: typeof savedForm.endTime === 'string' ? savedForm.endTime : '17:00',
    availableDays: Array.isArray(savedForm.availableDays)
      ? availableDays.filter((day) => savedForm.availableDays.includes(day))
      : [],
  }
}

const restoreDraftImages = (savedImages) => {
  if (!Array.isArray(savedImages) || !savedImages.length) return []
  if (typeof File === 'undefined') throw new Error('This browser cannot restore saved service images.')

  return savedImages.slice(0, 5).flatMap((savedImage) => {
    if (!savedImage || !(savedImage.blob instanceof Blob) || typeof savedImage.name !== 'string') return []
    const file = new File([savedImage.blob], savedImage.name, {
      type: savedImage.type || savedImage.blob.type,
      lastModified: Number.isFinite(savedImage.lastModified) ? savedImage.lastModified : Date.now(),
    })
    return [{ kind: 'new', file }]
  })
}

const enqueueDraftSnapshot = (pendingSaveRef, queuedSnapshotRef, persistedSnapshotRef, key, snapshot) => {
  if (persistedSnapshotRef.current === snapshot || queuedSnapshotRef.current === snapshot) {
    return pendingSaveRef.current
  }

  queuedSnapshotRef.current = snapshot
  const pendingSave = pendingSaveRef.current
    .catch((error) => {
      console.error('A previous service draft save failed:', error)
    })
    .then(() => saveServiceDraft(key, snapshot.draft))
    .then((result) => {
      persistedSnapshotRef.current = snapshot
      if (queuedSnapshotRef.current === snapshot) queuedSnapshotRef.current = null
      return result
    })
    .catch((error) => {
      if (queuedSnapshotRef.current === snapshot) queuedSnapshotRef.current = null
      throw error
    })
  pendingSaveRef.current = pendingSave
  return pendingSave
}

function AddService() {
  const { serviceId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isEditing = Boolean(serviceId)
  const draftKey = !isEditing && user?.id ? `worker-service-draft:${user.id}` : null
  const draftLoadKey = isEditing ? null : `${draftKey || 'unscoped'}:${location.key}`
  const [form, setForm] = useState(createEmptyForm)
  const [images, setImages] = useState([])
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [requestError, setRequestError] = useState('')
  const [imageError, setImageError] = useState('')
  const [success, setSuccess] = useState('')
  const [draftStatus, setDraftStatus] = useState('')
  const [draftStorageError, setDraftStorageError] = useState(false)
  const [loadedServiceId, setLoadedServiceId] = useState(null)
  const [restoredDraftKey, setRestoredDraftKey] = useState(null)
  const [saving, setSaving] = useState(false)
  const redirectTimer = useRef(null)
  const fieldRefs = useRef({})
  const draftSnapshotRef = useRef(null)
  const pendingDraftSaveRef = useRef(Promise.resolve())
  const queuedDraftSnapshotRef = useRef(null)
  const persistedDraftSnapshotRef = useRef(null)
  const draftSaveTimerRef = useRef(null)
  const draftReady = isEditing || restoredDraftKey === draftLoadKey
  const loading = (isEditing && loadedServiceId !== serviceId) || (!isEditing && !draftReady)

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

  useEffect(() => {
    if (isEditing) return undefined

    let active = true
    persistedDraftSnapshotRef.current = null

    if (!draftKey) {
      Promise.resolve().then(() => {
        if (!active) return
        setForm(createEmptyForm())
        setImages([])
        setFieldErrors({})
        setServerErrors({})
        setRequestError('')
        setImageError('')
        setSuccess('')
        setDraftStatus('')
        setDraftStorageError(false)
        setRestoredDraftKey(draftLoadKey)
      })
      return () => { active = false }
    }

    loadServiceDraft(draftKey)
      .then((record) => {
        if (!active) return
        setFieldErrors({})
        setServerErrors({})
        setRequestError('')
        setImageError('')
        setSuccess('')
        setDraftStorageError(false)
        if (record?.draft) {
          setForm(restoreDraftForm(record.draft.form || {}))
          setImages(restoreDraftImages(record.draft.images))
          setDraftStatus('Draft restored from this device.')
        } else {
          setForm(createEmptyForm())
          setImages([])
          setDraftStatus('')
        }
      })
      .catch((error) => {
        if (!active) return
        console.error('Unable to restore the worker service draft:', error)
        setDraftStorageError(true)
        setDraftStatus('The saved draft could not be restored. Your current entries can still be saved.')
      })
      .finally(() => {
        if (active) setRestoredDraftKey(draftLoadKey)
      })

    return () => { active = false }
  }, [isEditing, draftKey, draftLoadKey])

  useLayoutEffect(() => {
    if (isEditing || !draftReady || !draftKey) return
    draftSnapshotRef.current = {
      key: draftKey,
      draft: createDraftSnapshot(form, images),
    }
  }, [draftKey, draftReady, form, images, isEditing])

  useEffect(() => {
    if (isEditing || !draftReady || !draftKey || saving || success) return undefined
    const snapshot = draftSnapshotRef.current
    if (!snapshot || snapshot.key !== draftKey) return undefined

    const timer = window.setTimeout(() => {
      if (draftSaveTimerRef.current === timer) draftSaveTimerRef.current = null
      enqueueDraftSnapshot(
        pendingDraftSaveRef,
        queuedDraftSnapshotRef,
        persistedDraftSnapshotRef,
        draftKey,
        snapshot,
      )
        .then(() => {
          if (draftSnapshotRef.current !== snapshot) return
          setDraftStorageError(false)
          setDraftStatus('Draft saved automatically on this device.')
        })
        .catch((error) => {
          console.error('Unable to save the worker service draft:', error)
          if (draftSnapshotRef.current !== snapshot) return
          setDraftStorageError(true)
          setDraftStatus('Draft autosave failed. Your changes may not survive a refresh.')
        })
    }, 500)
    draftSaveTimerRef.current = timer

    return () => {
      window.clearTimeout(timer)
      if (draftSaveTimerRef.current === timer) draftSaveTimerRef.current = null
    }
  }, [draftKey, draftReady, form, images, isEditing, saving, success])

  useEffect(() => {
    if (isEditing || !draftKey) return undefined

    const flushDraft = () => {
      if (draftSaveTimerRef.current) {
        window.clearTimeout(draftSaveTimerRef.current)
        draftSaveTimerRef.current = null
      }
      const snapshot = draftSnapshotRef.current
      if (!snapshot || snapshot.key !== draftKey) return
      enqueueDraftSnapshot(
        pendingDraftSaveRef,
        queuedDraftSnapshotRef,
        persistedDraftSnapshotRef,
        draftKey,
        snapshot,
      )
        .catch((error) => console.error('Unable to flush the worker service draft:', error))
    }

    window.addEventListener('pagehide', flushDraft)
    return () => {
      window.removeEventListener('pagehide', flushDraft)
      flushDraft()
    }
  }, [draftKey, isEditing])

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
      availableDays: day === 'All Days'
        ? current.availableDays.length === availableDays.length ? [] : availableDays
        : current.availableDays.includes(day)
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
    if (form.businessName.trim().length > 100) errors.businessName = 'Business/organization name must be 100 characters or fewer.'
    if (!serviceNames.includes(form.name)) {
      errors.name = 'Please select a service name.'
    }
    const experience = form.experienceYears.trim() === '' ? NaN : Number(form.experienceYears)
    if (form.experienceYears.trim() === '') {
      errors.experienceYears = 'Please enter your years of experience.'
    } else if (!Number.isInteger(experience) || experience < 0 || experience > 60) {
      errors.experienceYears = 'Years of experience must be a whole number between 0 and 60.'
    }

    const validateRate = (value, label, key) => {
      if (value.trim() === '') return undefined
      const rate = Number(value)
      if (!Number.isFinite(rate) || rate < 0 || rate > 10000000) {
        errors[key] = `${label} must be a valid amount between ₹0 and ₹10,000,000.`
        return NaN
      }
      return rate
    }
    const hourlyRate = validateRate(form.hourlyRate, 'Per hour charge', 'hourlyRate')
    const dailyRate = validateRate(form.dailyRate, 'Per day charge', 'dailyRate')
    if (hourlyRate === undefined && dailyRate === undefined) {
      errors.pricing = 'Please enter an hourly rate or daily rate.'
    }

    const locationAddress = form.location?.address?.trim() || ''
    if (locationAddress.length < 3) {
      errors.locationAddress = 'Please enter your service location.'
    } else if (locationAddress.length > 200) {
      errors.locationAddress = 'Service location must be 200 characters or fewer.'
    } else if (!Number.isFinite(form.location.latitude) || !Number.isFinite(form.location.longitude)) {
      errors.locationAddress = 'Select your service location from the suggestions or map.'
    }
    const radius = form.radiusKm.trim() === '' ? NaN : Number(form.radiusKm)
    if (form.radiusKm.trim() === '') {
      errors.radiusKm = 'Please enter your service radius.'
    } else if (!Number.isFinite(radius) || radius < 0.1 || radius > 500) {
      errors.radiusKm = 'Enter a service radius between 0.1 and 500 km.'
    }
    if (!form.startTime || !form.endTime) {
      errors.workingHours = 'Please enter both start and end times.'
    } else if (form.startTime >= form.endTime) {
      errors.workingHours = 'End time must be later than start time.'
    }
    if (!form.availableDays.length) errors.availableDays = 'Please select your available days.'
    if (imageError) errors.images = imageError
    else if (images.length > 5) errors.images = 'Upload no more than 5 images.'
    return errors
  }

  const focusFirstInvalidField = (errors) => {
    const firstError = Object.keys(errors)[0]
    if (!firstError) return
    const fieldAliases = {
      pricing: form.hourlyRate === '' ? 'hourlyRate' : 'dailyRate',
      latitude: 'locationAddress',
      longitude: 'locationAddress',
      workingHours: 'endTime',
      timeZone: 'startTime',
    }
    const field = fieldAliases[firstError] || firstError
    window.requestAnimationFrame(() => {
      const target = fieldRefs.current[field] || fieldRefs.current[firstError]
      if (!target) return
      target.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
      target.focus?.({ preventScroll: true })
    })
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
      setRequestError(getFirstErrorMessage(errors))
      focusFirstInvalidField(errors)
      return
    }

    const body = new FormData()
    body.append('businessName', form.businessName.trim())
    body.append('name', form.name.trim())
    body.append('experienceYears', form.experienceYears)
    body.append('hourlyRate', form.hourlyRate.trim())
    body.append('dailyRate', form.dailyRate.trim())
    body.append('locationAddress', form.location.address)
    body.append('latitude', String(form.location.latitude))
    body.append('longitude', String(form.location.longitude))
    body.append('radiusKm', form.radiusKm)
    body.append('startTime', form.startTime)
    body.append('endTime', form.endTime)
    body.append('timeZone', getFormTimeZone())
    body.append('availableDays', JSON.stringify(form.availableDays))
    body.append('existingImages', JSON.stringify(images
      .filter((image) => image.kind === 'existing')
      .map((image) => image.filename)))
    images.filter((image) => image.kind === 'new').forEach((image) => body.append('images', image.file))

    if (draftSaveTimerRef.current) {
      window.clearTimeout(draftSaveTimerRef.current)
      draftSaveTimerRef.current = null
    }
    const submittedDraftSnapshot = draftSnapshotRef.current
    if (!isEditing && draftKey && submittedDraftSnapshot?.key === draftKey) {
      enqueueDraftSnapshot(
        pendingDraftSaveRef,
        queuedDraftSnapshotRef,
        persistedDraftSnapshotRef,
        draftKey,
        submittedDraftSnapshot,
      )
        .catch((error) => {
          console.error('Unable to save the worker service draft before submission:', error)
          if (draftSnapshotRef.current !== submittedDraftSnapshot) return
          setDraftStorageError(true)
          setDraftStatus('Draft autosave failed. Your changes may not survive a refresh.')
        })
    }

    setSaving(true)
    try {
      const response = isEditing
        ? await updateWorkerService(serviceId, body)
        : await createWorkerService(body)
      setSuccess(response.message)
      if (!isEditing && draftKey) {
        try {
          await pendingDraftSaveRef.current
        } catch (error) {
          console.error('Unable to finish saving the draft before clearing it:', error)
        }
        if (draftSnapshotRef.current?.key === draftKey) draftSnapshotRef.current = null
        try {
          await clearServiceDraft(draftKey)
          persistedDraftSnapshotRef.current = null
          queuedDraftSnapshotRef.current = null
          setDraftStorageError(false)
          setDraftStatus('')
        } catch (error) {
          console.error('Unable to clear the saved worker service draft:', error)
          setDraftStorageError(true)
          setDraftStatus('Service saved, but its local draft could not be cleared.')
        }
      }
      redirectTimer.current = window.setTimeout(() => {
        navigate('/worker/dashboard', {
          state: { success: response.message },
          replace: true,
        })
      }, 650)
    } catch (error) {
      const validationErrors = error.response?.data?.errors || {}
      setServerErrors(validationErrors)
      setRequestError(getFirstErrorMessage(validationErrors)
        || error.response?.data?.message
        || 'Unable to save your service. Please try again.')
      focusFirstInvalidField(validationErrors)
    } finally {
      setSaving(false)
    }
  }

  const getFieldError = (field) => fieldErrors[field] || serverErrors[field]

  if (loading) {
    return (
      <main className="worker-portal-main">
        <p className="worker-loading" role="status">
          {isEditing ? 'Loading service details...' : 'Restoring your saved draft...'}
        </p>
      </main>
    )
  }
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
        {draftStatus && (
          <p
            className={`worker-notice ${draftStorageError ? 'worker-notice--error' : 'worker-notice--success'}`}
            role={draftStorageError ? 'alert' : 'status'}
          >
            {draftStatus}
          </p>
        )}
        {success && <p className="worker-notice worker-notice--success" role="status"><CheckCircle2 size={17} aria-hidden="true" />{success}</p>}

        <fieldset className="worker-service-form-section" disabled={saving || Boolean(success)}>
          <legend>Organization &amp; Service Information</legend>
          <div className="worker-profile-grid">
            <label className="worker-profile-field worker-profile-field--full">
              <span>Organization / Business Name <small>Optional</small></span>
              <input
                ref={(element) => { fieldRefs.current.businessName = element }}
                value={form.businessName}
                onChange={updateField('businessName')}
                maxLength="100"
                placeholder="Your business name"
                aria-invalid={Boolean(getFieldError('businessName'))}
                aria-describedby={getFieldError('businessName') ? 'worker-business-name-error' : undefined}
              />
              {getFieldError('businessName') && <small id="worker-business-name-error" className="worker-form-error">{getFieldError('businessName')}</small>}
            </label>
            <label className="worker-profile-field">
              <span>Service Name</span>
              <select
                ref={(element) => { fieldRefs.current.name = element }}
                value={form.name}
                onChange={updateField('name')}
                required
                aria-invalid={Boolean(getFieldError('name'))}
                aria-describedby={getFieldError('name') ? 'worker-service-name-error' : undefined}
              >
                <option value="">Select a service</option>
                {serviceNames.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
              {getFieldError('name') && <small id="worker-service-name-error" className="worker-form-error">{getFieldError('name')}</small>}
            </label>
            <label className="worker-profile-field">
              <span>Years of Experience</span>
              <input
                ref={(element) => { fieldRefs.current.experienceYears = element }}
                type="number"
                min="0"
                max="60"
                step="1"
                value={form.experienceYears}
                onChange={updateField('experienceYears')}
                required
                aria-invalid={Boolean(getFieldError('experienceYears'))}
                aria-describedby={getFieldError('experienceYears') ? 'worker-experience-error' : undefined}
              />
              {getFieldError('experienceYears') && <small id="worker-experience-error" className="worker-form-error">{getFieldError('experienceYears')}</small>}
            </label>
          </div>
        </fieldset>

        <fieldset className="worker-service-form-section" disabled={saving || Boolean(success)}>
          <legend>Pricing</legend>
          <div className="worker-profile-grid">
            <label className="worker-profile-field">
              <span>Per Hour Charge (₹) <small>Optional if per day is provided</small></span>
              <div className="worker-currency-input">
                <span aria-hidden="true">₹</span>
                <input
                  ref={(element) => { fieldRefs.current.hourlyRate = element }}
                  type="number"
                  min="0"
                  max="10000000"
                  step="0.01"
                  value={form.hourlyRate}
                  onChange={updateField('hourlyRate')}
                  placeholder="0.00"
                  aria-invalid={Boolean(getFieldError('hourlyRate') || getFieldError('pricing'))}
                  aria-describedby={[
                    getFieldError('hourlyRate') ? 'worker-hourly-rate-error' : '',
                    getFieldError('pricing') ? 'worker-pricing-error' : '',
                  ].filter(Boolean).join(' ') || undefined}
                />
              </div>
              {getFieldError('hourlyRate') && <small id="worker-hourly-rate-error" className="worker-form-error">{getFieldError('hourlyRate')}</small>}
            </label>
            <label className="worker-profile-field">
              <span>Per Day Charge (₹) <small>Optional if per hour is provided</small></span>
              <div className="worker-currency-input">
                <span aria-hidden="true">₹</span>
                <input
                  ref={(element) => { fieldRefs.current.dailyRate = element }}
                  type="number"
                  min="0"
                  max="10000000"
                  step="0.01"
                  value={form.dailyRate}
                  onChange={updateField('dailyRate')}
                  placeholder="0.00"
                  aria-invalid={Boolean(getFieldError('dailyRate') || getFieldError('pricing'))}
                  aria-describedby={[
                    getFieldError('dailyRate') ? 'worker-daily-rate-error' : '',
                    getFieldError('pricing') ? 'worker-pricing-error' : '',
                  ].filter(Boolean).join(' ') || undefined}
                />
              </div>
              {getFieldError('dailyRate') && <small id="worker-daily-rate-error" className="worker-form-error">{getFieldError('dailyRate')}</small>}
            </label>
            {getFieldError('pricing') && <small id="worker-pricing-error" className="worker-form-error worker-profile-field--full">{getFieldError('pricing')}</small>}
          </div>
        </fieldset>

        <fieldset className="worker-service-form-section" disabled={saving || Boolean(success)}>
          <legend>Location &amp; Service Radius</legend>
          <div className="worker-profile-grid">
            <div className="worker-profile-field worker-profile-field--full">
              <span>Service Location</span>
              <LocationPicker
                location={form.location}
                inputRef={(element) => { fieldRefs.current.locationAddress = element }}
                onSelect={handleLocationSelect}
                error={getFieldError('locationAddress') || getFieldError('latitude') || getFieldError('longitude')}
              />
            </div>
            <label className="worker-profile-field">
              <span>Service Radius</span>
              <div className="worker-unit-input">
                <input
                  ref={(element) => { fieldRefs.current.radiusKm = element }}
                  type="number"
                  min="0.1"
                  max="500"
                  step="0.1"
                  value={form.radiusKm}
                  onChange={updateField('radiusKm')}
                  required
                  aria-invalid={Boolean(getFieldError('radiusKm'))}
                  aria-describedby={getFieldError('radiusKm') ? 'worker-radius-error' : undefined}
                />
                <span>km</span>
              </div>
              {getFieldError('radiusKm') && <small id="worker-radius-error" className="worker-form-error">{getFieldError('radiusKm')}</small>}
            </label>
          </div>
        </fieldset>

        <fieldset className="worker-service-form-section" disabled={saving || Boolean(success)}>
          <legend>Working Hours</legend>
          <div className="worker-profile-grid">
            <label className="worker-profile-field">
              <span>Start Time</span>
              <input
                ref={(element) => { fieldRefs.current.startTime = element }}
                type="time"
                value={form.startTime}
                onChange={updateField('startTime')}
                required
                aria-invalid={Boolean(getFieldError('workingHours') || getFieldError('timeZone'))}
                aria-describedby={getFieldError('workingHours') ? 'worker-working-hours-error' : getFieldError('timeZone') ? 'worker-time-zone-error' : undefined}
              />
            </label>
            <label className="worker-profile-field">
              <span>End Time</span>
              <input
                ref={(element) => { fieldRefs.current.endTime = element }}
                type="time"
                value={form.endTime}
                onChange={updateField('endTime')}
                required
                aria-invalid={Boolean(getFieldError('workingHours'))}
                aria-describedby={getFieldError('workingHours') ? 'worker-working-hours-error' : undefined}
              />
            </label>
            {getFieldError('workingHours') && <small id="worker-working-hours-error" className="worker-form-error worker-profile-field--full">{getFieldError('workingHours')}</small>}
            {getFieldError('timeZone') && <small id="worker-time-zone-error" className="worker-form-error worker-profile-field--full">{getFieldError('timeZone')}</small>}
          </div>
        </fieldset>

        <fieldset className="worker-service-form-section" disabled={saving || Boolean(success)}>
          <legend>Available Days</legend>
          <p className="worker-form-section-hint">Choose all the days you are available to provide this service.</p>
          <div className="worker-available-days">
            <label className="worker-day-option">
              <input
                ref={(element) => { fieldRefs.current.availableDays = element }}
                type="checkbox"
                checked={form.availableDays.length === availableDays.length}
                onChange={() => toggleDay('All Days')}
                aria-invalid={Boolean(getFieldError('availableDays'))}
                aria-describedby={getFieldError('availableDays') ? 'worker-available-days-error' : undefined}
              />
              <span>All Days</span>
            </label>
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
          {getFieldError('availableDays') && <small id="worker-available-days-error" className="worker-form-error">{getFieldError('availableDays')}</small>}
        </fieldset>

        <fieldset className="worker-service-form-section" disabled={saving || Boolean(success)}>
          <legend>Service Images</legend>
          <ServiceImageUploader
            images={images}
            onChange={setImages}
            error={imageError || getFieldError('images')}
            focusRef={(element) => { fieldRefs.current.images = element }}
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
