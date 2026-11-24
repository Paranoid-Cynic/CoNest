import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

function PasswordField({ id, label, value, onChange, error, placeholder, autoComplete }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap">
        <input
          id={id}
          className="auth-input"
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete || (id === 'password' ? 'current-password' : 'new-password')}
        />
        <button
          className="password-toggle"
          type="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <span className="auth-field-error">{error}</span>}
    </div>
  )
}

export default PasswordField
