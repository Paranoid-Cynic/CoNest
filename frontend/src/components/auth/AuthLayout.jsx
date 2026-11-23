import './AuthLayout.css'

function AuthLayout({ children, title, description }) {
  return (
    <main className="auth-page">
      <div className="auth-card">
        <header className="auth-header">
          <p className="auth-eyebrow">CoNest Community</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        {children}
      </div>
    </main>
  )
}

export default AuthLayout
