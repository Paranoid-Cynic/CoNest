const mongoose = require('mongoose')

async function connectDB() {
  const { MONGO_URI } = process.env

  if (!MONGO_URI) {
    throw new Error('MONGO_URI is required. Set it in backend/.env before starting the API.')
  }

  await mongoose.connect(MONGO_URI, {
    maxPoolSize: 10,
  })
  console.log('MongoDB connected')
}

module.exports = connectDB
