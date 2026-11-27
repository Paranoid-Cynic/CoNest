const assert = require('node:assert/strict')
const test = require('node:test')
const { normalizeServiceInput, validateServiceInput } = require('../src/controllers/workerServiceController')
const { SERVICE_CATEGORIES, SERVICE_NAMES, SERVICE_CATEGORY_BY_NAME } = require('../src/constants/services')

const validService = () => ({
  businessName: '',
  name: 'Cleaning Services',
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

test('normalizes the add-service multipart fields and safely defaults an unsupported generated time zone', () => {
  const service = normalizeServiceInput({
    businessName: '',
    name: '  cleaning   services ',
    experienceYears: '0',
    hourlyRate: '',
    dailyRate: '500',
    locationAddress: 'Central Bengaluru',
    latitude: '12.9',
    longitude: '77.6',
    radiusKm: '10',
    startTime: '09:00',
    endTime: '17:00',
    timeZone: 'Invalid/GeneratedZone',
    availableDays: JSON.stringify(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  })

  assert.equal(service.name, 'Cleaning Services')
  assert.equal(service.category, 'Home & Household')
  assert.equal(service.experienceYears, 0)
  assert.equal(service.dailyRate, 500)
  assert.equal(service.hourlyRate, undefined)
  assert.equal(service.timeZone, 'UTC')
  assert.deepEqual(validateServiceInput(service), {})
})

test('reports specific messages for missing required service fields', () => {
  const service = normalizeServiceInput({
    name: '',
    experienceYears: '',
    hourlyRate: '',
    dailyRate: '',
    locationAddress: '',
    latitude: '',
    longitude: '',
    radiusKm: '',
    startTime: '',
    endTime: '',
    availableDays: '[]',
  })
  const errors = validateServiceInput(service)

  assert.equal(errors.name, 'Please select a service name.')
  assert.equal(errors.pricing, 'Please enter an hourly rate or daily rate.')
  assert.equal(errors.locationAddress, 'Please enter your service location.')
  assert.equal(errors.availableDays, 'Please select at least one valid available day.')
})

test('uses the same service and category options as the landing page', async () => {
  const { serviceCategories } = await import('../../frontend/src/data/services.js')
  assert.deepEqual(SERVICE_CATEGORIES, serviceCategories.map((category) => category.title))
  assert.deepEqual(SERVICE_NAMES, serviceCategories.flatMap((category) => category.services.map((service) => service.name)))
  assert.deepEqual(SERVICE_CATEGORY_BY_NAME, Object.fromEntries(serviceCategories.flatMap((category) => (
    category.services.map((service) => [service.name, category.title])
  ))))
})

test('rejects invalid service names, negative values, missing prices, and invalid availability', () => {
  const service = validService()
  service.name = 'Other'
  service.experienceYears = -1
  service.hourlyRate = undefined
  service.radiusKm = 0
  service.location.latitude = 91
  service.workingHours.end = service.workingHours.start
  service.availableDays = ['Monday', 'Monday']

  const errors = validateServiceInput(service)

  assert.ok(errors.name)
  assert.ok(errors.experienceYears)
  assert.ok(errors.pricing)
  assert.ok(errors.radiusKm)
  assert.ok(errors.latitude)
  assert.ok(errors.workingHours)
  assert.ok(errors.availableDays)
})
