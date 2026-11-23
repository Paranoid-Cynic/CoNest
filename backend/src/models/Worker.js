const mongoose = require('mongoose')

const workerSchema = new mongoose.Schema({}, { timestamps: true, strict: true })

module.exports = mongoose.models.Worker || mongoose.model('Worker', workerSchema)
