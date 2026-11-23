const mongoose = require('mongoose')

const paymentSchema = new mongoose.Schema({}, { timestamps: true, strict: true })

module.exports = mongoose.models.Payment || mongoose.model('Payment', paymentSchema)
