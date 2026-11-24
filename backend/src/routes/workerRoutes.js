const express = require('express')
const {
  registerWorker,
  getWorkerProfile,
  updateWorkerProfile,
  changeWorkerPassword,
} = require('../controllers/workerController')
const { authenticate, authorize } = require('../middleware/auth')

const router = express.Router()

router.post('/register', registerWorker)
router.use(authenticate, authorize('worker'))
router.get('/me', getWorkerProfile)
router.patch('/me', updateWorkerProfile)
router.patch('/me/password', changeWorkerPassword)

module.exports = router
