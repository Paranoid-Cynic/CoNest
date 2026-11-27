const mongoose = require('mongoose')
const { SERVICE_CATEGORIES, SERVICE_NAMES, AVAILABLE_DAYS } = require('../constants/services')

const imageSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    url: { type: String, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { _id: false },
)

const serviceSchema = new mongoose.Schema(
  {
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      required: true,
      index: true,
    },
    publicId: { type: String },
    businessName: { type: String, trim: true, maxlength: 100, default: '' },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100, enum: SERVICE_NAMES },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    category: { type: String, required: true, enum: SERVICE_CATEGORIES },
    experienceYears: { type: Number, required: true, min: 0, max: 60 },
    hourlyRate: { type: Number, min: 0, max: 10000000 },
    dailyRate: { type: Number, min: 0, max: 10000000 },
    location: {
      address: { type: String, required: true, trim: true, maxlength: 200 },
      latitude: { type: Number, required: true, min: -90, max: 90 },
      longitude: { type: Number, required: true, min: -180, max: 180 },
    },
    radiusKm: { type: Number, required: true, min: 0.1, max: 500 },
    workingHours: {
      start: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
      end: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    },
    timeZone: { type: String, trim: true, maxlength: 100, default: 'UTC' },
    availableDays: {
      type: [{ type: String, enum: AVAILABLE_DAYS }],
      required: true,
      validate: [(days) => days.length > 0 && days.length <= 7, 'Select at least one available day.'],
    },
    images: {
      type: [imageSchema],
      default: [],
      validate: [(images) => images.length <= 5, 'Upload no more than 5 service images.'],
    },
  },
  { timestamps: true, strict: true },
)

serviceSchema.index({ publicId: 1 }, { unique: true, sparse: true })

module.exports = mongoose.models.Service || mongoose.model('Service', serviceSchema)
