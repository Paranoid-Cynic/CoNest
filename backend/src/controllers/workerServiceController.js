const fs = require('node:fs/promises')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const mongoose = require('mongoose')
const Booking = require('../models/Booking')
const Review = require('../models/Review')
const Service = require('../models/Service')
const Worker = require('../models/Worker')
const {
  AVAILABLE_DAYS,
  SERVICE_NAMES,
  SERVICE_CATEGORY_BY_NAME,
  canonicalServiceName,
} = require('../constants/services')
const { serviceUploadDirectory } = require('../middleware/serviceImageUpload')

const allowedBookingStatuses = ['accepted', 'confirmed', 'in_progress']
const reviewPreviewLimit = 3

const toNumber = (value) => {
  if (typeof value === 'number') return value
  if (typeof value === 'string' && value.trim()) return Number(value)
  return NaN
}

const parseAvailableDays = (value) => {
  if (Array.isArray(value)) return value
  if (typeof value !== 'string') return null
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

const normalizeTimeZone = (value) => {
  const timeZone = typeof value === 'string' ? value.trim() : ''
  return timeZone.length <= 100 && timeZone && isValidTimeZone(timeZone) ? timeZone : 'UTC'
}

const normalizeServiceInput = (body) => {
  const days = parseAvailableDays(body.availableDays)
  const submittedName = typeof body.name === 'string' ? body.name.trim() : ''
  const name = canonicalServiceName(submittedName) || submittedName
  return {
    businessName: typeof body.businessName === 'string' ? body.businessName.trim() : '',
    name,
    category: SERVICE_CATEGORY_BY_NAME[name],
    experienceYears: toNumber(body.experienceYears),
    hourlyRate: body.hourlyRate === '' || body.hourlyRate === undefined ? undefined : toNumber(body.hourlyRate),
    dailyRate: body.dailyRate === '' || body.dailyRate === undefined ? undefined : toNumber(body.dailyRate),
    location: {
      address: typeof body.locationAddress === 'string' ? body.locationAddress.trim() : '',
      latitude: toNumber(body.latitude),
      longitude: toNumber(body.longitude),
    },
    radiusKm: toNumber(body.radiusKm),
    workingHours: { start: body.startTime, end: body.endTime },
    availableDays: days,
    timeZone: normalizeTimeZone(body.timeZone),
  }
}

const validateServiceInput = (service) => {
  const errors = {}
  if (service.businessName.length > 100) errors.businessName = 'Business/organization name must be 100 characters or fewer.'
  if (!SERVICE_NAMES.includes(service.name)) errors.name = 'Please select a service name.'
  if (!Number.isInteger(service.experienceYears) || service.experienceYears < 0 || service.experienceYears > 60) {
    errors.experienceYears = 'Experience must be a whole number between 0 and 60.'
  }
  for (const [field, label] of [['hourlyRate', 'Per hour charge'], ['dailyRate', 'Per day charge']]) {
    const value = service[field]
    if (value !== undefined && (!Number.isFinite(value) || value < 0 || value > 10000000)) {
      errors[field] = `${label} must be a valid non-negative amount.`
    }
  }
  if (service.hourlyRate === undefined && service.dailyRate === undefined) {
    errors.pricing = 'Please enter an hourly rate or daily rate.'
  }
  if (service.location.address.length < 3 || service.location.address.length > 200) {
    errors.locationAddress = 'Please enter your service location.'
  }
  if (!Number.isFinite(service.location.latitude) || service.location.latitude < -90 || service.location.latitude > 90) {
    errors.latitude = 'Select a valid service location.'
  }
  if (!Number.isFinite(service.location.longitude) || service.location.longitude < -180 || service.location.longitude > 180) {
    errors.longitude = 'Select a valid service location.'
  }
  if (!Number.isFinite(service.radiusKm) || service.radiusKm < 0.1 || service.radiusKm > 500) {
    errors.radiusKm = 'Service radius must be between 0.1 and 500 km.'
  }
  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/
  if (!timePattern.test(service.workingHours.start) || !timePattern.test(service.workingHours.end)
    || service.workingHours.start >= service.workingHours.end) {
    errors.workingHours = 'Choose a valid start and end time.'
  }
  if (service.timeZone.length > 100 || !isValidTimeZone(service.timeZone)) {
    errors.timeZone = 'Choose a valid service time zone.'
  }
  if (!service.availableDays?.length || service.availableDays.length > 7
    || service.availableDays.some((day) => !AVAILABLE_DAYS.includes(day))
    || new Set(service.availableDays).size !== service.availableDays.length) {
    errors.availableDays = 'Please select at least one valid available day.'
  }
  return errors
}

function isValidTimeZone(timeZone) {
  try {
    new Intl.DateTimeFormat('en', { timeZone })
    return true
  } catch {
    return false
  }
}

const uploadedImageRecords = (files = []) => files.map((file) => ({
  filename: file.filename,
  url: `/uploads/services/${file.filename}`,
  contentType: file.mimetype,
  size: file.size,
}))

const safeImagePath = (filename) => {
  if (typeof filename !== 'string' || path.basename(filename) !== filename) return null
  const filePath = path.resolve(serviceUploadDirectory, filename)
  return filePath.startsWith(`${serviceUploadDirectory}${path.sep}`) ? filePath : null
}

const removeImageFiles = async (images = []) => {
  await Promise.all(images.map(async (image) => {
    const filePath = safeImagePath(image.filename)
    if (!filePath) {
      console.error('Skipped cleanup for an invalid service image filename.')
      return
    }
    try {
      await fs.unlink(filePath)
    } catch (error) {
      if (error.code !== 'ENOENT') console.error('Unable to remove a service image:', error)
    }
  }))
}

const getWorker = async (userId) => Worker.findOne({ user: userId }).select('_id')

const serializeService = (service) => ({
  id: service._id,
  businessName: service.businessName,
  name: service.name,
  description: service.description,
  category: service.category,
  experienceYears: service.experienceYears,
  hourlyRate: service.hourlyRate,
  dailyRate: service.dailyRate,
  location: service.location,
  radiusKm: service.radiusKm,
  workingHours: service.workingHours,
  timeZone: service.timeZone,
  availableDays: service.availableDays,
  images: service.images,
  createdAt: service.createdAt,
  updatedAt: service.updatedAt,
})

const getWorkerServices = async (req, res) => {
  try {
    const worker = await getWorker(req.user._id)
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
    const services = await Service.find({ worker: worker._id }).sort({ createdAt: -1 })
    return res.json({ services: services.map(serializeService) })
  } catch (error) {
    console.error('Worker services lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load your services right now.' })
  }
}

