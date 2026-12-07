import { readerApi, setReaderCookie } from '../../utils/reader-api'

export default defineEventHandler(async (event) => {
  const b = (await readBody(event)) || {}
  const res = await readerApi<{ data: { user: any; token: string; expires_at?: string } }>(event, '/auth/login', {
    method: 'POST',
    body: { identifier: String(b.identifier ?? '').trim(), password: String(b.password ?? '') }
  })
  setReaderCookie(event, res.data.token, res.data.expires_at)
  return { user: res.data.user }
})
