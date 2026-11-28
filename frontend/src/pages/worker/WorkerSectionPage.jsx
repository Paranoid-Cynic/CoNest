import PlaceholderPage from '../../components/common/PlaceholderPage.jsx'
import WorkerRequests from './WorkerRequests.jsx'
import WorkerBookings from './WorkerBookings.jsx'
import NotificationsList from '../../components/notifications/NotificationsList.jsx'

const sectionContent = {
  requests: {
    title: 'Requests',
    description: 'Worker request management is not available yet. New requests will appear here when the service is introduced.',
  },
  bookings: {
    title: 'Bookings',
    description: 'Worker booking management is not available yet. Your bookings will appear here when the service is introduced.',
  },
  calendar: {
    title: 'Calendar',
    description: 'Your work calendar is not available yet. Availability tools will appear here when the service is introduced.',
  },
  reviews: {
    title: 'Reviews',
    description: 'Worker reviews are not available yet. Feedback will appear here when the service is introduced.',
  },
  notifications: {
    title: 'Notifications',
    description: 'Worker notifications are not available yet. Updates will appear here when the service is introduced.',
  },
}

function WorkerSectionPage({ section }) {
  if (section === 'requests') return <WorkerRequests />
  if (section === 'bookings') return <WorkerBookings />
  if (section === 'notifications') {
    return <main className="worker-portal-main"><NotificationsList role="worker" /></main>
  }
  const content = sectionContent[section]

  return <PlaceholderPage title={content.title} description={content.description} />
}

export default WorkerSectionPage
