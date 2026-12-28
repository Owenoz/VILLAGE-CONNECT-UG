import { useState, useMemo, useCallback } from 'react'
import { debounce } from '../lib/utils'

/**
 * Advanced search hook with fuzzy matching and highlighting
 * @param {Array} items - Items to search through
 * @param {Array|string} searchKeys - Keys to search in each item
 * @param {Object} options - Search options
 * @returns {Object} Search state and methods
 */
export function useSearch(items, searchKeys, options = {}) {
  const {
    threshold = 0.3, // Fuzzy match threshold (0 = exact, 1 = match anything)
    caseSensitive = false,
    debounceMs = 300,
    minQueryLength = 2,
  } = options

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  // Debounced query update
  const updateDebouncedQuery = useCallback(
    debounce((value) => setDebouncedQuery(value), debounceMs),
    [debounceMs]
  )

  const handleQueryChange = useCallback((value) => {
    setQuery(value)
    updateDebouncedQuery(value)
  }, [updateDebouncedQuery])

  // Simple fuzzy match algorithm
  const fuzzyMatch = useCallback((text, pattern) => {
    if (!pattern) return true
    if (!text) return false

    const normalizedText = caseSensitive ? text : text.toLowerCase()
    const normalizedPattern = caseSensitive ? pattern : pattern.toLowerCase()

    let patternIdx = 0
    let textIdx = 0
    let matches = 0

    while (textIdx < normalizedText.length && patternIdx < normalizedPattern.length) {
      if (normalizedText[textIdx] === normalizedPattern[patternIdx]) {
        matches++
        patternIdx++
      }
      textIdx++
    }

    const matchRatio = matches / normalizedPattern.length
    return matchRatio >= (1 - threshold)
  }, [threshold, caseSensitive])

  // Filtered results
  const results = useMemo(() => {
    const searchQuery = debouncedQuery.trim()

    if (!searchQuery || searchQuery.length < minQueryLength) {
      return items
    }

    const keys = Array.isArray(searchKeys) ? searchKeys : [searchKeys]

    return items.filter(item => {
      return keys.some(key => {
        const value = getNestedValue(item, key)
        if (value === null || value === undefined) return false
        
        const stringValue = String(value)
        return fuzzyMatch(stringValue, searchQuery)
      })
    })
  }, [items, debouncedQuery, searchKeys, minQueryLength, fuzzyMatch])

  // Reset search
  const reset = useCallback(() => {
    setQuery('')
    setDebouncedQuery('')
  }, [])

  return {
    query,
    setQuery: handleQueryChange,
    results,
    isSearching: query.length >= minQueryLength,
    hasResults: results.length > 0,
    resultCount: results.length,
    reset,
  }
}

// Helper to get nested object values
function getNestedValue(obj, path) {
  return path.split('.').reduce((current, key) => current?.[key], obj)
}

/**
 * Search history hook
 * @param {string} storageKey - LocalStorage key
 * @param {number} maxHistory - Maximum history items
 * @returns {Object} History state and methods
 */
export function useSearchHistory(storageKey = 'search_history', maxHistory = 10) {
  const [history, setHistory] = useState(() => {
    try {
      const stored = localStorage.getItem(storageKey)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const addToHistory = useCallback((query) => {
    if (!query || query.trim().length < 2) return

    setHistory(prev => {
      const trimmedQuery = query.trim()
      const filtered = prev.filter(item => item !== trimmedQuery)
      const updated = [trimmedQuery, ...filtered].slice(0, maxHistory)
      
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated))
      } catch {
        // Storage full or unavailable
      }
      
      return updated
    })
  }, [storageKey, maxHistory])

  const removeFromHistory = useCallback((query) => {
    setHistory(prev => {
      const updated = prev.filter(item => item !== query)
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated))
      } catch {
        // Storage full or unavailable
      }
      return updated
    })
  }, [storageKey])

  const clearHistory = useCallback(() => {
    setHistory([])
    try {
      localStorage.removeItem(storageKey)
    } catch {
      // Storage unavailable
    }
  }, [storageKey])

  return {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
  }
}

export default useSearch
