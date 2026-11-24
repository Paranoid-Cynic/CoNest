import './AuthLayout.css'

function AuthLayout({ children, title, description, eyebrow = 'CoNest Community', wide = false }) {
  return (
    <main className="auth-page">
      <div className={`auth-card${wide ? ' auth-card--wide' : ''}`}>
        <header className="auth-header">
          <p className="auth-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        {children}
      </div>
    </main>
  )
}

export default AuthLayout
