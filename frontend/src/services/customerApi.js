import api from './api.js'

export async function getCustomerServices(category) {
  const { data } = await api.get('/customers/services', { params: { category } })
  return data.services
}

export async function getCustomerServicesByName(name) {
  const { data } = await api.get('/customers/services', { params: { name } })
  return data.services
}

export async function getCustomerService(serviceId) {
  const { data } = await api.get(`/customers/services/${serviceId}`)
  return data.service
}

export async function createCustomerBooking(booking) {
  const { data } = await api.post('/customers/bookings', booking)
  return data
}

export function getCustomerServiceImageUrl(imagePath) {
  if (!imagePath) return ''
  const apiOrigin = new URL(api.defaults.baseURL, window.location.origin).origin
  return new URL(imagePath, apiOrigin).toString()
}
