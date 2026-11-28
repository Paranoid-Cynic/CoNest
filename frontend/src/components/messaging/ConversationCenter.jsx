import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MessageCircle, Send } from 'lucide-react'
import {
  getCustomerConversations,
  getCustomerMessages,
  markCustomerConversationRead,
  sendCustomerMessage,
} from '../../services/customerApi.js'
import {
  getWorkerConversations,
  getWorkerMessages,
  markWorkerConversationRead,
  sendWorkerMessage,
} from '../../services/workerApi.js'
import { usePortalCounts } from '../../context/usePortalCounts.js'
import './ConversationCenter.css'

const pollingInterval = 4000

const formatTime = (date) => new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
}).format(new Date(date))

const formatPreviewTime = (date) => {
  if (!date) return ''
  const messageDate = new Date(date)
  const today = new Date()
  return messageDate.toDateString() === today.toDateString()
    ? formatTime(messageDate)
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(messageDate)
}

const getInitials = (name = '') => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0].toUpperCase())
  .join('') || 'C'

function ConversationCenter({ role, user }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryConversationId = searchParams.get('conversation') || ''
  const [conversations, setConversations] = useState([])
  const [messageState, setMessageState] = useState({ conversationId: '', items: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sendError, setSendError] = useState('')
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const { refreshCounts } = usePortalCounts()
  const messagesEndRef = useRef(null)
  const selectedId = conversations.some((item) => String(item.id) === queryConversationId)
    ? queryConversationId
    : ''
  const selectedConversation = conversations.find((item) => String(item.id) === selectedId)
  const messages = messageState.conversationId === selectedId ? messageState.items : []
  const messagesLoading = Boolean(selectedId && messageState.conversationId !== selectedId)
  const api = useMemo(() => role === 'worker'
    ? {
      list: getWorkerConversations,
      getMessages: getWorkerMessages,
      sendMessage: sendWorkerMessage,
      markRead: markWorkerConversationRead,
    }
    : {
      list: getCustomerConversations,
      getMessages: getCustomerMessages,
      sendMessage: sendCustomerMessage,
      markRead: markCustomerConversationRead,
    }, [role])

  const refreshConversations = useCallback(async () => {
    const updated = await api.list()
    setConversations(updated)
    return updated
  }, [api])

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const updated = await api.list()
        if (active) {
          setConversations(updated)
          setError('')
        }
      } catch (requestError) {
        if (active) setError(requestError.response?.data?.message || 'Unable to load conversations.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    const timer = window.setInterval(() => {
      api.list()
        .then((updated) => {
          if (active) {
            setConversations(updated)
            setError('')
          }
        })
        .catch((requestError) => {
          if (active) setError(requestError.response?.data?.message || 'Unable to refresh conversations.')
        })
    }, pollingInterval)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [api])

  useEffect(() => {
    if (!selectedId) {
      return undefined
    }
    let active = true
    const loadMessages = async () => {
      try {
        const updatedMessages = await api.getMessages(selectedId)
        if (!active) return
        setMessageState({ conversationId: selectedId, items: updatedMessages })
        const hasUnreadIncoming = updatedMessages.some((message) => (
          String(message.sender) !== String(user?.id) && !message.readAt
        ))
        await api.markRead(selectedId)
        if (active) {
          setConversations((current) => current.map((conversation) => (
            String(conversation.id) === selectedId ? { ...conversation, unreadCount: 0 } : conversation
          )))
        }
        if (hasUnreadIncoming) await refreshCounts()
      } catch (requestError) {
        if (active) setSendError(requestError.response?.data?.message || 'Unable to load this conversation.')
      }
    }
    loadMessages()
    const timer = window.setInterval(loadMessages, 2500)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [api, refreshCounts, selectedId, user?.id])

  useEffect(() => {
    if (messageState.conversationId === selectedId && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: messageState.items.length > 1 ? 'smooth' : 'auto',
      })
    }
  }, [messageState, selectedId])

  const chooseConversation = (conversationId) => {
    setSendError('')
    setSearchParams({ conversation: conversationId })
  }

  const send = async (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !selectedId || sending) return
    setSending(true)
    setSendError('')
    try {
      const message = await api.sendMessage(selectedId, text)
      setMessageState((current) => ({
        conversationId: selectedId,
        items: [...(current.conversationId === selectedId ? current.items : []), message],
      }))
      setDraft('')
      await refreshConversations()
    } catch (requestError) {
      setSendError(requestError.response?.data?.message || 'Unable to send your message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const getCounterpart = (conversation) => role === 'worker'
    ? conversation.customer
    : conversation.worker?.user

  const counterpartName = selectedConversation
    ? getCounterpart(selectedConversation)?.fullName || 'CoNest member'
    : ''

  return (
    <div className={`conversation-center${selectedId ? ' has-selection' : ''}`}>
      <aside className="conversation-sidebar" aria-label="Conversations">
        <header className="conversation-sidebar-heading">
          <div>
            <p>CoNest inbox</p>
            <h1>Messages</h1>
          </div>
          <span className="conversation-total">{conversations.length}</span>
        </header>
        {error && <p className="conversation-error" role="alert">{error}</p>}
        {loading ? (
          <p className="conversation-list-state" role="status">Loading conversations…</p>
        ) : conversations.length ? (
          <div className="conversation-list">
            {conversations.map((conversation) => {
              const person = getCounterpart(conversation)
              const name = person?.fullName || 'CoNest member'
              return (
                <button
                  type="button"
                  className={`conversation-list-item${String(conversation.id) === selectedId ? ' is-selected' : ''}`}
                  key={conversation.id}
                  onClick={() => chooseConversation(String(conversation.id))}
                  aria-current={String(conversation.id) === selectedId ? 'page' : undefined}
                >
                  <span className="conversation-avatar" aria-hidden="true">{getInitials(name)}</span>
                  <span className="conversation-list-copy">
                    <span className="conversation-list-topline">
                      <strong>{name}</strong>
                      <time>{formatPreviewTime(conversation.lastMessageAt)}</time>
                    </span>
                    <span className="conversation-service-name">{conversation.service?.name || 'Service conversation'}</span>
                    <span className="conversation-preview">{conversation.lastMessage || 'Start a conversation'}</span>
                  </span>
                  {conversation.unreadCount > 0 && (
                    <span className="conversation-unread" aria-label={`${conversation.unreadCount} unread messages`}>
                      {conversation.unreadCount}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="conversation-list-empty">
            <span><MessageCircle size={23} aria-hidden="true" /></span>
            <strong>No conversations yet</strong>
            <p>Messages about your bookings will show up here.</p>
          </div>
        )}
      </aside>

      <section className="conversation-chat" aria-label={selectedConversation ? `Chat with ${counterpartName}` : 'Chat'}>
        {selectedConversation ? (
          <>
            <header className="conversation-chat-header">
              <button
                type="button"
                className="conversation-back-button"
                onClick={() => setSearchParams({})}
                aria-label="Back to conversations"
              >
                ‹
              </button>
              <span className="conversation-avatar" aria-hidden="true">{getInitials(counterpartName)}</span>
              <div>
                <h2>{counterpartName}</h2>
                <p>{selectedConversation.service?.name || 'CoNest service'}</p>
              </div>
              <span className="conversation-online-dot" aria-label="Conversation updates automatically" />
            </header>
            <div className="conversation-messages" aria-live="polite">
              {messagesLoading && !messages.length ? (
                <p className="conversation-list-state" role="status">Loading messages…</p>
              ) : messages.length ? (
                <>
                  <div className="conversation-day-label">Your conversation</div>
                  {messages.map((message) => {
                    const sentByMe = String(message.sender) === String(user?.id)
                    return (
                      <div className={`message-row${sentByMe ? ' is-sent' : ''}`} key={message._id || message.id}>
                        <article className={`message-bubble${sentByMe ? ' message-bubble--sent' : ''}`}>
                          <p>{message.text}</p>
                          <span>
                            <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
                            {sentByMe && message.readAt && <span className="message-seen"> · Seen</span>}
                          </span>
                        </article>
                      </div>
                    )
                  })}
                </>
              ) : (
                <div className="conversation-start">
                  <span><MessageCircle size={24} aria-hidden="true" /></span>
                  <strong>Say hello to {counterpartName}</strong>
                  <p>Send a message to get the conversation started.</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            {sendError && <p className="conversation-send-error" role="alert">{sendError}</p>}
            <form className="conversation-compose" onSubmit={send}>
              <input
                type="text"
                value={draft}
                maxLength={2000}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write a message…"
                aria-label="Write a message"
              />
              <button type="submit" disabled={!draft.trim() || sending} aria-label="Send message">
                <Send size={18} aria-hidden="true" />
                <span>{sending ? 'Sending' : 'Send'}</span>
              </button>
            </form>
          </>
        ) : (
          <div className="conversation-chat-empty">
            <span><MessageCircle size={30} aria-hidden="true" /></span>
            <h2>Your messages, all in one place</h2>
            <p>Choose a conversation to continue chatting. New messages update automatically.</p>
          </div>
        )}
      </section>
    </div>
  )
}

export default ConversationCenter
