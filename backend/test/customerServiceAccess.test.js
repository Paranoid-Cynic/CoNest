const assert = require('node:assert/strict')
const express = require('express')
const test = require('node:test')
const customerRoutes = require('../src/routes/customerRoutes')

test('customer service and booking endpoints reject unauthenticated visitors', async (context) => {
  const app = express()
  app.use('/api/customers', customerRoutes)
  const server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener))
  })
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  }))

  const { port } = server.address()
  const requests = [
    { path: '/api/customers/services?category=Home%20%26%20Household' },
    { path: '/api/customers/services?name=Plumbing' },
    { path: '/api/customers/services/507f1f77bcf86cd799439011' },
    { path: '/api/customers/bookings', method: 'POST', body: '{}' },
  ]
  for (const request of requests) {
    const response = await fetch(`http://127.0.0.1:${port}${request.path}`, request)
    assert.equal(response.status, 401, `${request.path} should require customer authentication`)
  }
})
