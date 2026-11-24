import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout.jsx'
import PasswordField from '../../components/auth/PasswordField.jsx'
import { ADMIN_EMAIL } from '../../constants/auth.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { loginAdmin } from '../../services/adminApi.js'
import './AdminLogin.css'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function AdminLogin() {
  const navigate = useNavigate()
  const { setSession, isAuthenticated, user } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return

    if (user?.role === 'admin' && user.email?.trim().toLowerCase() === ADMIN_EMAIL
      && !['suspended', 'rejected'].includes(user.accountStatus)) {
      navigate('/admin/dashboard', { replace: true })
    }
  }, [isAuthenticated, navigate, user?.accountStatus, user?.email, user?.role])

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setServerError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return

    const nextErrors = {}
    if (!form.email.trim()) nextErrors.email = 'Email address is required.'
    else if (!emailPattern.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!form.password) nextErrors.password = 'Password is required.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    setServerError('')
    try {
      const data = await loginAdmin({
        email: form.email.trim(),
        password: form.password,
      })
      if (data.user?.role !== 'admin' || data.user.email?.toLowerCase() !== ADMIN_EMAIL) {
        setServerError('This account is not authorized for administrator access.')
        return
      }

      setSession({ token: data.token, user: data.user })
      navigate('/admin/dashboard', { replace: true })
    } catch (error) {
      setServerError(error.response?.data?.message || (error.request
        ? 'Unable to reach the CoNest server. Please try again when it is available.'
        : 'Unable to sign in. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Administrator sign in"
      description="Sign in to the CoNest administration portal."
      eyebrow="CoNest Administration"
    >
      <form className="auth-form admin-login-form" onSubmit={handleSubmit} noValidate>
        {serverError && <p className="auth-error" role="alert">{serverError}</p>}
        <div className="auth-field">
          <label htmlFor="admin-email">Administrator email</label>
          <input
            id="admin-email"
            className="auth-input auth-input--no-toggle"
            type="email"
            value={form.email}
            onChange={updateField('email')}
            placeholder="name@example.com"
            autoComplete="username"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'admin-email-error' : undefined}
          />
          {errors.email && <span id="admin-email-error" className="auth-field-error">{errors.email}</span>}
        </div>
        <PasswordField
          id="admin-password"
          label="Password"
          value={form.password}
          onChange={updateField('password')}
          error={errors.password}
          placeholder="Enter your administrator password"
          autoComplete="current-password"
        />
        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default AdminLogin
