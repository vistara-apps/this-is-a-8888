/**
 * Simple in-memory cache implementation
 */
class MemoryCache {
  constructor(options = {}) {
    this.cache = new Map();
    this.defaultTTL = options.defaultTTL || 5 * 60 * 1000; // 5 minutes in milliseconds
    this.maxSize = options.maxSize || 100; // Maximum number of items in cache
  }

  /**
   * Set a value in the cache
   * @param {string} key - Cache key
   * @param {any} value - Value to store
   * @param {number} ttl - Time to live in milliseconds (optional)
   */
  set(key, value, ttl = this.defaultTTL) {
    // If cache is at max size, remove the oldest item
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }

    const expiresAt = Date.now() + ttl;
    this.cache.set(key, { value, expiresAt });
    
    // Set timeout to automatically delete expired item
    setTimeout(() => {
      this.delete(key);
    }, ttl);
  }

  /**
   * Get a value from the cache
   * @param {string} key - Cache key
   * @returns {any} - Cached value or undefined if not found or expired
   */
  get(key) {
    const item = this.cache.get(key);
    
    // Return undefined if item doesn't exist or is expired
    if (!item || item.expiresAt < Date.now()) {
      this.delete(key);
      return undefined;
    }
    
    return item.value;
  }

  /**
   * Delete a value from the cache
   * @param {string} key - Cache key
   */
  delete(key) {
    this.cache.delete(key);
  }

  /**
   * Clear all values from the cache
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Get the number of items in the cache
   * @returns {number} - Number of items
   */
  size() {
    return this.cache.size;
  }

  /**
   * Get all keys in the cache
   * @returns {Array} - Array of keys
   */
  keys() {
    return Array.from(this.cache.keys());
  }
}

// Create a global cache instance
const globalCache = new MemoryCache();

/**
 * Memoize a function (cache its results)
 * @param {Function} fn - Function to memoize
 * @param {Object} options - Options object
 * @returns {Function} - Memoized function
 */
export const memoize = (fn, options = {}) => {
  const {
    ttl = 5 * 60 * 1000, // 5 minutes
    maxSize = 100,
    keyFn = (...args) => JSON.stringify(args)
  } = options;
  
  const cache = new MemoryCache({ defaultTTL: ttl, maxSize });
  
  return (...args) => {
    const key = keyFn(...args);
    const cachedResult = cache.get(key);
    
    if (cachedResult !== undefined) {
      return cachedResult;
    }
    
    const result = fn(...args);
    
    // Handle promises
    if (result instanceof Promise) {
      return result.then(value => {
        cache.set(key, value, ttl);
        return value;
      });
    }
    
    cache.set(key, result, ttl);
    return result;
  };
};

/**
 * Cache API responses
 * @param {Function} fetchFn - Function that returns a Promise (like fetch)
 * @param {string} cacheKey - Key to use for caching
 * @param {Object} options - Caching options
 * @returns {Promise} - Promise that resolves to the response
 */
export const cacheApiResponse = async (fetchFn, cacheKey, options = {}) => {
  const { ttl = 5 * 60 * 1000 } = options;
  
  // Check if response is in cache
  const cachedResponse = globalCache.get(cacheKey);
  if (cachedResponse !== undefined) {
    return cachedResponse;
  }
  
  // Fetch fresh data
  const response = await fetchFn();
  
  // Cache the response
  globalCache.set(cacheKey, response, ttl);
  
  return response;
};

/**
 * Clear cached API responses that match a prefix
 * @param {string} keyPrefix - Prefix to match
 */
export const clearCachedApiResponses = (keyPrefix) => {
  const keys = globalCache.keys();
  
  keys.forEach(key => {
    if (key.startsWith(keyPrefix)) {
      globalCache.delete(key);
    }
  });
};

export default {
  MemoryCache,
  globalCache,
  memoize,
  cacheApiResponse,
  clearCachedApiResponses
};

