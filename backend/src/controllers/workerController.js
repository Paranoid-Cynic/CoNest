const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const Worker = require('../models/Worker')

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^\+?[1-9]\d{6,14}$/
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/
const availabilityOptions = ['Weekdays', 'Weekends', 'Flexible', 'Evenings', 'Full-time']

const normalizePhone = (value) => value.replace(/[\s().-]/g, '')

const publicWorker = (worker, user) => ({
  id: worker._id,
  fullName: user.fullName,
  email: user.email,
  phoneNumber: user.phoneNumber,
  role: user.role,
  accountStatus: user.accountStatus,
  address: worker.address,
  serviceType: worker.serviceType,
  skills: worker.skills,
  experienceYears: worker.experienceYears,
  about: worker.about,
  availability: worker.availability,
  createdAt: worker.createdAt,
})

const validateProfile = (profile, { partial = false } = {}) => {
  const errors = {}
  const required = (field) => !partial || Object.hasOwn(profile, field)

  if (required('fullName') && (typeof profile.fullName !== 'string' || profile.fullName.trim().length < 2 || profile.fullName.trim().length > 100)) {
    errors.fullName = 'Enter a name between 2 and 100 characters.'
  }
  if (required('email') && (typeof profile.email !== 'string' || !emailPattern.test(profile.email.trim()))) {
    errors.email = 'Enter a valid email address.'
  }
  if (required('phoneNumber')) {
    if (typeof profile.phoneNumber !== 'string' || !phonePattern.test(normalizePhone(profile.phoneNumber.trim()))) {
      errors.phoneNumber = 'Enter a valid phone number with 7 to 15 digits.'
    }
  }
  if (required('address') && (typeof profile.address !== 'string' || profile.address.trim().length < 4 || profile.address.trim().length > 200)) {
    errors.address = 'Enter an address between 4 and 200 characters.'
  }
  if (required('serviceType') && (typeof profile.serviceType !== 'string' || profile.serviceType.trim().length < 2 || profile.serviceType.trim().length > 80)) {
    errors.serviceType = 'Enter a service type between 2 and 80 characters.'
  }
  if (required('skills')) {
    if (!Array.isArray(profile.skills) || profile.skills.length < 1 || profile.skills.length > 20
      || profile.skills.some((skill) => typeof skill !== 'string' || skill.trim().length < 1 || skill.trim().length > 40)) {
      errors.skills = 'Add between 1 and 20 skills, each no longer than 40 characters.'
    }
  }
  if (required('experienceYears')) {
    const rawExperience = profile.experienceYears
    const experience = typeof rawExperience === 'number'
      ? rawExperience
      : typeof rawExperience === 'string' && rawExperience.trim()
        ? Number(rawExperience)
        : NaN
    if (!Number.isInteger(experience) || experience < 0 || experience > 60) {
      errors.experienceYears = 'Experience must be a whole number between 0 and 60.'
    }
  }
  if (required('about') && (typeof profile.about !== 'string' || profile.about.trim().length < 20 || profile.about.trim().length > 500)) {
    errors.about = 'Write between 20 and 500 characters about your experience.'
  }
  if (required('availability') && (typeof profile.availability !== 'string' || !availabilityOptions.includes(profile.availability))) {
    errors.availability = 'Choose a valid availability option.'
  }

  return errors
}

const registrationFields = [
  'fullName',
  'email',
  'phoneNumber',
  'address',
  'serviceType',
  'skills',
  'experienceYears',
  'about',
  'availability',
]

const registerWorker = async (req, res) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {}
  const profile = Object.fromEntries(registrationFields.map((field) => [field, body[field]]))
  const errors = validateProfile(profile)

  if (typeof body.password !== 'string' || !passwordPattern.test(body.password)) {
    errors.password = 'Use 8 to 128 characters with at least one uppercase letter, one lowercase letter, and one number.'
  }
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Please correct the highlighted fields.', errors })
  }

  const email = profile.email.trim().toLowerCase()
  const phoneNumber = normalizePhone(profile.phoneNumber.trim())

  try {
    const [existingEmail, existingPhone, existingWorkerPhone] = await Promise.all([
      User.findOne({ email }).select('_id'),
      Worker.findOne({ phoneNumber }).select('_id'),
      User.findOne({ role: 'worker', phoneNumber }).select('_id'),
    ])
    if (existingEmail) return res.status(409).json({ message: 'An account with this email already exists.' })
    if (existingPhone || existingWorkerPhone) return res.status(409).json({ message: 'A worker account with this phone number already exists.' })

    const user = await User.create({
      fullName: profile.fullName.trim(),
      email,
      phoneNumber,
      password: await bcrypt.hash(body.password, 12),
      role: 'worker',
      accountStatus: 'active',
    })

    try {
      const token = jwt.sign(
        { sub: user._id.toString(), role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
      )
      const worker = await Worker.create({
        user: user._id,
        phoneNumber,
        address: profile.address.trim(),
        serviceType: profile.serviceType.trim(),
        skills: profile.skills.map((skill) => skill.trim()),
        experienceYears: Number(profile.experienceYears),
        about: profile.about.trim(),
        availability: profile.availability,
      })

      return res.status(201).json({
        message: 'Worker account created successfully.',
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          accountStatus: user.accountStatus,
        },
        worker: publicWorker(worker, user),
      })
    } catch (error) {
      await User.deleteOne({ _id: user._id })
      throw error
    }
  } catch (error) {
    if (error?.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0]
      const message = duplicateField === 'phoneNumber'
        ? 'A worker account with this phone number already exists.'
        : 'An account with this email already exists.'
      return res.status(409).json({ message })
    }
    if (error?.name === 'ValidationError') {
      const message = Object.values(error.errors)[0]?.message
      return res.status(400).json({ message: message || 'Please check your registration details.' })
    }
    console.error('Worker registration failed:', error)
    return res.status(500).json({ message: 'Unable to create the worker account right now.' })
  }
}

