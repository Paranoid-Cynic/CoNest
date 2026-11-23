function PlaceholderPage({ title, description, children }) {
  return (
    <section className="content-width py-5">
      <div className="placeholder-panel p-4 p-md-5">
        <p className="text-success fw-semibold text-uppercase small mb-2">
          Project foundation
        </p>
        <h1 className="h2 mb-3">{title}</h1>
        <p className="text-secondary mb-0">{description}</p>
        {children}
      </div>
    </section>
  )
}

export default PlaceholderPage
