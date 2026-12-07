import { readerApi, setReaderCookie } from '../../utils/reader-api'

export default defineEventHandler(async (event) => {
  const b = (await readBody(event)) || {}
  const body: Record<string, string> = {
    name: String(b.name ?? ''), password: String(b.password ?? ''), password_confirmation: String(b.password_confirmation ?? '')
  }
  if (String(b.email ?? '').trim()) body.email = String(b.email).trim()
  if (String(b.mobile ?? '').trim()) body.mobile = String(b.mobile).trim()

  const res = await readerApi<{ data: { user: any; token: string; expires_at?: string } }>(event, '/auth/register', { method: 'POST', body })
  setReaderCookie(event, res.data.token, res.data.expires_at)
  return { user: res.data.user }
})
