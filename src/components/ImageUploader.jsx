import { useState, useRef } from 'react'
import { Upload, X, Image as ImageIcon, Loader } from 'lucide-react'
import './ImageUploader.css'

export default function ImageUploader({ onUpload, onRemove, currentImage, maxSize = 5, compact = false }) {
  const [preview, setPreview] = useState(currentImage || null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  function handleFileSelect(event) {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file')
      return
    }

    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`Image must be less than ${maxSize}MB`)
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result)
      setError('')
    }
    reader.readAsDataURL(file)

    // Call upload handler
    if (onUpload) {
      setUploading(true)
      onUpload(file)
        .then(() => setUploading(false))
        .catch((err) => {
          setError(err.message || 'Upload failed')
          setUploading(false)
          setPreview(null)
        })
    }
  }

  function handleRemove() {
    setPreview(null)
    setError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    if (onRemove) {
      onRemove()
    }
  }

  return (
    <div className={`image-uploader ${compact ? 'image-uploader-compact' : ''}`}>
      {preview ? (
        <div className="image-preview">
          <img src={preview} alt="Preview" />
          {uploading && (
            <div className="upload-overlay">
              <Loader size={24} className="spinner" />
              <span>Uploading...</span>
            </div>
          )}
          {!compact && (
            <button
              type="button"
              className="remove-image"
              onClick={handleRemove}
              disabled={uploading}
              aria-label="Remove image"
            >
              <X size={18} />
            </button>
          )}
        </div>
      ) : (
        <label className="upload-area">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            hidden
          />
          <div className="upload-content">
            {compact ? (
              <>
                <Upload size={20} />
                <span>Upload photo</span>
              </>
            ) : (
              <>
                <Upload size={28} />
                <span>Click to upload image</span>
                <small>PNG, JPG, GIF up to {maxSize}MB</small>
              </>
            )}
          </div>
        </label>
      )}
      {error && <p className="upload-error">{error}</p>}
    </div>
  )
}
