const assert = require('node:assert/strict')
const express = require('express')
const test = require('node:test')
const workerRoutes = require('../src/routes/workerRoutes')

test('worker booking and conversation endpoints reject unauthenticated visitors', async (context) => {
  const app = express()
  app.use(express.json())
  app.use('/api/workers', workerRoutes)
  const server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener))
  })
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  }))

  const { port } = server.address()
  const requests = [
    { path: '/api/workers/requests' },
    { path: '/api/workers/bookings' },
    { path: '/api/workers/requests/507f1f77bcf86cd799439011', method: 'PATCH', body: '{"status":"accepted"}' },
    { path: '/api/workers/conversations' },
    { path: '/api/workers/conversations', method: 'POST', body: '{"bookingId":"507f1f77bcf86cd799439011"}' },
    { path: '/api/workers/conversations/507f1f77bcf86cd799439011/messages' },
    { path: '/api/workers/conversations/507f1f77bcf86cd799439011/messages', method: 'POST', body: '{"text":"hello"}' },
    { path: '/api/workers/conversations/507f1f77bcf86cd799439011/read', method: 'PATCH' },
    { path: '/api/workers/portal-counts' },
    { path: '/api/workers/notifications' },
    { path: '/api/workers/notifications/read', method: 'PATCH' },
  ]
  for (const request of requests) {
    const response = await fetch(`http://127.0.0.1:${port}${request.path}`, request)
    assert.equal(response.status, 401, `${request.path} should require worker authentication`)
  }
})
