import { useEffect, useRef } from 'react'
import { ImagePlus, RefreshCw, Trash2, Upload } from 'lucide-react'
import './ServiceImageUploader.css'

const maximumImages = 5
const maximumFileSize = 5 * 1024 * 1024
const supportedFormats = new Map([
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
])

function ServiceImageUploader({ images, onChange, error, onError, focusRef }) {
  const addInputRef = useRef(null)
  const replaceInputRefs = useRef([])
  const objectUrls = useRef(new Set())

  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url))
    objectUrls.current.clear()
  }, [])

  useEffect(() => {
    let updated = false
    const imagesWithPreviews = images.map((image) => {
      if (image.kind === 'new' && image.file && !image.preview) {
        const preview = URL.createObjectURL(image.file)
        objectUrls.current.add(preview)
        updated = true
        return { ...image, preview }
      }
      if (image.kind === 'new' && image.preview?.startsWith('blob:')) {
        objectUrls.current.add(image.preview)
      }
      return image
    })
    if (updated) onChange(imagesWithPreviews)
  }, [images, onChange])

  const createEntry = (file) => {
    const preview = URL.createObjectURL(file)
    objectUrls.current.add(preview)
    return { kind: 'new', file, preview }
  }

  const revokePreview = (image) => {
    if (image?.kind === 'new') {
      URL.revokeObjectURL(image.preview)
      objectUrls.current.delete(image.preview)
    }
  }

  const validateFile = (file) => {
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
    if (supportedFormats.get(extension) !== file.type) {
      return 'Upload JPG, JPEG, PNG, or WEBP images only.'
    }
    if (file.size === 0) return 'Images must not be empty.'
    if (file.size > maximumFileSize) return 'Each image must be 5 MB or smaller.'
    return ''
  }

  const addFiles = (fileList) => {
    const chosenFiles = Array.from(fileList || [])
    const validFiles = []
    let validationMessage = ''
    chosenFiles.forEach((file) => {
      const fileError = validateFile(file)
      if (fileError) validationMessage = fileError
      else validFiles.push(file)
    })

    const availableSlots = maximumImages - images.length
    if (validFiles.length > availableSlots) {
      validationMessage = `You can upload up to ${maximumImages} images.`
    }
    const addedFiles = validFiles.slice(0, Math.max(0, availableSlots))
    if (addedFiles.length) onChange([...images, ...addedFiles.map(createEntry)])
    onError(validationMessage)
  }

  const replaceImage = (index, file) => {
    const fileError = validateFile(file)
    if (fileError) {
      onError(fileError)
      return
    }
    const updatedImages = [...images]
    revokePreview(updatedImages[index])
    updatedImages[index] = createEntry(file)
    onChange(updatedImages)
    onError('')
  }

  const removeImage = (index) => {
    const updatedImages = [...images]
    revokePreview(updatedImages[index])
    updatedImages.splice(index, 1)
    onChange(updatedImages)
    onError('')
  }

  return (
    <div
      ref={focusRef}
      className="worker-image-uploader"
      role="group"
      aria-label="Service images"
      tabIndex={-1}
    >
      <div className="worker-image-uploader-heading">
        <div>
          <strong>Service images</strong>
          <p>Upload up to {maximumImages} images. JPG, JPEG, PNG, or WEBP; 5 MB maximum per image.</p>
        </div>
        <span className="worker-image-count">{images.length} / {maximumImages}</span>
      </div>

      {images.length > 0 && (
        <div className="worker-image-preview-grid">
          {images.map((image, index) => (
            <figure
              className="worker-image-preview"
              key={image.kind === 'existing' ? image.filename : image.preview || `${image.file?.name}-${image.file?.lastModified}-${index}`}
            >
              <img src={image.preview || ''} alt={image.file?.name || `Service image ${index + 1}`} />
              <figcaption>
                <span title={image.file?.name || image.filename}>{image.file?.name || `Image ${index + 1}`}</span>
                <div>
                  <button
                    type="button"
                    className="worker-image-tool"
                    aria-label={`Replace image ${index + 1}`}
                    title="Replace image"
                    onClick={() => replaceInputRefs.current[index]?.click()}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="worker-image-tool worker-image-tool--danger"
                    aria-label={`Remove image ${index + 1}`}
                    title="Remove image"
                    onClick={() => removeImage(index)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </figcaption>
              <input
                ref={(element) => { replaceInputRefs.current[index] = element }}
                className="worker-image-file-input"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                aria-label={`Choose a replacement for image ${index + 1}`}
                tabIndex={-1}
                onChange={(event) => {
                  if (event.target.files?.[0]) replaceImage(index, event.target.files[0])
                  event.target.value = ''
                }}
              />
            </figure>
          ))}
        </div>
      )}

      {images.length < maximumImages && (
        <>
          <input
            ref={addInputRef}
            className="worker-image-file-input"
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            aria-label="Choose service images"
            tabIndex={-1}
            onChange={(event) => {
              addFiles(event.target.files)
              event.target.value = ''
            }}
          />
          <button type="button" className="worker-image-add-button" onClick={() => addInputRef.current?.click()}>
            {images.length ? <Upload size={17} aria-hidden="true" /> : <ImagePlus size={18} aria-hidden="true" />}
            {images.length ? 'Upload more images' : 'Choose images'}
          </button>
        </>
      )}
      {error && <span className="worker-form-error" role="alert">{error}</span>}
    </div>
  )
}

export default ServiceImageUploader
