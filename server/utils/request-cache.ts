type CachedValue = { expiresAt: number; value: unknown }

const responseCache = new Map<string, CachedValue>()
const pendingRequests = new Map<string, Promise<unknown>>()

// Coalesce concurrent proxy requests and briefly reuse successful upstream responses.
export async function cachedServerRequest<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const cached = responseCache.get(key)
  if (cached && cached.expiresAt > Date.now()) return cached.value as T
  if (cached) responseCache.delete(key)

  const pending = pendingRequests.get(key)
  if (pending) return pending as Promise<T>

  const request = load()
    .then((value) => {
      responseCache.set(key, { expiresAt: Date.now() + ttlMs, value })
      return value
    })
    .finally(() => pendingRequests.delete(key))

  pendingRequests.set(key, request)
  return request
}
