const { randomUUID } = require('node:crypto')
const mongoose = require('mongoose')
const Booking = require('../models/Booking')
const Review = require('../models/Review')
const Service = require('../models/Service')
const Notification = require('../models/Notification')
const {
  SERVICE_CATEGORIES,
  SERVICE_CATEGORY_BY_NAME,
  canonicalServiceName,
  serviceNamePattern,
} = require('../constants/services')

const activeBookingStatuses = ['accepted', 'confirmed', 'in_progress']
const listableWorkerStatuses = ['active', 'approved', 'pending']
const datePattern = /^\d{4}-\d{2}-\d{2}$/
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/
const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const millisecondsPerHour = 60 * 60 * 1000
const millisecondsPerDay = 24 * millisecondsPerHour

const servicePopulation = {
  path: 'worker',
  select: 'user experienceYears',
  populate: { path: 'user', select: 'fullName accountStatus' },
}

const isAvailableWorker = (worker) => Boolean(
  worker?.user && listableWorkerStatuses.includes(worker.user.accountStatus),
)

const isBookableService = (service) => Boolean(
  service
  && canonicalServiceName(service.name)
  && isAvailableWorker(service.worker)
  && service.workingHours?.start
  && service.workingHours?.end
  && service.availableDays?.length
  && (service.hourlyRate !== undefined && service.hourlyRate !== null
    || service.dailyRate !== undefined && service.dailyRate !== null),
)

const serializeReview = (review) => ({
  customerName: review.customer?.fullName || 'CoNest customer',
  rating: review.rating,
  description: review.comment,
  date: review.createdAt,
})

const ensurePublicServiceId = async (service) => {
  if (service.publicId) return service.publicId

  const publicId = randomUUID()
  const result = await service.collection.updateOne(
    { _id: service._id, publicId: { $in: [null] } },
    { $set: { publicId } },
  )
  if (result.matchedCount) {
    service.publicId = publicId
    return publicId
  }

  const storedService = await service.collection.findOne(
    { _id: service._id },
    { projection: { publicId: 1 } },
  )
  if (!storedService?.publicId) throw new Error('Unable to assign a public service reference.')
  service.publicId = storedService.publicId
  return service.publicId
}

const serviceReferenceFilter = (reference) => ({
  $or: [
    { publicId: reference },
    ...(mongoose.isValidObjectId(reference) ? [{ _id: reference }] : []),
  ],
})

