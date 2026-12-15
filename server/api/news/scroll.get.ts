import { categorySlugFromNames } from '../../../utils/category-slug'
import { newsImageUrl } from '../../utils/image-url'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const token = String(config.newsApiToken || '')
  const query = getQuery(event)
  const afterId = String(query.after_id || '').trim()
  const categoryId = String(query.category_id || '').trim()
  const requestedLimit = String(query.limit || '6')
  const limit = /^\d+$/.test(requestedLimit) ? Number(requestedLimit) : 0

  if (!base || !token) throw createError({ statusCode: 503, statusMessage: 'News API is not configured.' })
  if (!/^\d+$/.test(afterId) || (categoryId && !/^\d+$/.test(categoryId)) || limit < 1 || limit > 6) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid news scroll batch.' })
  }

  try {
    const params = new URLSearchParams({ after_id: afterId, per_page: String(limit) })
    if (categoryId) params.set('category_id', categoryId)
    const response = await $fetch<{ data?: Record<string, any>[]; meta?: { total?: number } }>(`${base}/api/v1/news?${params}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    const rows = response.data || []
    const headers = { Authorization: `Bearer ${token}` }
    const results = await Promise.allSettled(rows.map(async (item) => {
      const id = String(item.news_id || '')
      if (!/^\d+$/.test(id)) return null
      const detailResponse = await $fetch<{ data?: Record<string, any> }>(`${base}/api/v1/news/${encodeURIComponent(id)}`, { headers })
      const news = detailResponse.data || {}
      const categoryName = String(item.category_name || news.category_name || news.category_en_name || 'News')
      const reporters = Array.isArray(news.reporters)
        ? news.reporters.filter((reporter: any) => reporter && String(reporter.name || '').trim())
            .map((reporter: any) => ({ id: String(reporter.id || ''), name: String(reporter.name).trim() }))
        : []

      return {
        id,
        slug: String(item.news_slug || news.news_slug || id),
        title: String(item.news_headline || news.news_headline || ''),
        category: categoryName,
        categorySlug: categorySlugFromNames([categoryName]),
        categoryId: String(news.cat_id || item.cat_id || ''),
        categoryChild1Id: String(news.cat_child_1 || item.cat_child_1 || ''),
        categoryChild2Id: String(news.cat_child_2 || item.cat_child_2 || ''),
        type: Number(news.news_type || item.news_type) || 1,
        excerpt: String(item.news_details_brief || news.news_details_brief || news.news_sub_headline || ''),
        details: String(news.news_details || ''),
        reporter: String(news.reporter_names || news.news_reporter || item.reporter_names || item.news_reporter || ''),
        reporters,
        publishedAt: String(news.published_at || item.published_at || [item.news_pub_date, item.news_pub_time].filter(Boolean).join(' ')),
        image: newsImageUrl(news.cover_img || item.cover_img, base, 500, config.public.imageAd),
        imageCaption: String(news.cover_caption || news.img_caption || item.cover_caption || item.img_caption || '')
      }
    }))
    const data = results.flatMap((result) => result.status === 'fulfilled' && result.value ? [result.value] : [])
    if (rows.length && !data.length) throw createError({ statusCode: 502, statusMessage: 'Could not load article details for this batch.' })

    return { data, hasMore: Number(response.meta?.total || 0) > rows.length }
  } catch (error: any) {
    if (error?.statusCode) throw error
    throw createError({ statusCode: error?.statusCode || error?.status || 502, statusMessage: error?.data?.message || 'Could not load the next news batch.' })
  }
})