import { READER_COOKIE, clearReaderCookie, readerApi } from '../../utils/reader-api'

export default defineEventHandler(async (event) => {
  if (getCookie(event, READER_COOKIE)) {
    try { await readerApi(event, '/auth/logout', { method: 'POST', auth: true }) } catch { /* token already invalid: still log out locally */ }
  }
  clearReaderCookie(event)
  return { ok: true }
})