const ratingSummaries = async (workerIds) => {
  if (!workerIds.length) return new Map()
  const summaries = await Review.aggregate([
    { $match: { worker: { $in: workerIds } } },
    {
      $group: {
        _id: '$worker',
        average: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ])
  return new Map(summaries.map((summary) => [
    String(summary._id),
    { average: Number(summary.average.toFixed(1)), count: summary.count },
  ]))
}

const serializeService = (service, rating = { average: null, count: 0 }) => {
  const name = canonicalServiceName(service.name)
  return {
    publicId: service.publicId,
    name,
    description: service.description || '',
    category: SERVICE_CATEGORY_BY_NAME[name],
    businessName: service.businessName || '',
    experienceYears: service.experienceYears,
    hourlyRate: service.hourlyRate,
    dailyRate: service.dailyRate,
    location: service.location,
    radiusKm: service.radiusKm,
    workingHours: service.workingHours,
    timeZone: service.timeZone || 'UTC',
    availableDays: service.availableDays,
    images: service.images,
    worker: {
      name: service.worker.user.fullName,
      profileImage: service.worker.profileImage || null,
      rating: rating.average,
      reviewCount: rating.count,
    },
    createdAt: service.createdAt,
  }
}

const getAvailableServices = async (req, res) => {
  let filter
  let selectedService
  const category = req.query.category
  if (req.query.name !== undefined) {
    selectedService = canonicalServiceName(req.query.name)
    if (!selectedService) {
      return res.status(400).json({ message: 'Choose a valid service name.' })
    }
    filter = { name: { $regex: serviceNamePattern(selectedService), $options: 'i' } }
  } else if (SERVICE_CATEGORIES.includes(category)) {
    filter = { category }
  } else {
    return res.status(400).json({ message: 'Choose a valid service category.' })
  }

  try {
    const services = await Service.find(filter).populate(servicePopulation).sort({ createdAt: -1 })
    const availableServices = services.filter(isBookableService)
    await Promise.all(availableServices.map(ensurePublicServiceId))
    const summaries = await ratingSummaries(availableServices.map((service) => service.worker._id))
    return res.json({
      name: selectedService,
      category: category || undefined,
      services: availableServices.map((service) => serializeService(
        service,
        summaries.get(String(service.worker._id)) || { average: null, count: 0 },
      )),
    })
  } catch (error) {
    console.error('Customer service listing failed:', error)
    return res.status(500).json({ message: 'Unable to load providers for this service right now.' })
  }
}

const getAvailableService = async (req, res) => {
  try {
    const service = await Service.findOne(serviceReferenceFilter(req.params.serviceId)).populate(servicePopulation)
    if (!isBookableService(service)) {
      return res.status(404).json({ message: 'This service is not available.' })
    }
    await ensurePublicServiceId(service)

    const [summaries, reviews] = await Promise.all([
      ratingSummaries([service.worker._id]),
      Review.find({ worker: service.worker._id })
        .populate('customer', 'fullName')
        .sort({ createdAt: -1 })
        .limit(10),
    ])
    const rating = summaries.get(String(service.worker._id)) || { average: null, count: 0 }
    return res.json({
      service: {
        ...serializeService(service, rating),
        reviews: reviews.map(serializeReview),
      },
    })
  } catch (error) {
    console.error('Customer service detail lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load this service right now.' })
  }
}

const dateWeekday = (date) => {
  if (typeof date !== 'string' || !datePattern.test(date)) return null
  const parsed = new Date(`${date}T00:00:00.000Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return null
  return weekdayNames[parsed.getUTCDay()]
}

const wallClockToDate = (date, time, timeZone) => {
  const weekday = dateWeekday(date)
  if (!weekday || typeof time !== 'string' || !timePattern.test(time)) return null

  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const desiredTime = Date.UTC(year, month - 1, day, hour, minute)
  let timestamp = desiredTime

  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const parts = Object.fromEntries(formatter.formatToParts(new Date(timestamp))
        .filter((part) => part.type !== 'literal')
        .map((part) => [part.type, Number(part.value)]))
      const localTimeAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)
      const adjustment = desiredTime - localTimeAsUtc
      if (adjustment === 0) return { date: new Date(timestamp), weekday }
      timestamp += adjustment
    }
  } catch {
    return null
  }
  return null
}

const bookingDurationMilliseconds = (rateType, duration) => (
  duration * (rateType === 'daily' ? millisecondsPerDay : millisecondsPerHour)
)

const isScheduleAvailable = (date, duration, rateType, availableDays) => {
  const daysToCheck = rateType === 'daily' ? duration : 1
  const firstDay = new Date(`${date}T00:00:00.000Z`)
  for (let offset = 0; offset < daysToCheck; offset += 1) {
    const day = new Date(firstDay.getTime() + offset * millisecondsPerDay)
    if (!availableDays.includes(weekdayNames[day.getUTCDay()])) return false
  }
  return true
}

const createCustomerBooking = async (req, res) => {
  const { serviceId, date, time, rateType } = req.body || {}
  if (req.body?.instructions !== undefined && typeof req.body.instructions !== 'string') {
    return res.status(400).json({ message: 'Booking instructions must be text.' })
  }
  const serviceAddress = typeof req.body?.serviceAddress === 'string' ? req.body.serviceAddress.trim() : ''
  const instructions = typeof req.body?.instructions === 'string' ? req.body.instructions.trim() : ''
  const duration = Number(req.body?.duration)

  if (typeof serviceId !== 'string' || !serviceId.trim() || serviceId.length > 100) {
    return res.status(400).json({ message: 'Choose a valid service.' })
  }
  if (!['hourly', 'daily'].includes(rateType) || !Number.isInteger(duration)
    || duration < 1 || duration > (rateType === 'hourly' ? 12 : 30)) {
    return res.status(400).json({ message: 'Choose a valid booking duration and price option.' })
  }
  if (typeof date !== 'string' || typeof time !== 'string' || !timePattern.test(time)) {
    return res.status(400).json({ message: 'Choose a valid booking date and time.' })
  }
  if (serviceAddress.length < 4 || serviceAddress.length > 300 || instructions.length > 1000) {
    return res.status(400).json({ message: 'Enter a valid service address and keep instructions under 1000 characters.' })
  }

  try {
    const service = await Service.findOne(serviceReferenceFilter(serviceId)).populate(servicePopulation)
    if (!isBookableService(service)) {
      return res.status(404).json({ message: 'This service is no longer available.' })
    }

    const rate = rateType === 'hourly' ? service.hourlyRate : service.dailyRate
    if (rate === undefined || rate === null) {
      return res.status(400).json({ message: 'The selected pricing option is not available for this service.' })
    }
    const scheduled = wallClockToDate(date, time, service.timeZone || 'UTC')
    const timeInMinutes = Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
    const endTimeInMinutes = Number(service.workingHours.end.slice(0, 2)) * 60
      + Number(service.workingHours.end.slice(3, 5))
    const durationWithinHours = rateType !== 'hourly'
      || timeInMinutes + duration * 60 <= endTimeInMinutes
    if (!scheduled || !isScheduleAvailable(date, duration, rateType, service.availableDays)
      || time < service.workingHours.start || time >= service.workingHours.end || !durationWithinHours) {
      return res.status(400).json({ message: 'Choose a date and time within this worker’s available hours.' })
    }
    if (scheduled.date <= new Date()) {
      return res.status(400).json({ message: 'Choose a future date and time.' })
    }

    const endsAt = new Date(scheduled.date.getTime() + bookingDurationMilliseconds(rateType, duration))
    const earliestOverlap = new Date(scheduled.date.getTime() - (30 * millisecondsPerDay))
    const existingBookings = await Booking.find({
      worker: service.worker._id,
      status: { $in: activeBookingStatuses },
      scheduledAt: { $gte: earliestOverlap, $lt: endsAt },
    }).select('scheduledAt rateType duration')
    const hasConflict = existingBookings.some((booking) => {
      const existingStart = booking.scheduledAt.getTime()
      const existingRateType = booking.rateType === 'daily' ? 'daily' : 'hourly'
      const existingDuration = Number.isInteger(booking.duration) && booking.duration > 0 ? booking.duration : 1
      const existingEnd = existingStart + bookingDurationMilliseconds(existingRateType, existingDuration)
      return existingStart < endsAt.getTime() && existingEnd > scheduled.date.getTime()
    })
    if (hasConflict) {
      return res.status(409).json({ message: 'This time is no longer available. Choose another time.' })
    }

    const booking = await Booking.create({
      service: service._id,
      worker: service.worker._id,
      customer: req.user._id,
      status: 'pending',
      scheduledAt: scheduled.date,
      rateType,
      duration,
      timeZone: service.timeZone || 'UTC',
      amount: Math.round(rate * duration * 100) / 100,
      serviceAddress,
      instructions,
    })
    try {
      await Notification.create({
        recipient: service.worker.user._id,
        booking: booking._id,
        type: 'booking_request',
        title: 'New booking request',
        body: `${req.user.fullName} requested ${service.name}.`,
      })
    } catch (notificationError) {
      console.error('Booking was created but worker notification could not be saved:', notificationError)
    }
    return res.status(201).json({
      message: 'Your booking request has been sent to the worker.',
      booking: { status: booking.status },
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'You already have a pending request for this service.' })
    }
    if (error?.name === 'ValidationError') {
      const message = Object.values(error.errors)[0]?.message
      return res.status(400).json({ message: message || 'Please check the booking details.' })
    }
    console.error('Customer booking request failed:', error)
    return res.status(500).json({ message: 'Unable to submit your booking request right now.' })
  }
}

module.exports = {
  createCustomerBooking,
  dateWeekday,
  getAvailableService,
  getAvailableServices,
  isBookableService,
  isScheduleAvailable,
  wallClockToDate,
}
