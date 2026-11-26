const assert = require('node:assert/strict')
const test = require('node:test')
const { validateServiceInput } = require('../src/controllers/workerServiceController')
const { SERVICE_CATEGORIES } = require('../src/constants/services')

const validService = () => ({
  businessName: '',
  name: 'Home cleaning',
  category: 'Home & Household',
  experienceYears: 0,
  hourlyRate: 500,
  dailyRate: undefined,
  location: { address: 'Central Bengaluru', latitude: 0, longitude: 0 },
  radiusKm: 10,
  workingHours: { start: '09:00', end: '17:00' },
  timeZone: 'Asia/Kolkata',
  availableDays: ['Monday', 'Wednesday'],
})

test('accepts a service with one valid pricing option and selected location', () => {
  assert.deepEqual(validateServiceInput(validService()), {})
})

test('uses the same category options as the landing page', async () => {
  const { serviceCategories } = await import('../../frontend/src/data/services.js')
  assert.deepEqual(SERVICE_CATEGORIES, serviceCategories.map((category) => category.title))
})

test('rejects invalid categories, negative values, missing prices, and invalid availability', () => {
  const service = validService()
  service.category = 'Other'
  service.experienceYears = -1
  service.hourlyRate = undefined
  service.radiusKm = 0
  service.location.latitude = 91
  service.workingHours.end = service.workingHours.start
  service.availableDays = ['Monday', 'Monday']

  const errors = validateServiceInput(service)

  assert.ok(errors.category)
  assert.ok(errors.experienceYears)
  assert.ok(errors.pricing)
  assert.ok(errors.radiusKm)
  assert.ok(errors.latitude)
  assert.ok(errors.workingHours)
  assert.ok(errors.availableDays)
})
