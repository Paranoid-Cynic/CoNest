const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true, strict: true },
)

messageSchema.index({ conversation: 1, createdAt: 1 })

module.exports = mongoose.models.Message || mongoose.model('Message', messageSchema)
