import { Link } from 'react-router-dom'

function FooterColumn({ title, links }) {
  return (
    <div className="footer-column">
      <h3>{title}</h3>
      {links.map(([label, to]) => (
        <Link key={label} to={to}>{label}</Link>
      ))}
    </div>
  )
}

export default FooterColumn
