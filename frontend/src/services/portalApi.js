import api from './api.js'

const routeFor = (role) => role === 'worker' ? '/workers' : '/customers'

export async function getPortalCounts(role) {
  const { data } = await api.get(`${routeFor(role)}/portal-counts`)
  return data
}

export async function getPortalNotifications(role) {
  const { data } = await api.get(`${routeFor(role)}/notifications`)
  return data.notifications
}

export async function markPortalNotificationsRead(role) {
  const { data } = await api.patch(`${routeFor(role)}/notifications/read`)
  return data
}
