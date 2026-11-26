const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rejected'],
      default: 'pending',
      index: true,
    },
    scheduledAt: { type: Date, required: true, index: true },
    rateType: { type: String, enum: ['hourly', 'daily'], required: true },
    duration: { type: Number, required: true, min: 1, max: 30 },
    timeZone: { type: String, required: true },
    amount: { type: Number, min: 0 },
  },
  { timestamps: true, strict: true },
)

module.exports = mongoose.models.Booking || mongoose.model('Booking', bookingSchema)
