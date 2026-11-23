import PortalLayout from './PortalLayout.jsx'

function CustomerLayout() {
  return (
    <PortalLayout
      title="Customer Portal"
      links={[{ label: 'Dashboard', to: '/customer/dashboard' }]}
    />
  )
}

export default CustomerLayout
