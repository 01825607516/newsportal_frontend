// Reader (visitor) login + saved news. All state lives in the browser memory; the login token itself
// is an httpOnly cookie managed by the Nuxt server routes (/api/auth/*, /api/saved/*).
export type ReaderUser = { id: number; name: string; email: string | null; mobile: string | null }

export type ReaderError = { status: number; message: string; code: string; fields: Record<string, string>; retryAfter?: number }

let initPromise: Promise<void> | null = null

/** Normalise a failed $fetch into something a form can show. */
export function readerError(error: any): ReaderError {
  const status = Number(error?.statusCode || error?.status || error?.response?.status) || 0
  const data = error?.data?.data || {}
  const fields: Record<string, string> = {}
  for (const [field, messages] of Object.entries((data.errors || {}) as Record<string, string[]>)) {
    fields[field] = bnFieldMessage(String(Array.isArray(messages) ? messages[0] : messages))
  }
  let message = ''
  if (status === 401) message = 'ইমেইল/মোবাইল অথবা পাসওয়ার্ড ভুল।'
  else if (status === 429) {
    const minutes = Math.max(1, Math.ceil(Number(data.retryAfter || 60) / 60))
    message = `অনেকবার চেষ্টা করা হয়েছে। ${minutes} মিনিট পরে আবার চেষ্টা করুন।`
  } else if (status === 422 && Object.keys(fields).length) message = 'ফর্মের তথ্য যাচাই করুন।'
  else if (status === 0) message = 'সার্ভারের সঙ্গে যোগাযোগ করা যাচ্ছে না।'
  else message = 'কিছু একটা সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।'
  return { status, message, code: String(data.code || ''), fields, retryAfter: data.retryAfter }
}

function bnFieldMessage(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('already registered')) return 'এটি আগেই নিবন্ধিত। লগইন করুন।'
  if (m.includes('multiple existing accounts')) return 'এই নম্বর নিয়ে সমস্যা আছে। ইমেইল দিয়ে চেষ্টা করুন বা সাইট অ্যাডমিনের সঙ্গে যোগাযোগ করুন।'
  if (m.includes('confirmation')) return 'পাসওয়ার্ড দুটি মিলছে না।'
  if (m.includes('at least 8')) return 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।'
  if (m.includes('mobile') && (m.includes('valid') || m.includes('invalid') || m.includes('digits'))) return 'সঠিক মোবাইল নম্বর দিন।'
  if (m.includes('email') && (m.includes('valid') || m.includes('invalid'))) return 'সঠিক ইমেইল দিন।'
  if (m.includes('required')) return 'এই ঘরটি পূরণ করুন।'
  return message
}

export function useReader() {
  const user = useState<ReaderUser | null>('reader-user', () => null)
  const savedIds = useState<string[]>('reader-saved-ids', () => [])
  const ready = useState<boolean>('reader-ready', () => false)

  const loggedIn = computed(() => Boolean(user.value))
  const isSaved = (id: string | number) => savedIds.value.includes(String(id))

  async function loadSavedIds() {
    try {
      const res = await $fetch<{ ids: string[] }>('/api/saved/ids')
      savedIds.value = res.ids
    } catch { savedIds.value = [] }
  }

  /** Ask the server who is logged in (once per page load). Safe to call from anywhere. */
  function init(): Promise<void> {
    if (ready.value) return Promise.resolve()
    if (!initPromise) {
      initPromise = (async () => {
        try {
          const res = await $fetch<{ user: ReaderUser | null }>('/api/auth/me')
          user.value = res.user
          if (res.user) await loadSavedIds()
        } catch { user.value = null } finally {
          ready.value = true
          initPromise = null
        }
      })()
    }
    return initPromise
  }

  async function login(identifier: string, password: string) {
    const res = await $fetch<{ user: ReaderUser }>('/api/auth/login', { method: 'POST', body: { identifier, password } })
    user.value = res.user
    await loadSavedIds()
  }

  async function register(form: { name: string; email?: string; mobile?: string; password: string; password_confirmation: string }) {
    const res = await $fetch<{ user: ReaderUser }>('/api/auth/register', { method: 'POST', body: form })
    user.value = res.user
    savedIds.value = []
  }

  async function logout() {
    try { await $fetch('/api/auth/logout', { method: 'POST' }) } catch { /* cookie is cleared server-side regardless */ }
    user.value = null
    savedIds.value = []
  }

  /** Save / unsave with an instant UI update. Returns 'login' when the visitor must log in first. */
  async function toggleSave(id: string | number): Promise<'ok' | 'login' | 'error'> {
    if (!ready.value) await init()
    if (!user.value) return 'login'
    const key = String(id)
    const wasSaved = savedIds.value.includes(key)
    savedIds.value = wasSaved ? savedIds.value.filter((x) => x !== key) : [...savedIds.value, key]
    try {
      await $fetch(`/api/saved/${key}`, { method: wasSaved ? 'DELETE' : 'PUT' })
      return 'ok'
    } catch (error: any) {
      savedIds.value = wasSaved ? [...savedIds.value, key] : savedIds.value.filter((x) => x !== key) // roll back
      if (Number(error?.statusCode || error?.status) === 401) {
        user.value = null
        savedIds.value = []
        return 'login'
      }
      return 'error'
    }
  }

  return { user, ready, loggedIn, savedIds, isSaved, init, login, register, logout, toggleSave }
}

/** Only allow same-site redirects after login. */
export function safeRedirect(value: unknown): string {
  const target = Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '')
  return target.startsWith('/') && !target.startsWith('//') && !target.includes('\\') ? target : '/'
}
