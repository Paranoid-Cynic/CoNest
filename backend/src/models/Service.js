const mongoose = require('mongoose')

const serviceSchema = new mongoose.Schema({}, { timestamps: true, strict: true })

module.exports = mongoose.models.Service || mongoose.model('Service', serviceSchema)
