const mongoose = require('mongoose')

const workerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 16,
    },
    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    serviceType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    skills: {
      type: [{ type: String, trim: true, maxlength: 40 }],
      required: true,
      validate: [(skills) => skills.length > 0 && skills.length <= 20, 'Add between 1 and 20 skills.'],
    },
    experienceYears: {
      type: Number,
      required: true,
      min: 0,
      max: 60,
    },
    about: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 500,
    },
    availability: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
  },
  { timestamps: true, strict: true },
)

module.exports = mongoose.models.Worker || mongoose.model('Worker', workerSchema)
