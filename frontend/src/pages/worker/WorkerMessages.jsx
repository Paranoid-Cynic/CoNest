import { useAuth } from '../../context/AuthContext.jsx'
import ConversationCenter from '../../components/messaging/ConversationCenter.jsx'

function WorkerMessages() {
  const { user } = useAuth()
  return (
    <main className="worker-portal-main worker-messages-main">
      <ConversationCenter role="worker" user={user} />
    </main>
  )
}

export default WorkerMessages
