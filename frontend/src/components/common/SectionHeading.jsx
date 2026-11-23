import './SectionHeading.css'

function SectionHeading({ eyebrow, title, description, align = 'left', inverse = false }) {
  return (
    <header className={`section-heading section-heading--${align}${inverse ? ' section-heading--inverse' : ''}`}>
      {eyebrow && <p className="section-heading__eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {description && <p className="section-heading__description">{description}</p>}
    </header>
  )
}

export default SectionHeading
