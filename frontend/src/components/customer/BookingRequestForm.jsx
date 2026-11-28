import { useState } from 'react'
import { CheckCircle2, Clock3 } from 'lucide-react'
import { createCustomerBooking } from '../../services/customerApi.js'

const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const todayInTimeZone = (timeZone) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date()).map((part) => [part.type, part.value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
}).format(amount)

function BookingRequestForm({ service }) {
  const availableRateTypes = [
    service.hourlyRate !== undefined && service.hourlyRate !== null ? 'hourly' : null,
    service.dailyRate !== undefined && service.dailyRate !== null ? 'daily' : null,
  ].filter(Boolean)
  const [rateType, setRateType] = useState(availableRateTypes[0])
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [duration, setDuration] = useState('1')
  const [serviceAddress, setServiceAddress] = useState(service.location.address || '')
  const [instructions, setInstructions] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const timeZone = service.timeZone || 'UTC'
  const rate = rateType === 'hourly' ? service.hourlyRate : service.dailyRate
  const total = Number(duration) * rate
  const maxDuration = rateType === 'hourly' ? 12 : 30

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (saving || success) return
    const dateAsUtc = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00.000Z`) : null
    const dateIsValid = dateAsUtc && !Number.isNaN(dateAsUtc.getTime()) && dateAsUtc.toISOString().slice(0, 10) === date
    const selectedDay = dateIsValid ? weekdayNames[dateAsUtc.getUTCDay()] : ''
    const numericDuration = Number(duration)
    const validDuration = Number.isInteger(numericDuration) && numericDuration >= 1 && numericDuration <= maxDuration
    const daysToCheck = rateType === 'daily' && validDuration ? numericDuration : 1
    const allDaysAvailable = Boolean(selectedDay) && Array.from({ length: daysToCheck }, (_, offset) => {
      const currentDay = new Date(dateAsUtc.getTime() + offset * 24 * 60 * 60 * 1000)
      return service.availableDays.includes(weekdayNames[currentDay.getUTCDay()])
    }).every(Boolean)
    const timeInMinutes = /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
      ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
      : -1
    const endTimeInMinutes = Number(service.workingHours.end.slice(0, 2)) * 60
      + Number(service.workingHours.end.slice(3, 5))
    if (!dateIsValid || !allDaysAvailable || !time || timeInMinutes < 0
      || time < service.workingHours.start || time >= service.workingHours.end
      || (rateType === 'hourly' && timeInMinutes + numericDuration * 60 > endTimeInMinutes)
      || !validDuration) {
      setError('Choose an available date, time, and service duration.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const response = await createCustomerBooking({
        serviceId: service.publicId,
        date,
        time,
        rateType,
        duration: numericDuration,
        serviceAddress,
        instructions,
      })
      setSuccess(response.message)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to send your booking request. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (!availableRateTypes.length) {
    return <p className="customer-booking-unavailable">This service has no current pricing options.</p>
  }

  if (success) {
    return (
      <div className="customer-booking-success" role="status">
        <CheckCircle2 size={22} aria-hidden="true" />
        <div>
          <strong>Request sent</strong>
          <p>{success}</p>
        </div>
      </div>
    )
  }

  return (
    <form className="customer-booking-form" onSubmit={handleSubmit} noValidate>
      {error && <p className="customer-booking-error" role="alert">{error}</p>}
      {availableRateTypes.length > 1 && (
        <label>
          <span>Pricing option</span>
          <select value={rateType} onChange={(event) => setRateType(event.target.value)}>
            <option value="hourly">Per hour</option>
            <option value="daily">Per day</option>
          </select>
        </label>
      )}
      <label>
        <span>Preferred date</span>
        <input type="date" min={todayInTimeZone(timeZone)} value={date} onChange={(event) => setDate(event.target.value)} required />
      </label>
      <label>
        <span>Preferred start time <small>{timeZone}</small></span>
        <input type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
      </label>
      <label>
        <span>Duration ({rateType === 'hourly' ? 'hours' : 'days'})</span>
        <input type="number" min="1" max={maxDuration} step="1" value={duration} onChange={(event) => setDuration(event.target.value)} required />
      </label>
      <label>
        <span>Service address</span>
        <input type="text" maxLength="300" value={serviceAddress} onChange={(event) => setServiceAddress(event.target.value)} required />
      </label>
      <label>
        <span>Additional instructions <small>Optional</small></span>
        <textarea maxLength="1000" rows="3" value={instructions} onChange={(event) => setInstructions(event.target.value)} />
      </label>
      <div className="customer-booking-total">
        <span>Estimated total</span>
        <strong>{formatCurrency(Number.isFinite(total) ? total : 0)}</strong>
      </div>
      <p className="customer-booking-availability">
        <Clock3 size={15} aria-hidden="true" />
        {service.availableDays.join(', ')} · {service.workingHours.start}–{service.workingHours.end}
      </p>
      <button className="customer-book-now-button" type="submit" disabled={saving}>
        {saving ? 'Sending request…' : 'Confirm Booking Request'}
      </button>
    </form>
  )
}

export default BookingRequestForm
