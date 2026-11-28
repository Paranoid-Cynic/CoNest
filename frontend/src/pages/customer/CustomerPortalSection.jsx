import { ArrowLeft, Bell, CalendarDays, Heart, MessageCircle, Settings, Star, UserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import CustomerPortalNav from '../../components/customer/CustomerPortalNav.jsx'
import CustomerBookings from '../../components/customer/CustomerBookings.jsx'
import ConversationCenter from '../../components/messaging/ConversationCenter.jsx'
import NotificationsList from '../../components/notifications/NotificationsList.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import './CustomerPortalSection.css'

const sections = {
  '/my-bookings': {
    title: 'My Bookings',
    description: 'Track upcoming appointments and the latest status of your service requests.',
    Icon: CalendarDays,
  },
  '/saved': {
    title: 'Saved Professionals',
    description: 'Keep trusted professionals close at hand by saving them for later.',
    Icon: Heart,
  },
  '/messages': {
    title: 'Messages',
    description: 'Chat with service professionals and keep every booking conversation in one place.',
    Icon: MessageCircle,
  },
  '/notifications': {
    title: 'Notifications',
    description: 'Important updates about your bookings and service providers will appear here.',
    Icon: Bell,
  },
  '/my-reviews': {
    title: 'My Reviews',
    description: 'The reviews you leave for completed services will be available here.',
    Icon: Star,
  },
  '/profile': {
    title: 'My Profile',
    description: 'Customer profile management is coming soon.',
    Icon: UserRound,
  },
  '/settings': {
    title: 'Settings',
    description: 'Customer account settings are coming soon.',
    Icon: Settings,
  },
}

function CustomerPortalSection() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const section = sections[pathname]
  const Icon = section.Icon

  return (
    <main className="customer-home customer-section-page">
      <CustomerPortalNav />
      {pathname === '/messages' ? (
        <section className="customer-messages-content" aria-label="Customer messages">
          <ConversationCenter role="customer" user={user} />
        </section>
      ) : pathname === '/my-bookings' ? (
        <section className="customer-bookings-content" aria-labelledby="customer-section-title">
          <header className="customer-bookings-heading">
            <span className="customer-section-icon"><Icon size={24} strokeWidth={1.8} aria-hidden="true" /></span>
            <p className="customer-section-eyebrow">Customer portal</p>
            <h1 id="customer-section-title">{section.title}</h1>
            <p className="customer-section-description">{section.description}</p>
          </header>
          <CustomerBookings />
        </section>
      ) : pathname === '/notifications' ? (
        <section className="customer-bookings-content" aria-label="Customer notifications">
          <NotificationsList role="customer" />
        </section>
      ) : (
        <section className="customer-section-content" aria-labelledby="customer-section-title">
          <div className="customer-section-card">
            <span className="customer-section-icon"><Icon size={24} strokeWidth={1.8} aria-hidden="true" /></span>
            <p className="customer-section-eyebrow">Customer portal</p>
            <h1 id="customer-section-title">{section.title}</h1>
            <p className="customer-section-description">{section.description}</p>
            <Link className="customer-section-back" to="/homepage">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </section>
      )}
    </main>
  )
}

export default CustomerPortalSection
