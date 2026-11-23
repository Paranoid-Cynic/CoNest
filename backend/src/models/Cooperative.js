const mongoose = require('mongoose')

const cooperativeSchema = new mongoose.Schema({}, { timestamps: true, strict: true })

module.exports =
  mongoose.models.Cooperative || mongoose.model('Cooperative', cooperativeSchema)
