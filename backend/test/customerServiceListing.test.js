const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const test = require('node:test')
const Review = require('../src/models/Review')
const Service = require('../src/models/Service')
const { getAvailableServices } = require('../src/controllers/customerServiceController')

const createService = (accountStatus, name = 'Plumbing') => ({
  _id: new mongoose.Types.ObjectId(),
  publicId: `public-${accountStatus}`,
  name,
  description: '',
  category: 'Home Maintenance',
  businessName: 'Local Repairs',
  experienceYears: 4,
  hourlyRate: 450,
  dailyRate: undefined,
  location: { address: 'Central Bengaluru', latitude: 12.9, longitude: 77.6 },
  radiusKm: 10,
  workingHours: { start: '09:00', end: '17:00' },
  timeZone: 'Asia/Kolkata',
  availableDays: ['Monday', 'Tuesday'],
  images: [],
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  worker: {
    _id: new mongoose.Types.ObjectId(),
    profileImage: null,
    user: { fullName: 'CoNest Professional', accountStatus },
  },
})

const createResponse = () => ({
  statusCode: 200,
  status(code) {
    this.statusCode = code
    return this
  },
  json(body) {
    this.body = body
    return this
  },
})

test('rejects unknown service names before querying the database', async () => {
  const originalFind = Service.find
  Service.find = () => {
    throw new Error('The database should not be queried for an invalid service name.')
  }
  try {
    const response = createResponse()
    await getAvailableServices({ query: { name: 'Unknown service' } }, response)
    assert.equal(response.statusCode, 400)
    assert.equal(response.body.message, 'Choose a valid service name.')
  } finally {
    Service.find = originalFind
  }
})

test('matches normalized service names, includes pending workers, and excludes suspended or rejected workers', async () => {
  const originalFind = Service.find
  const originalAggregate = Review.aggregate
  const activeService = createService('active')
  const pendingService = createService('pending', '  pLuMbInG  ')
  pendingService.category = 'Transportation'
  const approvedService = createService('approved')
  const suspendedService = createService('suspended')
  const rejectedService = createService('rejected')
  let actualFilter
  Service.find = (filter) => {
    actualFilter = filter
    return {
      populate() { return this },
      sort: async () => [activeService, pendingService, approvedService, suspendedService, rejectedService],
    }
  }
  Review.aggregate = async () => []

  try {
    const response = createResponse()
    await getAvailableServices({ query: { name: '  pLuMbInG  ' } }, response)

    assert.equal(actualFilter.name.$options, 'i')
    assert.ok(new RegExp(actualFilter.name.$regex, actualFilter.name.$options).test('Plumbing'))
    assert.ok(new RegExp(actualFilter.name.$regex, actualFilter.name.$options).test('  pLuMbInG  '))
    assert.equal(new RegExp(actualFilter.name.$regex, actualFilter.name.$options).test('Plumbings'), false)
    assert.equal(response.statusCode, 200)
    assert.equal(response.body.services.length, 3)
    assert.deepEqual(response.body.services.map((service) => service.publicId), [
      'public-active',
      'public-pending',
      'public-approved',
    ])
    assert.equal(response.body.services[1].name, 'Plumbing')
    assert.equal(response.body.services[1].category, 'Home Maintenance')
    assert.equal(response.body.services[0].worker.name, 'CoNest Professional')
    for (const service of response.body.services) {
      assert.equal('id' in service, false)
      assert.equal('id' in service.worker, false)
      assert.equal(JSON.stringify(response.body).includes(String(service._id)), false)
      assert.equal(JSON.stringify(response.body).includes(String(service.worker._id)), false)
    }
  } finally {
    Service.find = originalFind
    Review.aggregate = originalAggregate
  }
})
