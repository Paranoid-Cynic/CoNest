const path = require('node:path')
const cors = require('cors')
const dotenv = require('dotenv')
const express = require('express')
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const customerRoutes = require('./routes/customerRoutes')
const workerRoutes = require('./routes/workerRoutes')

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const app = express()
const port = Number(process.env.PORT || 5000)

const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5173',
]

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
      return
    }
    callback(new Error('Origin is not allowed by CORS'))
  },
}))
app.use(express.json())
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')))
app.use('/api/auth', authRoutes)
app.use('/api/customers', customerRoutes)
app.use('/api/workers', workerRoutes)

app.get('/api/health', (req, res) => {
  const database = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  const status = database === 'connected' ? 'ok' : 'unavailable'

  res.status(database === 'connected' ? 200 : 503).json({ status, database })
})

async function startServer() {
  await connectDB()
  app.listen(port, () => {
    console.log(`API server listening on port ${port}`)
  })
}

startServer().catch((error) => {
  console.error('Unable to start API server:', error.message)
  process.exitCode = 1
})
