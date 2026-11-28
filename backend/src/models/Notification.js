const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
    type: {
      type: String,
      enum: ['booking_request', 'booking_status'],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, trim: true, maxlength: 300 },
    readAt: { type: Date, default: null, index: true },
  },
  { timestamps: true, strict: true },
)

notificationSchema.index({ recipient: 1, createdAt: -1 })

module.exports = mongoose.models.Notification || mongoose.model('Notification', notificationSchema)
