import { useState } from 'react'
import { CheckCircle2, LockKeyhole } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { changeWorkerPassword } from '../../services/workerApi.js'
import './WorkerPortal.css'

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/

function WorkerSettings() {
  const { user } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (saving) return
    if (!currentPassword) {
      setError('Enter your current password.')
      return
    }
    if (!passwordPattern.test(newPassword)) {
      setError('Use 8+ characters with uppercase, lowercase, and a number.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const response = await changeWorkerPassword({ currentPassword, newPassword })
      setSuccess(response.message)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update your password. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="worker-portal-main worker-settings-page">
      <header className="worker-page-heading">
        <p className="worker-eyebrow">Worker portal</p>
        <h1>Account settings</h1>
        <p>Manage your sign-in security and account information.</p>
      </header>

      <section className="worker-portal-card worker-settings-card">
        <div className="worker-settings-heading">
          <span className="worker-card-icon"><LockKeyhole size={19} aria-hidden="true" /></span>
          <div>
            <h2>Change password</h2>
            <p>Use a strong password that you don't use for other accounts.</p>
          </div>
        </div>
        {error && <p className="worker-notice worker-notice--error" role="alert">{error}</p>}
        {success && <p className="worker-notice worker-notice--success" role="status"><CheckCircle2 size={17} aria-hidden="true" />{success}</p>}
        <form className="worker-password-form" onSubmit={handleSubmit}>
          <label className="worker-profile-field">
            <span>Account email</span>
            <input value={user?.email || ''} readOnly aria-readonly="true" />
          </label>
          <label className="worker-profile-field">
            <span>Current password</span>
            <input type="password" value={currentPassword} onChange={(event) => { setCurrentPassword(event.target.value); setError(''); setSuccess('') }} autoComplete="current-password" required />
          </label>
          <label className="worker-profile-field">
            <span>New password <small>8+ characters, uppercase, lowercase, and a number</small></span>
            <input type="password" value={newPassword} onChange={(event) => { setNewPassword(event.target.value); setError(''); setSuccess('') }} autoComplete="new-password" required />
          </label>
          <label className="worker-profile-field">
            <span>Confirm new password</span>
            <input type="password" value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setError(''); setSuccess('') }} autoComplete="new-password" required />
          </label>
          <button className="worker-save-button" type="submit" disabled={saving}>{saving ? 'Updating password...' : 'Update password'}</button>
        </form>
      </section>
    </main>
  )
}

export default WorkerSettings
