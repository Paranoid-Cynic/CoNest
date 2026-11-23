import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import './PrimaryButton.css'

function PrimaryButton({ children, to, href, variant = 'primary', showArrow = true, onClick }) {
  const className = `primary-button primary-button--${variant}`
  const content = <>{children}{showArrow && <ArrowRight aria-hidden="true" size={17} />}</>

  if (to) return <Link className={className} to={to} onClick={onClick}>{content}</Link>
  if (href) return <a className={className} href={href} onClick={onClick}>{content}</a>
  return <button className={className} type="button" onClick={onClick}>{content}</button>
}

export default PrimaryButton
