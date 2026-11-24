import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, CheckCircle2 } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout.jsx'
import PasswordField from '../../components/auth/PasswordField.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { registerWorker } from '../../services/workerApi.js'
import './WorkerRegistration.css'

const initialForm = {
  fullName: '',
  email: '',
  phoneNumber: '',
  password: '',
  confirmPassword: '',
  address: '',
  serviceType: '',
  skills: '',
  experienceYears: '',
  about: '',
  availability: '',
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/

function WorkerRegistration() {
  const navigate = useNavigate()
  const { setSession, isAuthenticated, user } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return
    const destination = user?.role === 'worker'
      ? '/worker/dashboard'
      : user?.role === 'admin'
        ? '/admin/dashboard'
        : '/homepage'
    navigate(destination, { replace: true })
  }, [isAuthenticated, navigate, user?.role])

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setServerError('')
  }

  const validate = () => {
    const nextErrors = {}
    if (form.fullName.trim().length < 2 || form.fullName.trim().length > 100) {
      nextErrors.fullName = 'Enter your name (2 to 100 characters).'
    }
    if (!form.email.trim()) nextErrors.email = 'Email address is required.'
    else if (!emailPattern.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.'

    const normalizedPhone = form.phoneNumber.replace(/[\s().-]/g, '')
    if (!/^\+?[1-9]\d{6,14}$/.test(normalizedPhone)) {
      nextErrors.phoneNumber = 'Enter a valid phone number with 7 to 15 digits.'
    }
    if (!passwordPattern.test(form.password)) {
      nextErrors.password = 'Use 8+ characters with uppercase, lowercase, and a number.'
    }
    if (!form.confirmPassword) nextErrors.confirmPassword = 'Please confirm your password.'
    else if (form.confirmPassword !== form.password) nextErrors.confirmPassword = 'Passwords do not match.'
    if (form.address.trim().length < 4 || form.address.trim().length > 200) {
      nextErrors.address = 'Enter an address between 4 and 200 characters.'
    }
    if (form.serviceType.trim().length < 2 || form.serviceType.trim().length > 80) {
      nextErrors.serviceType = 'Enter a service type between 2 and 80 characters.'
    }
    const skills = form.skills.split(',').map((skill) => skill.trim()).filter(Boolean)
    if (!skills.length || skills.length > 20 || skills.some((skill) => skill.length > 40)) {
      nextErrors.skills = 'Add 1 to 20 skills, separated by commas.'
    }
    if (form.experienceYears === '' || !Number.isInteger(Number(form.experienceYears))
      || Number(form.experienceYears) < 0 || Number(form.experienceYears) > 60) {
      nextErrors.experienceYears = 'Enter a whole number between 0 and 60.'
    }
    if (form.about.trim().length < 20 || form.about.trim().length > 500) {
      nextErrors.about = 'Write between 20 and 500 characters.'
    }
    if (!form.availability) nextErrors.availability = 'Choose your availability.'
    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return

    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    setServerError('')
    try {
      const data = await registerWorker({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        password: form.password,
        address: form.address.trim(),
        serviceType: form.serviceType.trim(),
        skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
        experienceYears: Number(form.experienceYears),
        about: form.about.trim(),
        availability: form.availability,
      })
      setSession({ token: data.token, user: data.user })
      navigate('/worker/dashboard', { replace: true })
    } catch (error) {
      const response = error.response?.data
      if (response?.errors) setErrors(response.errors)
      setServerError(response?.message || (error.request
        ? 'Unable to reach the CoNest server. Please try again when it is available.'
        : 'Unable to submit your application. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Work with your community"
      description="Tell us about your services and experience to create your worker profile."
      wide
    >
      <div className="worker-registration-intro">
        <span className="worker-registration-icon"><BriefcaseBusiness size={22} aria-hidden="true" /></span>
        <div>
          <strong>A few details to get started</strong>
          <p>Your account is ready to use after signup. You can update your worker profile anytime.</p>
        </div>
      </div>
      <form className="auth-form worker-registration-form" onSubmit={handleSubmit} noValidate>
        {serverError && <p className="auth-error" role="alert">{serverError}</p>}

        <fieldset className="worker-form-section">
          <legend>Personal details</legend>
          <div className="worker-form-grid">
            <div className="auth-field">
              <label htmlFor="worker-fullName">Full name</label>
              <input id="worker-fullName" className="auth-input auth-input--no-toggle" value={form.fullName} onChange={updateField('fullName')} autoComplete="name" aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? 'worker-fullName-error' : undefined} />
              {errors.fullName && <span id="worker-fullName-error" className="auth-field-error">{errors.fullName}</span>}
            </div>
            <div className="auth-field">
              <label htmlFor="worker-email">Email address</label>
              <input id="worker-email" className="auth-input auth-input--no-toggle" type="email" value={form.email} onChange={updateField('email')} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'worker-email-error' : undefined} />
              {errors.email && <span id="worker-email-error" className="auth-field-error">{errors.email}</span>}
            </div>
            <div className="auth-field">
              <label htmlFor="worker-phoneNumber">Phone number</label>
              <input id="worker-phoneNumber" className="auth-input auth-input--no-toggle" type="tel" value={form.phoneNumber} onChange={updateField('phoneNumber')} autoComplete="tel" aria-invalid={Boolean(errors.phoneNumber)} aria-describedby={errors.phoneNumber ? 'worker-phoneNumber-error' : undefined} />
              {errors.phoneNumber && <span id="worker-phoneNumber-error" className="auth-field-error">{errors.phoneNumber}</span>}
            </div>
            <div className="auth-field">
              <label htmlFor="worker-address">Location / address</label>
              <input id="worker-address" className="auth-input auth-input--no-toggle" value={form.address} onChange={updateField('address')} autoComplete="street-address" aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'worker-address-error' : undefined} />
              {errors.address && <span id="worker-address-error" className="auth-field-error">{errors.address}</span>}
            </div>
          </div>
        </fieldset>

        <fieldset className="worker-form-section">
          <legend>Your services</legend>
          <div className="worker-form-grid">
            <div className="auth-field">
              <label htmlFor="worker-serviceType">Type of work</label>
              <input id="worker-serviceType" className="auth-input auth-input--no-toggle" value={form.serviceType} onChange={updateField('serviceType')} placeholder="e.g. Home cleaning" aria-invalid={Boolean(errors.serviceType)} aria-describedby={errors.serviceType ? 'worker-serviceType-error' : undefined} />
              {errors.serviceType && <span id="worker-serviceType-error" className="auth-field-error">{errors.serviceType}</span>}
            </div>
            <div className="auth-field">
              <label htmlFor="worker-experienceYears">Years of experience</label>
              <input id="worker-experienceYears" className="auth-input auth-input--no-toggle" type="number" min="0" max="60" step="1" value={form.experienceYears} onChange={updateField('experienceYears')} aria-invalid={Boolean(errors.experienceYears)} aria-describedby={errors.experienceYears ? 'worker-experienceYears-error' : undefined} />
              {errors.experienceYears && <span id="worker-experienceYears-error" className="auth-field-error">{errors.experienceYears}</span>}
            </div>
            <div className="auth-field worker-form-grid__full">
              <label htmlFor="worker-skills">Skills</label>
              <input id="worker-skills" className="auth-input auth-input--no-toggle" value={form.skills} onChange={updateField('skills')} placeholder="e.g. Deep cleaning, laundry, organizing" aria-invalid={Boolean(errors.skills)} aria-describedby={errors.skills ? 'worker-skills-error' : 'worker-skills-hint'} />
              <span id="worker-skills-hint" className="worker-field-hint">Separate each skill with a comma.</span>
              {errors.skills && <span id="worker-skills-error" className="auth-field-error">{errors.skills}</span>}
            </div>
            <div className="auth-field worker-form-grid__full">
              <label htmlFor="worker-about">About your experience</label>
              <textarea id="worker-about" className="auth-input worker-textarea" value={form.about} onChange={updateField('about')} maxLength="500" rows="4" placeholder="Share what you do and what customers can expect." aria-invalid={Boolean(errors.about)} aria-describedby={errors.about ? 'worker-about-error' : 'worker-about-hint'} />
              <span id={errors.about ? 'worker-about-error' : 'worker-about-hint'} className={errors.about ? 'auth-field-error' : 'worker-field-hint'}>
                {errors.about || `${form.about.length}/500 characters (at least 20).`}
              </span>
            </div>
            <div className="auth-field worker-form-grid__full">
              <label htmlFor="worker-availability">Availability</label>
              <select id="worker-availability" className="auth-input worker-select" value={form.availability} onChange={updateField('availability')} aria-invalid={Boolean(errors.availability)} aria-describedby={errors.availability ? 'worker-availability-error' : undefined}>
                <option value="">Select your availability</option>
                <option value="Weekdays">Weekdays</option>
                <option value="Weekends">Weekends</option>
                <option value="Evenings">Evenings</option>
                <option value="Full-time">Full-time</option>
                <option value="Flexible">Flexible</option>
              </select>
              {errors.availability && <span id="worker-availability-error" className="auth-field-error">{errors.availability}</span>}
            </div>
          </div>
        </fieldset>

        <fieldset className="worker-form-section">
          <legend>Secure your account</legend>
          <p className="worker-section-caption">Use at least 8 characters, including uppercase, lowercase, and a number.</p>
          <div className="worker-form-grid">
            <PasswordField id="worker-password" label="Password" value={form.password} onChange={updateField('password')} error={errors.password} placeholder="Create a strong password" />
            <PasswordField id="worker-confirmPassword" label="Confirm password" value={form.confirmPassword} onChange={updateField('confirmPassword')} error={errors.confirmPassword} placeholder="Enter your password again" />
          </div>
        </fieldset>

        <button className="auth-submit worker-submit" type="submit" disabled={loading}>
          {loading ? 'Submitting application...' : 'Create worker account'}
        </button>
      </form>
      <p className="auth-link worker-registration-login">
        Already have a CoNest account? <Link to="/login">Log in</Link>
      </p>
      <p className="worker-application-note"><CheckCircle2 size={16} aria-hidden="true" /> Your details are securely stored and only used for your worker profile.</p>
    </AuthLayout>
  )
}

export default WorkerRegistration
