import api from './api.js'

export async function registerWorker(profile) {
  const { data } = await api.post('/workers/register', profile)
  return data
}

export async function getWorkerProfile() {
  const { data } = await api.get('/workers/me')
  return data.worker
}

export async function updateWorkerProfile(profile) {
  const { data } = await api.patch('/workers/me', profile)
  return data.worker
}

export async function changeWorkerPassword(passwords) {
  const { data } = await api.patch('/workers/me/password', passwords)
  return data
}

export async function getWorkerDashboard() {
  const { data } = await api.get('/workers/dashboard')
  return data
}

export async function getWorkerReviews() {
  const { data } = await api.get('/workers/reviews')
  return data.reviews
}

export async function getWorkerService(serviceId) {
  const { data } = await api.get(`/workers/services/${serviceId}`)
  return data.service
}

export async function createWorkerService(serviceFormData) {
  const { data } = await api.post('/workers/services', serviceFormData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function updateWorkerService(serviceId, serviceFormData) {
  const { data } = await api.patch(`/workers/services/${serviceId}`, serviceFormData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteWorkerService(serviceId) {
  const { data } = await api.delete(`/workers/services/${serviceId}`)
  return data
}

export function getServiceImageUrl(imagePath) {
  if (!imagePath) return ''
  const apiOrigin = new URL(api.defaults.baseURL, window.location.origin).origin
  return new URL(imagePath, apiOrigin).toString()
}
