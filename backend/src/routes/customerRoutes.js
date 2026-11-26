const express = require('express')
const {
  createCustomerBooking,
  getAvailableService,
  getAvailableServices,
} = require('../controllers/customerServiceController')
const { authenticate, authorize } = require('../middleware/auth')

const router = express.Router()

router.use(authenticate, authorize('customer'))
router.get('/services', getAvailableServices)
router.get('/services/:serviceId', getAvailableService)
router.post('/bookings', createCustomerBooking)

module.exports = router
