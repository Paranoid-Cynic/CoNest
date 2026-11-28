const mongoose = require('mongoose')
const Booking = require('../models/Booking')
const Worker = require('../models/Worker')
const Notification = require('../models/Notification')

const bookingPopulation = [
  { path: 'customer', select: 'fullName email phoneNumber' },
  {
    path: 'service',
    select: 'name category businessName location',
  },
]

const getWorkerBookings = async (req, res) => {
  try {
    const worker = await Worker.findOne({ user: req.user._id }).select('_id')
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })

    const bookings = await Booking.find({ worker: worker._id, status: 'pending' })
      .populate(bookingPopulation)
      .sort({ createdAt: -1 })
    return res.json({ bookings })
  } catch (error) {
    console.error('Worker booking requests lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load booking requests right now.' })
  }
}

const getWorkerBookingHistory = async (req, res) => {
  try {
    const worker = await Worker.findOne({ user: req.user._id }).select('_id')
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
    const bookings = await Booking.find({ worker: worker._id })
      .populate(bookingPopulation)
      .sort({ scheduledAt: -1 })
    return res.json({ bookings })
  } catch (error) {
    console.error('Worker booking history lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load your bookings right now.' })
  }
}

const updateWorkerBookingStatus = async (req, res) => {
  const { status } = req.body || {}
  if (!mongoose.isValidObjectId(req.params.bookingId)) {
    return res.status(400).json({ message: 'Booking ID is invalid.' })
  }
  if (!['accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Choose accept or decline for this request.' })
  }

  try {
    const worker = await Worker.findOne({ user: req.user._id }).select('_id')
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.bookingId, worker: worker._id, status: 'pending' },
      { $set: { status } },
      { new: true, runValidators: true },
    ).populate(bookingPopulation)
    if (!booking) {
      return res.status(409).json({ message: 'This request is no longer pending or does not belong to your account.' })
    }
    try {
      await Notification.create({
        recipient: booking.customer._id,
        booking: booking._id,
        type: 'booking_status',
        title: status === 'accepted' ? 'Booking request accepted' : 'Booking request declined',
        body: `${booking.service?.name || 'Your service request'} was ${status === 'accepted' ? 'accepted' : 'declined'} by the professional.`,
      })
    } catch (notificationError) {
      console.error('Booking status changed but customer notification could not be saved:', notificationError)
    }
    return res.json({ message: `Booking request ${status === 'accepted' ? 'accepted' : 'declined'}.`, booking })
  } catch (error) {
    console.error('Worker booking request update failed:', error)
    return res.status(500).json({ message: 'Unable to update this booking request right now.' })
  }
}

const getCustomerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate({
        path: 'worker',
        select: 'user',
        populate: { path: 'user', select: 'fullName' },
      })
      .populate('service', 'name category')
      .sort({ scheduledAt: -1 })
    return res.json({ bookings })
  } catch (error) {
    console.error('Customer bookings lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load your bookings right now.' })
  }
}

module.exports = {
  getCustomerBookings,
  getWorkerBookingHistory,
  getWorkerBookings,
  updateWorkerBookingStatus,
}
