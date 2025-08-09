// Simple browser-compatible LRU Cache implementation
export class SimpleLRUCache<K, V> {
  private cache: Map<K, { value: V; timestamp: number }>
  private maxSize: number
  private ttl: number

  constructor(options: { max: number; ttl?: number }) {
    this.cache = new Map()
    this.maxSize = options.max
    this.ttl = options.ttl || Infinity
  }

  get(key: K): V | undefined {
    const item = this.cache.get(key)
    if (!item) return undefined

    // Check if expired
    if (this.ttl !== Infinity && Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key)
      return undefined
    }

    // Move to end (most recently used)
    this.cache.delete(key)
    this.cache.set(key, item)
    
    return item.value
  }

  set(key: K, value: V): void {
    // Remove if exists to update position
    if (this.cache.has(key)) {
      this.cache.delete(key)
    }

    // Add to end
    this.cache.set(key, { value, timestamp: Date.now() })

    // Remove oldest if over capacity
    if (this.cache.size > this.maxSize) {
      const firstKey = this.cache.keys().next().value
      this.cache.delete(firstKey)
    }
  }

  has(key: K): boolean {
    const item = this.cache.get(key)
    if (!item) return false

    // Check if expired
    if (this.ttl !== Infinity && Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key)
      return false
    }

    return true
  }

  delete(key: K): boolean {
    return this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }

  get size(): number {
    // Clean up expired items first
    if (this.ttl !== Infinity) {
      const now = Date.now()
      for (const [key, item] of this.cache.entries()) {
        if (now - item.timestamp > this.ttl) {
          this.cache.delete(key)
        }
      }
    }
    return this.cache.size
  }

  keys(): IterableIterator<K> {
    return this.cache.keys()
  }

  values(): IterableIterator<V> {
    const values: V[] = []
    for (const item of this.cache.values()) {
      values.push(item.value)
    }
    return values[Symbol.iterator]()
  }

  entries(): IterableIterator<[K, V]> {
    const entries: [K, V][] = []
    for (const [key, item] of this.cache.entries()) {
      entries.push([key, item.value])
    }
    return entries[Symbol.iterator]()
  }

  forEach(callback: (value: V, key: K, map: Map<K, V>) => void): void {
    for (const [key, item] of this.cache.entries()) {
      // Skip expired items
      if (this.ttl !== Infinity && Date.now() - item.timestamp > this.ttl) {
        this.cache.delete(key)
        continue
      }
      callback(item.value, key, new Map())
    }
  }

  purgeStale(): void {
    if (this.ttl === Infinity) return
    
    const now = Date.now()
    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > this.ttl) {
        this.cache.delete(key)
      }
    }
  }
}