const getWorkerService = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.serviceId)) {
    return res.status(400).json({ message: 'Service ID is invalid.' })
  }
  try {
    const worker = await getWorker(req.user._id)
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
    const service = await Service.findOne({ _id: req.params.serviceId, worker: worker._id })
    if (!service) return res.status(404).json({ message: 'Service was not found.' })
    return res.json({ service: serializeService(service) })
  } catch (error) {
    console.error('Worker service lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load this service right now.' })
  }
}

const getWorkerDashboard = async (req, res) => {
  try {
    const worker = await getWorker(req.user._id)
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })

    const now = new Date()
    const todayStart = new Date(now)
    todayStart.setHours(0, 0, 0, 0)
    const tomorrowStart = new Date(todayStart)
    tomorrowStart.setDate(tomorrowStart.getDate() + 1)

    const [pendingRequests, upcomingJobs, completedJobs, todayBookings, ratingResult, services, reviews, reviewCount] = await Promise.all([
      Booking.countDocuments({ worker: worker._id, status: 'pending' }),
      Booking.countDocuments({
        worker: worker._id,
        status: { $in: allowedBookingStatuses },
        scheduledAt: { $gte: now },
      }),
      Booking.countDocuments({ worker: worker._id, status: 'completed' }),
      Booking.countDocuments({
        worker: worker._id,
        scheduledAt: { $gte: todayStart, $lt: tomorrowStart },
        status: { $nin: ['cancelled', 'rejected'] },
      }),
      Review.aggregate([
        { $match: { worker: worker._id } },
        { $group: { _id: null, average: { $avg: '$rating' } } },
      ]),
      Service.find({ worker: worker._id }).sort({ createdAt: -1 }),
      Review.find({ worker: worker._id })
        .populate('customer', 'fullName')
        .sort({ createdAt: -1 })
        .limit(reviewPreviewLimit),
      Review.countDocuments({ worker: worker._id }),
    ])

    return res.json({
      stats: {
        pendingRequests,
        upcomingJobs,
        completedJobs,
        averageRating: ratingResult.length ? Number(ratingResult[0].average.toFixed(1)) : null,
        todayBookings,
      },
      services: services.map(serializeService),
      reviews: reviews.map((review) => ({
        id: review._id,
        customerName: review.customer?.fullName || 'CoNest customer',
        rating: review.rating,
        description: review.comment,
        date: review.createdAt,
      })),
      reviewCount,
    })
  } catch (error) {
    console.error('Worker dashboard lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load your dashboard right now.' })
  }
}

