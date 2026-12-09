import { cachedServerRequest } from '../utils/request-cache'

const allowedPlacements: Record<string, string[]> = {
  HOM: ['top_banner', 'after_lead', 'in_feed', 'sidebar', 'footer'],
  DET: ['after_headline', 'sidebar', 'in_article', 'below_article'],
  CAT: ['top_banner', 'in_feed', 'sidebar', 'bottom'],
  SEA: ['top_banner', 'in_feed', 'sidebar', 'bottom'],
  ARC: ['top_banner', 'in_feed', 'sidebar', 'bottom'],
  VID: ['after_headline', 'sidebar', 'in_article', 'below_article'],
  PHO: ['top_banner', 'sidebar', 'in_feed', 'bottom']
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = String(query.page || '')
  const position = String(query.position || '')
  const categoryId = String(query.category_id || '')
  if (!allowedPlacements[page]?.includes(position) || (categoryId && (!/^\d+$/.test(categoryId) || page !== 'CAT'))) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid ad placement.' })
  }

  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const token = String(config.newsApiToken || '')
  if (!base || !token) return { data: [] }

  const cacheKey = `ads:${page}:${position}:${categoryId}`
  try {
    return await cachedServerRequest(cacheKey, 30_000, async () => {
      const response = await $fetch<{ data?: any[] }>(`${base}/api/v1/ads`, {
        query: { page, position, ...(categoryId ? { category_id: categoryId } : {}) },
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
      })
      return {
        data: (response.data || []).map((ad) => ({
          id: String(ad.ad_id),
          title: ad.ad_title || 'বিজ্ঞাপন',
          image: ad.image_url || '',
          link: ad.ad_link || '',
          size: ad.ad_size || null
        })).filter((ad) => ad.image)
      }
    })
  } catch (error: any) {
    console.error('Ads API request failed:', error?.data?.message || error?.message || error)
    return { data: [] }
  }
})
