import type { H3Event } from 'h3'

// Reader (visitor) accounts. The Laravel portal token and the reader token NEVER reach browser JS:
//  - portal token  -> sent here as X-API-Token (server only)
//  - reader token  -> kept in an httpOnly cookie, sent as Authorization: Bearer
export const READER_COOKIE = 'reader_token'

type ReaderCall = { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: Record<string, any>; query?: Record<string, any>; auth?: boolean }

export function setReaderCookie(event: H3Event, token: string, expiresAt?: string) {
  const expires = expiresAt ? Date.parse(expiresAt) : NaN
  const maxAge = Number.isFinite(expires) ? Math.max(60, Math.floor((expires - Date.now()) / 1000)) : 60 * 60 * 24 * 30
  setCookie(event, READER_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // needs HTTPS in production
    path: '/',
    maxAge
  })
}

export function clearReaderCookie(event: H3Event) {
  deleteCookie(event, READER_COOKIE, { path: '/' })
}

function toApiError(event: H3Event, error: any, authed: boolean) {
  const status = Number(error?.statusCode || error?.status || error?.response?.status) || 502
  const payload = error?.data && typeof error.data === 'object' ? error.data : {}
  if (status === 401 && authed) clearReaderCookie(event) // expired or revoked reader token
  const retryAfter = Number(error?.response?.headers?.get?.('retry-after')) || undefined
  if (retryAfter) setResponseHeader(event, 'Retry-After', String(retryAfter))
  return createError({
    statusCode: status,
    statusMessage: 'Request failed',
    data: { code: payload.error || '', message: payload.message || '', errors: payload.errors || null, retryAfter }
  })
}

/** Call the Laravel reader API (/api/v1/...) with the portal token, and the reader token when `auth`. */
export async function readerApi<T = any>(event: H3Event, path: string, call: ReaderCall = {}): Promise<T> {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const token = String(config.newsApiToken || '')
  if (!base || !token) throw createError({ statusCode: 503, statusMessage: 'News API is not configured.' })

  const headers: Record<string, string> = { 'X-API-Token': token, Accept: 'application/json' }
  // Laravel throttles per client IP: forward the visitor's real IP (it must trust this server via TRUSTED_PROXIES).
  const ip = getRequestIP(event, { xForwardedFor: true })
  if (ip) headers['X-Forwarded-For'] = ip

  if (call.auth) {
    const readerToken = getCookie(event, READER_COOKIE)
    if (!readerToken) throw createError({ statusCode: 401, statusMessage: 'Not logged in.', data: { code: 'unauthenticated' } })
    headers.Authorization = `Bearer ${readerToken}`
  }

  try {
    return await $fetch<T>(`${base}/api/v1${path}`, { method: call.method || 'GET', body: call.body, query: call.query, headers })
  } catch (error: any) {
    throw toApiError(event, error, Boolean(call.auth))
  }
}
