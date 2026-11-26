const assert = require('node:assert/strict')
const test = require('node:test')
const {
  dateWeekday,
  isScheduleAvailable,
  wallClockToDate,
} = require('../src/controllers/customerServiceController')

test('resolves service-local booking times to UTC', () => {
  const scheduled = wallClockToDate('2026-11-26', '10:00', 'Asia/Kolkata')

  assert.equal(scheduled.weekday, 'Thursday')
  assert.equal(scheduled.date.toISOString(), '2026-11-26T04:30:00.000Z')
})

test('rejects invalid dates, time zones, and nonexistent daylight-saving times', () => {
  assert.equal(dateWeekday('2026-02-30'), null)
  assert.equal(wallClockToDate('2026-11-26', '10:00', 'Unknown/Zone'), null)
  assert.equal(wallClockToDate('2026-03-08', '02:30', 'America/New_York'), null)
})

test('daily bookings require availability on every requested day', () => {
  assert.equal(isScheduleAvailable('2026-11-26', 2, 'daily', ['Thursday', 'Friday']), true)
  assert.equal(isScheduleAvailable('2026-11-26', 2, 'daily', ['Thursday']), false)
})
