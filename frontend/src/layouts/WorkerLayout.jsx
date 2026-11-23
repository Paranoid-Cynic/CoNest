import PortalLayout from './PortalLayout.jsx'

function WorkerLayout() {
  return (
    <PortalLayout
      title="Worker Portal"
      links={[{ label: 'Dashboard', to: '/worker/dashboard' }]}
    />
  )
}

export default WorkerLayout
