const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { ADMIN_EMAIL } = require('../constants/auth')

const publicUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  accountStatus: user.accountStatus,
})

const createToken = (user) => jwt.sign(
  { sub: user._id.toString(), role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
)

const register = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, password } = req.body

    if (!fullName?.trim() || !email?.trim() || !phoneNumber?.trim() || !password) {
      return res.status(400).json({ message: 'All registration fields are required.' })
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' })
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existingUser = await User.findOne({ email: normalizedEmail })
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      password: hashedPassword,
      role: 'customer',
      accountStatus: 'active',
    })

    return res.status(201).json({
      message: 'Account created successfully.',
      token: createToken(user),
      user: publicUser(user),
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }
    if (error?.name === 'ValidationError') {
      const message = Object.values(error.errors)[0]?.message
      return res.status(400).json({ message: message || 'Please check your registration details.' })
    }
    console.error('Customer registration failed:', error)
    return res.status(500).json({ message: 'Unable to create the account because the registration service encountered an error.' })
  }
}

const login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const passwordMatches = await bcrypt.compare(password, user.password)
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    if (['suspended', 'rejected'].includes(user.accountStatus)) {
      return res.status(403).json({ message: 'This account is not currently active.' })
    }

    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Please use the administrator sign-in page.' })
    }

    return res.json({
      message: 'Login successful.',
      token: createToken(user),
      user: publicUser(user),
    })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to sign in right now.' })
  }
}

const adminLogin = async (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const { password } = req.body || {}
    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    if (email !== ADMIN_EMAIL) {
      return res.status(401).json({ message: 'Invalid administrator email or password.' })
    }

    const user = await User.findOne({ email }).select('+password')
    if (!user || user.role !== 'admin') {
      return res.status(401).json({ message: 'Invalid administrator email or password.' })
    }

    const passwordMatches = await bcrypt.compare(password, user.password)
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid administrator email or password.' })
    }

    if (['suspended', 'rejected'].includes(user.accountStatus)) {
      return res.status(403).json({ message: 'This account is not currently active.' })
    }

    return res.json({
      message: 'Administrator login successful.',
      token: createToken(user),
      user: publicUser(user),
    })
  } catch (error) {
    console.error('Administrator login failed:', error)
    return res.status(500).json({ message: 'Unable to sign in right now.' })
  }
}

const me = async (req, res) => {
  return res.json({ user: publicUser(req.user) })
}

module.exports = { register, login, adminLogin, me }
