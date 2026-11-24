import api from './api.js'

export async function loginAdmin(credentials) {
  const { data } = await api.post('/auth/admin-login', credentials)
  return data
}
