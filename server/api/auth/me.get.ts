import { READER_COOKIE, readerApi } from '../../utils/reader-api'

// Always 200 for "not logged in" so the browser console stays clean on every page load.
export default defineEventHandler(async (event) => {
  if (!getCookie(event, READER_COOKIE)) return { user: null }
  try {
    const res = await readerApi<{ data: { user: any } }>(event, '/me', { auth: true })
    return { user: res.data.user }
  } catch (error: any) {
    if (error?.statusCode === 401) return { user: null } // cookie already cleared by readerApi
    throw error
  }
})
