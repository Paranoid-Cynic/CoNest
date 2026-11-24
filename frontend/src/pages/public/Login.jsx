import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import AuthLayout from '../../components/auth/AuthLayout.jsx'
import PasswordField from '../../components/auth/PasswordField.jsx'
import api from '../../services/api.js'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const { setSession, isAuthenticated, user } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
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
    if (!form.email.trim()) nextErrors.email = 'Email address is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (!form.password) nextErrors.password = 'Password is required.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    setServerError('')
    try {
      const { data } = await api.post('/auth/login', form)
      setSession({ token: data.token, user: data.user })
      if (data.user.role === 'worker') navigate('/worker/dashboard', { replace: true })
      else if (data.user.role === 'admin') navigate('/admin/dashboard', { replace: true })
      else navigate('/homepage', { replace: true })
    } catch (error) {
      setServerError(error.response?.data?.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome Back!"
      description="Sign in to your CoNest account and stay connected with your community."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && <p className="auth-error" role="alert">{serverError}</p>}
        <div className="auth-field">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            className="auth-input auth-input--no-toggle"
            type="email"
            value={form.email}
            onChange={updateField('email')}
            placeholder="you@example.com"
            autoComplete="email"
          />
          {errors.email && <span className="auth-field-error">{errors.email}</span>}
        </div>
        <PasswordField
          id="password"
          label="Password"
          value={form.password}
          onChange={updateField('password')}
          error={errors.password}
          placeholder="Enter your password"
        />
        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>
      <p className="auth-link login-signup-link">
        Don&apos;t have an account? <Link to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  )
}

export default Login
