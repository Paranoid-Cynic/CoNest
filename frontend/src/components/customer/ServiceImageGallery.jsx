import { useState } from 'react'
import { Image } from 'lucide-react'
import { getCustomerServiceImageUrl } from '../../services/customerApi.js'

function ServiceImageGallery({ images = [], serviceName }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const selectedImage = images[selectedIndex]

  if (!images.length) {
    return (
      <div className="customer-detail-gallery-empty">
        <Image size={34} aria-hidden="true" />
        <span>No service images available</span>
      </div>
    )
  }

  return (
    <div className="customer-detail-gallery">
      <div className="customer-detail-gallery-main">
        <img src={getCustomerServiceImageUrl(selectedImage.url)} alt={serviceName} />
      </div>
      {images.length > 1 && (
        <div className="customer-detail-gallery-thumbnails" aria-label="Service images">
          {images.map((image, index) => (
            <button
              type="button"
              key={image.filename}
              className={index === selectedIndex ? 'is-selected' : ''}
              aria-label={`View service image ${index + 1}`}
              aria-pressed={index === selectedIndex}
              onClick={() => setSelectedIndex(index)}
            >
              <img src={getCustomerServiceImageUrl(image.url)} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default ServiceImageGallery
