const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { ADMIN_EMAIL } = require('../constants/auth')

const authenticate = async (req, res, next) => {
  const authorization = req.headers.authorization

  if (!authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  try {
    const token = authorization.slice(7)
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.sub)

    if (!user) {
      return res.status(401).json({ message: 'User account was not found.' })
    }

    if (payload.role !== user.role) {
      return res.status(401).json({ message: 'Authentication session is no longer valid.' })
    }

    if (['suspended', 'rejected'].includes(user.accountStatus)) {
      return res.status(403).json({ message: 'This account is not currently active.' })
    }

    req.user = user
    return next()
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired authentication session.' })
  }
}

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You do not have permission to access this resource.' })
  }
  if (req.user.role === 'admin' && req.user.email.toLowerCase() !== ADMIN_EMAIL) {
    return res.status(403).json({ message: 'You do not have permission to access this resource.' })
  }
  return next()
}

module.exports = { authenticate, authorize }
