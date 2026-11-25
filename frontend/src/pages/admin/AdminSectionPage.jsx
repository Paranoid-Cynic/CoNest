import PlaceholderPage from '../../components/common/PlaceholderPage.jsx'

const sectionContent = {
  users: {
    title: 'Users',
    description: 'Manage CoNest community accounts from the admin portal.',
  },
  workers: {
    title: 'Workers',
    description: 'View and manage worker accounts in the CoNest community.',
  },
  bookings: {
    title: 'Bookings',
    description: 'Review and manage service bookings across the community.',
  },
  reviews: {
    title: 'Reviews',
    description: 'Review feedback shared by CoNest community members.',
  },
  complaints: {
    title: 'Complaints',
    description: 'Review and manage complaints submitted to the community.',
  },
  notifications: {
    title: 'Notifications',
    description: 'Manage updates and announcements for the community.',
  },
  settings: {
    title: 'Settings',
    description: 'Manage settings for the CoNest admin portal.',
  },
}

function AdminSectionPage({ section }) {
  const content = sectionContent[section]

  return <PlaceholderPage title={content.title} description={content.description} />
}

export default AdminSectionPage
