/**
 * Analytics and Performance Monitoring Utilities
 * Supports Google Analytics 4, custom events, and Web Vitals
 */

// Initialize analytics (call this in main.jsx after app loads)
export function initAnalytics() {
  // Check if GA is loaded
  if (typeof window === 'undefined' || !window.gtag) {
    console.warn('Google Analytics not loaded')
    return
  }

  // Track initial page view
  trackPageView(window.location.pathname)

  // Monitor Web Vitals
  if ('web-vital' in window || typeof import.meta.env.VITE_TRACK_PERFORMANCE !== 'undefined') {
    monitorWebVitals()
  }
}

// Track page views
export function trackPageView(path, title = document.title) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', import.meta.env.VITE_GA_MEASUREMENT_ID, {
      page_path: path,
      page_title: title,
    })
  }
}

// Track custom events
export function trackEvent(eventName, eventParams = {}) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, eventParams)
  }
  
  // Also log to console in development
  if (import.meta.env.DEV) {
    console.log('📊 Event:', eventName, eventParams)
  }
}

// Specific event trackers
export const events = {
  // User actions
  signup: (method = 'email') => {
    trackEvent('sign_up', { method })
  },

  login: (method = 'email') => {
    trackEvent('login', { method })
  },

  logout: () => {
    trackEvent('logout')
  },

  // Marketplace
  viewProduct: (productId, category) => {
    trackEvent('view_item', {
      item_id: productId,
      item_category: category,
    })
  },

  addListing: (category, price) => {
    trackEvent('create_listing', {
      item_category: category,
      value: price,
      currency: 'UGX',
    })
  },

  favoriteListing: (productId) => {
    trackEvent('add_to_wishlist', {
      item_id: productId,
    })
  },

  // Transport
  searchRiders: (location) => {
    trackEvent('search', {
      search_term: location,
      search_type: 'riders',
    })
  },

  requestRide: (riderId, fare) => {
    trackEvent('begin_checkout', {
      item_id: riderId,
      value: fare,
      currency: 'UGX',
    })
  },

  // Posts
  createPost: (hasImage) => {
    trackEvent('create_post', {
      has_image: hasImage,
    })
  },

  likePost: (postId) => {
    trackEvent('like_post', {
      item_id: postId,
    })
  },

  sharePost: (postId, method) => {
    trackEvent('share', {
      content_type: 'post',
      item_id: postId,
      method,
    })
  },

  // Messages
  sendMessage: (recipientId) => {
    trackEvent('send_message', {
      recipient_id: recipientId,
    })
  },

  // Village Office
  submitReport: (reportType, isAnonymous) => {
    trackEvent('submit_report', {
      report_type: reportType,
      is_anonymous: isAnonymous,
    })
  },

  // Errors
  error: (errorMessage, errorType = 'unknown') => {
    trackEvent('exception', {
      description: errorMessage,
      error_type: errorType,
      fatal: false,
    })
  },
}

// Web Vitals monitoring
function monitorWebVitals() {
  // Largest Contentful Paint (LCP)
  if ('PerformanceObserver' in window) {
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        
        trackEvent('web_vital', {
          name: 'LCP',
          value: Math.round(lastEntry.renderTime || lastEntry.loadTime),
          rating: lastEntry.renderTime < 2500 ? 'good' : lastEntry.renderTime < 4000 ? 'needs_improvement' : 'poor',
        })
      })

      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })
    } catch (e) {
      console.warn('LCP monitoring failed:', e)
    }

    // First Input Delay (FID)
    try {
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach(entry => {
          trackEvent('web_vital', {
            name: 'FID',
            value: Math.round(entry.processingStart - entry.startTime),
            rating: entry.processingStart - entry.startTime < 100 ? 'good' : entry.processingStart - entry.startTime < 300 ? 'needs_improvement' : 'poor',
          })
        })
      })

      fidObserver.observe({ entryTypes: ['first-input'] })
    } catch (e) {
      console.warn('FID monitoring failed:', e)
    }

    // Cumulative Layout Shift (CLS)
    try {
      let clsValue = 0
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value
          }
        }
      })

      clsObserver.observe({ entryTypes: ['layout-shift'] })

      // Report CLS when page becomes hidden
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          trackEvent('web_vital', {
            name: 'CLS',
            value: Math.round(clsValue * 1000) / 1000,
            rating: clsValue < 0.1 ? 'good' : clsValue < 0.25 ? 'needs_improvement' : 'poor',
          })
        }
      })
    } catch (e) {
      console.warn('CLS monitoring failed:', e)
    }
  }

  // Time to First Byte (TTFB)
  if (window.performance && window.performance.timing) {
    window.addEventListener('load', () => {
      const ttfb = window.performance.timing.responseStart - window.performance.timing.requestStart
      
      trackEvent('web_vital', {
        name: 'TTFB',
        value: Math.round(ttfb),
        rating: ttfb < 800 ? 'good' : ttfb < 1800 ? 'needs_improvement' : 'poor',
      })
    })
  }
}

// User timing API helpers
export function startTiming(label) {
  if (typeof window !== 'undefined' && window.performance) {
    window.performance.mark(`${label}-start`)
  }
}

export function endTiming(label, category = 'timing') {
  if (typeof window !== 'undefined' && window.performance) {
    window.performance.mark(`${label}-end`)
    
    try {
      window.performance.measure(
        label,
        `${label}-start`,
        `${label}-end`
      )

      const measure = window.performance.getEntriesByName(label)[0]
      
      trackEvent('timing_complete', {
        name: label,
        value: Math.round(measure.duration),
        event_category: category,
      })

      // Clean up marks
      window.performance.clearMarks(`${label}-start`)
      window.performance.clearMarks(`${label}-end`)
      window.performance.clearMeasures(label)
    } catch (e) {
      console.warn('Timing measurement failed:', e)
    }
  }
}

// Session tracking
export function trackSession() {
  const sessionStart = Date.now()
  const sessionId = `session_${sessionStart}_${Math.random().toString(36).substring(7)}`

  // Track session start
  trackEvent('session_start', {
    session_id: sessionId,
  })

  // Track session end when page unloads
  window.addEventListener('beforeunload', () => {
    const sessionDuration = Math.round((Date.now() - sessionStart) / 1000)
    
    trackEvent('session_end', {
      session_id: sessionId,
      session_duration: sessionDuration,
    })
  })

  return sessionId
}

// A/B Testing helper
export function getExperimentVariant(experimentName, variants = ['A', 'B']) {
  const storageKey = `experiment_${experimentName}`
  
  // Check if user already has a variant
  const stored = localStorage.getItem(storageKey)
  if (stored && variants.includes(stored)) {
    return stored
  }

  // Assign random variant
  const variant = variants[Math.floor(Math.random() * variants.length)]
  localStorage.setItem(storageKey, variant)

  // Track experiment exposure
  trackEvent('experiment_exposure', {
    experiment_name: experimentName,
    variant_name: variant,
  })

  return variant
}

export default {
  init: initAnalytics,
  trackPageView,
  trackEvent,
  events,
  startTiming,
  endTiming,
  trackSession,
  getExperimentVariant,
}
