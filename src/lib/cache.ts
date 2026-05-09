// Response caching utility for API routes
// Implements in-memory caching with TTL and automatic invalidation

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

class ResponseCache {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Start cleanup interval (every 5 minutes)
    this.startCleanup();
  }

  /**
   * Get cached response
   * @param key Cache key
   * @returns Cached data or null if expired/not found
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  /**
   * Set cached response
   * @param key Cache key
   * @param data Data to cache
   * @param ttl Time to live in milliseconds (default: 60000 = 1 minute)
   */
  set<T>(key: string, data: T, ttl: number = 60000): void {
    this.cache.set(key, { data, timestamp: Date.now(), ttl });
  }

  /**
   * Invalidate cache entry
   * @param key Cache key to invalidate
   */
  invalidate(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Invalidate all entries matching a pattern
   * @param pattern Pattern to match (e.g., "tasks:*")
   */
  invalidatePattern(pattern: string): void {
    const regex = new RegExp(pattern.replace("*", ".*"));
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clear entire cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  stats() {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys()),
    };
  }

  /**
   * Start automatic cleanup interval
   */
  private startCleanup(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      let cleaned = 0;

      for (const [key, entry] of this.cache.entries()) {
        if (now - entry.timestamp > entry.ttl) {
          this.cache.delete(key);
          cleaned++;
        }
      }

      if (cleaned > 0) {
        console.log(`Cache cleanup: removed ${cleaned} expired entries`);
      }
    }, 5 * 60 * 1000); // Run every 5 minutes
  }

  /**
   * Stop cleanup interval (useful for tests)
   */
  stopCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

// Export singleton instance
export const responseCache = new ResponseCache();

/**
 * Helper function to generate cache key for user-specific data
 * @param userId User ID
 * @param resource Resource type (e.g., "tasks", "events")
 * @param filters Additional filter identifiers
 * @returns Cache key
 */
export function getCacheKey(
  userId: string,
  resource: string,
  filters?: Record<string, string | number>
): string {
  let key = `${userId}:${resource}`;
  if (filters) {
    const sortedFilters = Object.entries(filters)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v}`)
      .join("|");
    key += `:${sortedFilters}`;
  }
  return key;
}

/**
 * Helper function for common cache TTLs
 */
export const CACHE_TTL = {
  SHORT: 30 * 1000, // 30 seconds - for frequently changing data
  MEDIUM: 5 * 60 * 1000, // 5 minutes - for user-specific data
  LONG: 30 * 60 * 1000, // 30 minutes - for static data
  VERY_LONG: 24 * 60 * 60 * 1000, // 24 hours - for static resources
} as const;
