const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({}, { timestamps: true, strict: true })

module.exports = mongoose.models.Review || mongoose.model('Review', reviewSchema)
