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
    serviceAddress: { type: String, trim: true, maxlength: 300, default: '' },
    instructions: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true, strict: true },
)

bookingSchema.index(
  { service: 1, customer: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } },
)

module.exports = mongoose.models.Booking || mongoose.model('Booking', bookingSchema)
