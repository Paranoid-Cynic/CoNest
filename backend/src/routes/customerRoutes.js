const express = require('express')
const {
  createCustomerBooking,
  getAvailableService,
  getAvailableServices,
} = require('../controllers/customerServiceController')
const {
  getCustomerBookings,
} = require('../controllers/bookingController')
const {
  getConversationMessages,
  getConversations,
  markConversationRead,
  sendConversationMessage,
} = require('../controllers/conversationController')
const {
  getNotifications,
  getPortalCounts,
  markNotificationsRead,
} = require('../controllers/portalController')
const { authenticate, authorize } = require('../middleware/auth')

const router = express.Router()

router.use(authenticate, authorize('customer'))
router.get('/services', getAvailableServices)
router.get('/services/:serviceId', getAvailableService)
router.post('/bookings', createCustomerBooking)
router.get('/bookings', getCustomerBookings)
router.get('/conversations', getConversations)
router.get('/conversations/:conversationId/messages', getConversationMessages)
router.post('/conversations/:conversationId/messages', sendConversationMessage)
router.patch('/conversations/:conversationId/read', markConversationRead)
router.get('/portal-counts', getPortalCounts)
router.get('/notifications', getNotifications)
router.patch('/notifications/read', markNotificationsRead)

module.exports = router
