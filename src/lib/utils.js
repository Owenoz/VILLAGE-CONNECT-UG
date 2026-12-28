/**
 * Utility Functions for Village Connect Uganda
 */

/**
 * Format currency in Ugandan Shillings
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
  return `UGX ${Number(amount).toLocaleString('en-UG')}`
}

/**
 * Format relative time (e.g., "2 hours ago")
 * @param {Date|string} date - Date to format
 * @returns {string} Relative time string
 */
export function formatRelativeTime(date) {
  const now = new Date()
  const then = new Date(date)
  const seconds = Math.floor((now - then) / 1000)

  if (seconds < 60) return 'Just now'
  
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`
  
  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`
  
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} ago`
  
  const years = Math.floor(days / 365)
  return `${years} ${years === 1 ? 'year' : 'years'} ago`
}

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + '...'
}

/**
 * Generate initials from name
 * @param {string} name - Full name
 * @returns {string} Initials
 */
export function generateInitials(name) {
  if (!name) return 'VC'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')
}

/**
 * Validate Ugandan phone number
 * @param {string} phone - Phone number
 * @returns {boolean} Is valid
 */
export function isValidUgandanPhone(phone) {
  // Ugandan numbers: +256XXXXXXXXX or 0XXXXXXXXX
  const pattern = /^(\+256|0)[7][0-9]{8}$/
  return pattern.test(phone.replace(/\s/g, ''))
}

/**
 * Format phone number for display
 * @param {string} phone - Phone number
 * @returns {string} Formatted phone
 */
export function formatPhoneNumber(phone) {
  if (!phone) return ''
  const cleaned = phone.replace(/\s/g, '')
  
  if (cleaned.startsWith('+256')) {
    return `+256 ${cleaned.substring(4, 7)} ${cleaned.substring(7)}`
  }
  
  if (cleaned.startsWith('0')) {
    return `0${cleaned.substring(1, 4)} ${cleaned.substring(4)}`
  }
  
  return phone
}

/**
 * Debounce function for search inputs
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
export function debounce(func, wait = 300) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Generate random color for avatars
 * @returns {string} Color class name
 */
export function getRandomAvatarColor() {
  const colors = ['rose', 'green', 'blue', 'purple', 'amber']
  return colors[Math.floor(Math.random() * colors.length)]
}

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid
 */
export function isValidEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return pattern.test(email)
}

/**
 * Check if user is online (last seen within 5 minutes)
 * @param {Date|string} lastSeen - Last seen timestamp
 * @returns {boolean} Is online
 */
export function isUserOnline(lastSeen) {
  if (!lastSeen) return false
  const now = new Date()
  const then = new Date(lastSeen)
  const minutes = Math.floor((now - then) / 1000 / 60)
  return minutes < 5
}

/**
 * Calculate estimated travel time (rough estimate)
 * @param {number} distanceKm - Distance in kilometers
 * @param {string} vehicleType - Type of vehicle
 * @returns {string} Estimated time
 */
export function estimateTravelTime(distanceKm, vehicleType = 'motorcycle') {
  // Average speeds: motorcycle ~40 km/h in rural areas
  const avgSpeed = vehicleType === 'motorcycle' ? 40 : 30
  const hours = distanceKm / avgSpeed
  const minutes = Math.ceil(hours * 60)
  
  if (minutes < 60) return `${minutes} min`
  
  const hrs = Math.floor(minutes / 60)
  const mins = minutes % 60
  
  if (mins === 0) return `${hrs} hr${hrs > 1 ? 's' : ''}`
  return `${hrs} hr${hrs > 1 ? 's' : ''} ${mins} min`
}

/**
 * Calculate estimated fare based on distance
 * @param {number} distanceKm - Distance in kilometers
 * @param {number} baseRate - Base rate per km (default 1000 UGX)
 * @returns {number} Estimated fare
 */
export function estimateFare(distanceKm, baseRate = 1000) {
  const minimumFare = 2000 // Minimum fare
  const calculatedFare = Math.ceil(distanceKm * baseRate)
  return Math.max(minimumFare, calculatedFare)
}

/**
 * Compress image before upload (client-side)
 * @param {File} file - Image file
 * @param {number} maxWidth - Maximum width
 * @param {number} maxHeight - Maximum height
 * @param {number} quality - Quality (0-1)
 * @returns {Promise<Blob>} Compressed image
 */
export function compressImage(file, maxWidth = 1200, maxHeight = 1200, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target.result
      
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let { width, height } = img
        
        // Calculate new dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width *= ratio
          height *= ratio
        }
        
        canvas.width = width
        canvas.height = height
        
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        
        canvas.toBlob(
          (blob) => resolve(blob),
          file.type,
          quality
        )
      }
      
      img.onerror = reject
    }
    
    reader.onerror = reject
  })
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} Success status
 */
export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      return true
    }
    // Fallback for older browsers
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    return true
  } catch (error) {
    console.error('Copy failed:', error)
    return false
  }
}

/**
 * Share content using Web Share API
 * @param {Object} data - Share data {title, text, url}
 * @returns {Promise<boolean>} Success status
 */
export async function shareContent(data) {
  try {
    if (navigator.share) {
      await navigator.share(data)
      return true
    }
    // Fallback: copy URL to clipboard
    if (data.url) {
      return await copyToClipboard(data.url)
    }
    return false
  } catch (error) {
    // User cancelled or error occurred
    return false
  }
}

/**
 * Get greeting based on time of day
 * @returns {string} Greeting message
 */
export function getGreeting() {
  const hour = new Date().getHours()
  
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

/**
 * Sanitize user input to prevent XSS
 * @param {string} input - User input
 * @returns {string} Sanitized input
 */
export function sanitizeInput(input) {
  if (!input) return ''
  const div = document.createElement('div')
  div.textContent = input
  return div.innerHTML
}

/**
 * Format file size
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Check if device is mobile
 * @returns {boolean} Is mobile device
 */
export function isMobileDevice() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

/**
 * Local storage helpers with error handling
 */
export const storage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch {
      return defaultValue
    }
  },
  
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch {
      return false
    }
  },
  
  remove(key) {
    try {
      localStorage.removeItem(key)
      return true
    } catch {
      return false
    }
  },
  
  clear() {
    try {
      localStorage.clear()
      return true
    } catch {
      return false
    }
  }
}
