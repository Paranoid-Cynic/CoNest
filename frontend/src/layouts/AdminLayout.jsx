import PortalLayout from './PortalLayout.jsx'

function AdminLayout() {
  return (
    <PortalLayout
      title="Society Admin Portal"
      links={[{ label: 'Dashboard', to: '/society-admin/dashboard' }]}
    />
  )
}

export default AdminLayout