const getWorkerReviews = async (req, res) => {
  try {
    const worker = await getWorker(req.user._id)
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
    const reviews = await Review.find({ worker: worker._id })
      .populate('customer', 'fullName')
      .sort({ createdAt: -1 })
    return res.json({
      reviews: reviews.map((review) => ({
        id: review._id,
        customerName: review.customer?.fullName || 'CoNest customer',
        rating: review.rating,
        description: review.comment,
        date: review.createdAt,
      })),
    })
  } catch (error) {
    console.error('Worker reviews lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load your reviews right now.' })
  }
}

const parseExistingImages = (body) => {
  if (body.existingImages === undefined) return []
  if (typeof body.existingImages !== 'string') return null
  try {
    const existing = JSON.parse(body.existingImages)
    return Array.isArray(existing) && existing.every((filename) => typeof filename === 'string')
      ? existing
      : null
  } catch {
    return null
  }
}

const saveService = async (req, res, serviceId) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {}
  const serviceData = normalizeServiceInput(body)
  const errors = validateServiceInput(serviceData)
  const existingImageNames = parseExistingImages(body)
  if (req.files?.some((file) => file.size === 0)) errors.images = 'Images must not be empty.'
  if (existingImageNames === null) errors.images = 'The selected existing images are invalid.'
  if (Object.keys(errors).length) {
    await removeImageFiles(req.files)
    return res.status(400).json({ message: 'Please correct the highlighted fields.', errors })
  }

  try {
    const worker = await getWorker(req.user._id)
    if (!worker) {
      await removeImageFiles(req.files)
      return res.status(404).json({ message: 'Worker profile was not found.' })
    }

    let service
    let previousImages = []
    if (serviceId) {
      service = await Service.findOne({ _id: serviceId, worker: worker._id })
      if (!service) {
        await removeImageFiles(req.files)
        return res.status(404).json({ message: 'Service was not found.' })
      }
      const retainedNames = new Set(existingImageNames)
      const retainedImages = service.images.filter((image) => retainedNames.has(image.filename))
      previousImages = service.images.filter((image) => !retainedNames.has(image.filename))
      service.images = [...retainedImages, ...uploadedImageRecords(req.files)]
      if (!service.publicId) service.publicId = randomUUID()
      if (service.images.length > 5) {
        await removeImageFiles(req.files)
        return res.status(400).json({ message: 'Upload no more than 5 service images.', errors: { images: 'Upload no more than 5 service images.' } })
      }
      Object.assign(service, serviceData)
    } else {
      service = new Service({
        ...serviceData,
        worker: worker._id,
        publicId: randomUUID(),
        images: uploadedImageRecords(req.files),
      })
    }

    if (service.images.length > 5) {
      await removeImageFiles(req.files)
      return res.status(400).json({ message: 'Upload no more than 5 service images.', errors: { images: 'Upload no more than 5 service images.' } })
    }

    await service.save()
    await removeImageFiles(previousImages)
    return res.status(serviceId ? 200 : 201).json({
      message: serviceId ? 'Service updated successfully.' : 'Service created successfully.',
      service: serializeService(service),
    })
  } catch (error) {
    await removeImageFiles(req.files)
    if (error?.name === 'ValidationError') {
      const message = Object.values(error.errors)[0]?.message
      return res.status(400).json({ message: message || 'Please check the service details.' })
    }
    console.error(`Worker service ${serviceId ? 'update' : 'creation'} failed:`, error)
    return res.status(500).json({ message: 'Unable to save the service right now.' })
  }
}

const createWorkerService = (req, res) => saveService(req, res)

const updateWorkerService = (req, res) => {
  if (!mongoose.isValidObjectId(req.params.serviceId)) {
    return res.status(400).json({ message: 'Service ID is invalid.' })
  }
  return saveService(req, res, req.params.serviceId)
}

const deleteWorkerService = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.serviceId)) {
    return res.status(400).json({ message: 'Service ID is invalid.' })
  }
  try {
    const worker = await getWorker(req.user._id)
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
    const service = await Service.findOneAndDelete({ _id: req.params.serviceId, worker: worker._id })
    if (!service) return res.status(404).json({ message: 'Service was not found.' })
    await removeImageFiles(service.images)
    return res.json({ message: 'Service deleted successfully.' })
  } catch (error) {
    console.error('Worker service deletion failed:', error)
    return res.status(500).json({ message: 'Unable to delete the service right now.' })
  }
}

module.exports = {
  createWorkerService,
  deleteWorkerService,
  getWorkerDashboard,
  getWorkerReviews,
  getWorkerService,
  getWorkerServices,
  normalizeServiceInput,
  updateWorkerService,
  validateServiceInput,
}
