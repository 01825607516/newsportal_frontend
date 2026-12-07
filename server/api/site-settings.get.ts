import { cachedServerRequest } from '../utils/request-cache'

// Proxies the Laravel portal's site settings (logo, social links, footer text...)
// so the API token stays on the server and never reaches the browser.
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const token = String(config.newsApiToken || '')

  if (!base || !token) {
    throw createError({
      statusCode: 503,
      statusMessage: 'News API is not configured. Set NUXT_NEWS_API_BASE and NUXT_NEWS_API_TOKEN.'
    })
  }

  try {
    return await cachedServerRequest('site-settings', 300_000, async () => {
      const result = await $fetch<{ data?: Record<string, any> }>(`${base}/api/v1/site-settings`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      return { data: result.data || {} }
    })
  } catch (error: any) {
    console.error('Site settings request failed:', error?.data?.message || error?.message || error)
    throw createError({
      statusCode: error?.statusCode || error?.status || 502,
      statusMessage: error?.data?.message || 'Could not load site settings from the backend API.'
    })
  }
})
