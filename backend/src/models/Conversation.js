const mongoose = require('mongoose')

const conversationSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true, index: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    lastMessage: { type: String, trim: true, maxlength: 2000, default: '' },
    lastSender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true, strict: true },
)

conversationSchema.index({ customer: 1, worker: 1 }, { unique: true })
conversationSchema.index({ lastMessageAt: -1 })

module.exports = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema)
