const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const multer = require('multer')

const serviceUploadDirectory = path.resolve(__dirname, '../../uploads/services')
const allowedTypes = new Map([
  ['image/jpeg', new Set(['.jpg', '.jpeg'])],
  ['image/png', new Set(['.png'])],
  ['image/webp', new Set(['.webp'])],
])

const upload = multer({
  storage: multer.diskStorage({
    destination(req, file, callback) {
      fs.mkdir(serviceUploadDirectory, { recursive: true }, (error) => {
        callback(error, serviceUploadDirectory)
      })
    },
    filename(req, file, callback) {
      const extension = path.extname(file.originalname).toLowerCase()
      callback(null, `${randomUUID()}${extension}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter(req, file, callback) {
    const extensions = allowedTypes.get(file.mimetype)
    const extension = path.extname(file.originalname).toLowerCase()
    if (!extensions || !extensions.has(extension)) {
      const error = new Error('Upload JPG, JPEG, PNG, or WEBP images only.')
      error.code = 'INVALID_IMAGE_TYPE'
      callback(error)
      return
    }
    callback(null, true)
  },
})

const parseServiceImages = (req, res, next) => {
  upload.array('images', 5)(req, res, (error) => {
    if (!error) {
      next()
      return
    }

    if (error instanceof multer.MulterError) {
      const message = error.code === 'LIMIT_FILE_SIZE'
        ? 'Each image must be 5 MB or smaller.'
        : ['LIMIT_FILE_COUNT', 'LIMIT_UNEXPECTED_FILE'].includes(error.code)
          ? 'Upload no more than 5 images.'
          : 'Unable to process the uploaded images.'
      res.status(400).json({ message })
      return
    }
    if (error.code === 'INVALID_IMAGE_TYPE') {
      res.status(400).json({ message: error.message })
      return
    }
    console.error('Service image upload failed:', error)
    res.status(500).json({ message: 'Unable to store the uploaded images right now.' })
  })
}

module.exports = { parseServiceImages, serviceUploadDirectory }
