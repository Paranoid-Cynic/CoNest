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
router.get('/services', getWorkerServices)
router.get('/services/:serviceId', getWorkerService)
router.post('/services', parseServiceImages, createWorkerService)
router.patch('/services/:serviceId', parseServiceImages, updateWorkerService)
router.delete('/services/:serviceId', deleteWorkerService)

module.exports = router
