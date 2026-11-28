const express = require('express')
const {
  registerWorker,
  getWorkerProfile,
  updateWorkerProfile,
  changeWorkerPassword,
} = require('../controllers/workerController')
const {
  createWorkerService,
  deleteWorkerService,
  getWorkerDashboard,
  getWorkerReviews,
  getWorkerService,
  getWorkerServices,
  updateWorkerService,
} = require('../controllers/workerServiceController')
const {
  getWorkerBookingHistory,
  getWorkerBookings,
  updateWorkerBookingStatus,
} = require('../controllers/bookingController')
const {
  createOrGetWorkerConversation,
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
const { parseServiceImages } = require('../middleware/serviceImageUpload')

const router = express.Router()

router.post('/register', registerWorker)
router.use(authenticate, authorize('worker'))
router.get('/me', getWorkerProfile)
router.patch('/me', updateWorkerProfile)
router.patch('/me/password', changeWorkerPassword)
router.get('/dashboard', getWorkerDashboard)
router.get('/reviews', getWorkerReviews)
router.get('/requests', getWorkerBookings)
router.get('/bookings', getWorkerBookingHistory)
router.patch('/requests/:bookingId', updateWorkerBookingStatus)
router.get('/conversations', getConversations)
router.post('/conversations', createOrGetWorkerConversation)
router.get('/conversations/:conversationId/messages', getConversationMessages)
router.post('/conversations/:conversationId/messages', sendConversationMessage)
router.patch('/conversations/:conversationId/read', markConversationRead)
router.get('/portal-counts', getPortalCounts)
router.get('/notifications', getNotifications)
router.patch('/notifications/read', markNotificationsRead)
router.get('/services', getWorkerServices)
router.get('/services/:serviceId', getWorkerService)
router.post('/services', parseServiceImages, createWorkerService)
router.patch('/services/:serviceId', parseServiceImages, updateWorkerService)
router.delete('/services/:serviceId', deleteWorkerService)

module.exports = router