const getWorkerProfile = async (req, res) => {
  try {
    const worker = await Worker.findOne({ user: req.user._id })
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })

    return res.json({ worker: publicWorker(worker, req.user) })
  } catch (error) {
    console.error('Worker profile lookup failed:', error)
    return res.status(500).json({ message: 'Unable to load the worker profile right now.' })
  }
}

const updateWorkerProfile = async (req, res) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {}
  const updateFields = registrationFields.filter((field) => Object.hasOwn(body, field))
  if (!updateFields.length) return res.status(400).json({ message: 'Provide at least one profile field to update.' })

  const profile = Object.fromEntries(updateFields.map((field) => [field, body[field]]))
  const errors = validateProfile(profile, { partial: true })
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Please correct the highlighted fields.', errors })
  }

  try {
    const worker = await Worker.findOne({ user: req.user._id })
    if (!worker) return res.status(404).json({ message: 'Worker profile was not found.' })
    const userUpdates = {}

    if (Object.hasOwn(profile, 'email') || Object.hasOwn(profile, 'fullName') || Object.hasOwn(profile, 'phoneNumber')) {
      if (Object.hasOwn(profile, 'email')) {
        profile.email = profile.email.trim().toLowerCase()
        const duplicateEmail = await User.findOne({ email: profile.email, _id: { $ne: req.user._id } }).select('_id')
        if (duplicateEmail) return res.status(409).json({ message: 'An account with this email already exists.' })
      }
      if (Object.hasOwn(profile, 'phoneNumber')) {
        profile.phoneNumber = normalizePhone(profile.phoneNumber.trim())
        const [duplicateWorker, duplicateWorkerUser] = await Promise.all([
          Worker.findOne({ phoneNumber: profile.phoneNumber, user: { $ne: req.user._id } }).select('_id'),
          User.findOne({ role: 'worker', phoneNumber: profile.phoneNumber, _id: { $ne: req.user._id } }).select('_id'),
        ])
        if (duplicateWorker || duplicateWorkerUser) {
          return res.status(409).json({ message: 'A worker account with this phone number already exists.' })
        }
      }

      for (const field of ['fullName', 'email', 'phoneNumber']) {
        if (Object.hasOwn(profile, field)) userUpdates[field] = field === 'fullName' ? profile[field].trim() : profile[field]
      }
    }

    for (const field of updateFields) {
      if (field === 'fullName' || field === 'email') continue
      const value = profile[field]
      worker[field] = field === 'phoneNumber'
        ? profile.phoneNumber
        : field === 'skills'
          ? value.map((skill) => skill.trim())
          : typeof value === 'string'
            ? value.trim()
            : Number(value)
    }

    await worker.save()
    if (Object.keys(userUpdates).length) {
      await User.updateOne({ _id: req.user._id }, { $set: userUpdates }, { runValidators: true })
    }
    const user = await User.findById(req.user._id)

    return res.json({ message: 'Worker profile updated.', worker: publicWorker(worker, user) })
  } catch (error) {
    if (error?.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0]
      const message = duplicateField === 'email'
        ? 'An account with this email already exists.'
        : 'A worker account with this phone number already exists.'
      return res.status(409).json({ message })
    }
    if (error?.name === 'ValidationError') {
      const message = Object.values(error.errors)[0]?.message
      return res.status(400).json({ message: message || 'Please check your profile details.' })
    }
    console.error('Worker profile update failed:', error)
    return res.status(500).json({ message: 'Unable to update the worker profile right now.' })
  }
}

const changeWorkerPassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body || {}
  if (typeof currentPassword !== 'string' || !currentPassword
    || typeof newPassword !== 'string' || !newPassword) {
    return res.status(400).json({ message: 'Current and new passwords are required.' })
  }
  if (!passwordPattern.test(newPassword)) {
    return res.status(400).json({
      message: 'Use 8 to 128 characters with at least one uppercase letter, one lowercase letter, and one number.',
    })
  }

  try {
    const user = await User.findById(req.user._id).select('+password')
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(400).json({ message: 'Current password is incorrect.' })
    }

    user.password = await bcrypt.hash(newPassword, 12)
    await user.save()
    return res.json({ message: 'Password updated successfully.' })
  } catch (error) {
    console.error('Worker password update failed:', error)
    return res.status(500).json({ message: 'Unable to update the password right now.' })
  }
}

module.exports = {
  registerWorker,
  getWorkerProfile,
  updateWorkerProfile,
  changeWorkerPassword,
}
