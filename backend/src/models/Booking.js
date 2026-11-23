const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({}, { timestamps: true, strict: true })

module.exports = mongoose.models.Booking || mongoose.model('Booking', bookingSchema)
