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
