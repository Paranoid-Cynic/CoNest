import { House } from 'lucide-react'
import { Link } from 'react-router-dom'
import FooterColumn from './FooterColumn.jsx'
import './Footer.css'

const copyrightYear = '2026'

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="content-width">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="brand" to="/" aria-label="CoNest home">
              <span className="brand-mark"><House aria-hidden="true" size={19} strokeWidth={2.2} /></span>
              <span>CoNest</span>
            </Link>
            <p>Trusted Hands. Stronger Communities.</p>
          </div>
          <FooterColumn title="Platform" links={[
            ['Home', '/'], ['About Us', '/about'], ['Explore Services', '/#services'], ['How It Works', '/#how-it-works'],
          ]} />
          <FooterColumn title="For Customers" links={[
            ['Browse Services', '/#services'], ['Login', '/login'], ['Register', '/register'],
          ]} />
          <FooterColumn title="For Workers" links={[
            ['Become a Worker', '/join-as-worker'], ['Worker Login', '/login'],
          ]} />
          <FooterColumn title="Support" links={[
            ['Help Centre', '/help'], ['Contact Us', '/contact'], ['Privacy Policy', '/privacy'], ['Terms & Conditions', '/terms'],
          ]} />
        </div>
        <div className="footer-bottom">
          <span>© {copyrightYear} CoNest. All rights reserved.</span>
          <span>Cooperative-powered local services</span>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
