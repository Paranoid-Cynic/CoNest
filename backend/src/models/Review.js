const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
  },
  { timestamps: true, strict: true },
)

module.exports = mongoose.models.Review || mongoose.model('Review', reviewSchema)
