const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({}, { timestamps: true, strict: true })

module.exports = mongoose.models.User || mongoose.model('User', userSchema)
