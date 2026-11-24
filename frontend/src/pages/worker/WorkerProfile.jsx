import { useEffect, useState } from 'react'
import { CheckCircle2, Save } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { getWorkerProfile, updateWorkerProfile } from '../../services/workerApi.js'
import './WorkerPortal.css'

const profileFields = ['fullName', 'email', 'phoneNumber', 'address', 'serviceType', 'skills', 'experienceYears', 'about', 'availability']

function WorkerProfile() {
  const { updateUser } = useAuth()
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    getWorkerProfile()
      .then((profile) => {
        if (!active) return
        setForm({
          ...profile,
          skills: profile.skills.join(', '),
          experienceYears: String(profile.experienceYears),
        })
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load your profile.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setError('')
    setSuccess('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (saving || !form) return
    const skills = form.skills.split(',').map((skill) => skill.trim()).filter(Boolean)
    if (!form.fullName.trim() || !form.email.trim() || !form.phoneNumber.trim()
      || !form.address.trim() || !form.serviceType.trim() || !skills.length
      || !Number.isInteger(Number(form.experienceYears)) || !form.about.trim() || !form.availability) {
      setError('Please complete each profile field before saving.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const updatedProfile = await updateWorkerProfile({
        ...Object.fromEntries(profileFields.filter((field) => !['skills', 'experienceYears'].includes(field)).map((field) => [field, form[field]])),
        skills,
        experienceYears: Number(form.experienceYears),
      })
      updateUser({
        fullName: updatedProfile.fullName,
        email: updatedProfile.email,
        accountStatus: updatedProfile.accountStatus,
      })
      setForm({ ...updatedProfile, skills: updatedProfile.skills.join(', '), experienceYears: String(updatedProfile.experienceYears) })
      setSuccess('Your profile has been updated.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save your profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <main className="worker-portal-main"><p className="worker-loading" role="status">Loading your profile...</p></main>
  if (!form) return <main className="worker-portal-main"><p className="worker-notice worker-notice--error" role="alert">{error || 'Worker profile was not found.'}</p></main>

  return (
    <main className="worker-portal-main worker-profile-page">
      <header className="worker-page-heading">
        <p className="worker-eyebrow">Worker portal</p>
        <h1>My profile</h1>
        <p>Keep your details, services, and availability current.</p>
      </header>

      <form className="worker-portal-card worker-profile-form" onSubmit={handleSubmit} noValidate>
        {error && <p className="worker-notice worker-notice--error" role="alert">{error}</p>}
        {success && <p className="worker-notice worker-notice--success" role="status"><CheckCircle2 size={17} aria-hidden="true" />{success}</p>}

        <fieldset className="worker-profile-section">
          <legend>Personal details</legend>
          <div className="worker-profile-grid">
            <label className="worker-profile-field">
              <span>Full name</span>
              <input value={form.fullName} onChange={updateField('fullName')} autoComplete="name" required maxLength="100" />
            </label>
            <label className="worker-profile-field">
              <span>Email address</span>
              <input type="email" value={form.email} onChange={updateField('email')} autoComplete="email" required />
            </label>
            <label className="worker-profile-field">
              <span>Phone number</span>
              <input type="tel" value={form.phoneNumber} onChange={updateField('phoneNumber')} autoComplete="tel" required />
            </label>
            <label className="worker-profile-field">
              <span>Location / address</span>
              <input value={form.address} onChange={updateField('address')} autoComplete="street-address" required maxLength="200" />
            </label>
          </div>
        </fieldset>

        <fieldset className="worker-profile-section">
          <legend>Services and experience</legend>
          <div className="worker-profile-grid">
            <label className="worker-profile-field">
              <span>Type of work</span>
              <input value={form.serviceType} onChange={updateField('serviceType')} required maxLength="80" />
            </label>
            <label className="worker-profile-field">
              <span>Years of experience</span>
              <input type="number" min="0" max="60" step="1" value={form.experienceYears} onChange={updateField('experienceYears')} required />
            </label>
            <label className="worker-profile-field worker-profile-field--full">
              <span>Skills <small>Separate skills with commas</small></span>
              <input value={form.skills} onChange={updateField('skills')} required />
            </label>
            <label className="worker-profile-field worker-profile-field--full">
              <span>About you</span>
              <textarea value={form.about} onChange={updateField('about')} minLength="20" maxLength="500" rows="4" required />
            </label>
            <label className="worker-profile-field">
              <span>Availability</span>
              <select value={form.availability} onChange={updateField('availability')} required>
                <option value="Weekdays">Weekdays</option>
                <option value="Weekends">Weekends</option>
                <option value="Evenings">Evenings</option>
                <option value="Full-time">Full-time</option>
                <option value="Flexible">Flexible</option>
              </select>
            </label>
          </div>
        </fieldset>

        <div className="worker-profile-actions">
          <span>Account status: <strong>{['active', 'approved', 'pending'].includes(form.accountStatus) ? 'Active' : form.accountStatus}</strong></span>
          <button className="worker-save-button" type="submit" disabled={saving}>
            <Save size={17} aria-hidden="true" />
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </main>
  )
}

export default WorkerProfile
