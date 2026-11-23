import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout.jsx'
import PasswordField from '../../components/auth/PasswordField.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import api from '../../services/api.js'

function Register() {
  const navigate = useNavigate()
  const { setSession, isAuthenticated, user } = useAuth()
  const [form, setForm] = useState({ fullName: '', email: '', phoneNumber: '', password: '', confirmPassword: '' })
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

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.'
    if (!form.email.trim()) nextErrors.email = 'Email address is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (!form.phoneNumber.trim()) nextErrors.phoneNumber = 'Phone number is required.'
    if (!form.password) nextErrors.password = 'Password is required.'
    else if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'
    if (!form.confirmPassword) nextErrors.confirmPassword = 'Please confirm your password.'
    else if (form.confirmPassword !== form.password) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    setServerError('')
    try {
      const { data } = await api.post('/auth/register', {
        fullName: form.fullName,
        email: form.email,
        phoneNumber: form.phoneNumber,
        password: form.password,
      })
      setSession({ token: data.token, user: data.user })
      navigate('/homepage', { replace: true })
    } catch (error) {
      if (error.response?.data?.message) {
        setServerError(error.response.data.message)
      } else if (error.request) {
        setServerError('Unable to reach the CoNest server. Please make sure the backend is running and try again.')
      } else {
        setServerError(error.message || 'Unable to create your account. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Join the CoNest Community"
      description="Create your account and discover trusted local services within your community."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && <p className="auth-error" role="alert">{serverError}</p>}
        <div className="auth-field">
          <label htmlFor="fullName">Full Name</label>
          <input id="fullName" className="auth-input auth-input--no-toggle" value={form.fullName} onChange={updateField('fullName')} placeholder="Your full name" autoComplete="name" />
          {errors.fullName && <span className="auth-field-error">{errors.fullName}</span>}
        </div>
        <div className="auth-field">
          <label htmlFor="email">Email Address</label>
          <input id="email" className="auth-input auth-input--no-toggle" type="email" value={form.email} onChange={updateField('email')} placeholder="you@example.com" autoComplete="email" />
          {errors.email && <span className="auth-field-error">{errors.email}</span>}
        </div>
        <div className="auth-field">
          <label htmlFor="phoneNumber">Phone Number</label>
          <input id="phoneNumber" className="auth-input auth-input--no-toggle" type="tel" value={form.phoneNumber} onChange={updateField('phoneNumber')} placeholder="Your phone number" autoComplete="tel" />
          {errors.phoneNumber && <span className="auth-field-error">{errors.phoneNumber}</span>}
        </div>
        <PasswordField id="password" label="Password" value={form.password} onChange={updateField('password')} error={errors.password} placeholder="Create a password" />
        <PasswordField id="confirmPassword" label="Confirm Password" value={form.confirmPassword} onChange={updateField('confirmPassword')} error={errors.confirmPassword} placeholder="Repeat your password" />
        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>
      <p className="auth-link">Already have an account? <Link to="/login">Login</Link></p>
    </AuthLayout>
  )
}

export default Register
