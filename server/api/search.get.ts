import { newsImageUrl } from '../utils/image-url'
import { categorySlugFromNames } from '../../utils/category-slug'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const token = String(config.newsApiToken || '')
  const query = getQuery(event)

  if (!base || !token) {
    throw createError({ statusCode: 503, statusMessage: 'News API is not configured.' })
  }

  const params: Record<string, string> = { per_page: '12' }
  for (const key of ['q', 'date', 'reporter_id', 'category_id', 'type', 'sort', 'page']) {
    const value = query[key]
    if (typeof value === 'string' && value.trim()) params[key] = value.trim()
  }
  if (params.q && params.q.length > 150) {
    throw createError({ statusCode: 400, statusMessage: 'Search text must be 150 characters or fewer.' })
  }
  if (params.page && (!/^\d+$/.test(params.page) || Number(params.page) < 1 || Number(params.page) > 10000)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid search page.' })
  }

  try {
    const response = await $fetch<{ data?: Record<string, any>[]; meta?: { total?: number; last_page?: number } }>(
      `${base}/api/v1/news/search`,
      { query: params, headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } }
    )
    return {
      data: (response.data || []).map((news) => ({
        id: String(news.news_id),
        title: news.news_headline || '',
        summary: news.news_details_brief || '',
        category: news.sub_sub_category_name || news.sub_category_name || news.category_name || 'News',
        categorySlug: categorySlugFromNames(Number(news.news_type) === 3
          ? [news.sub_category_name, news.sub_category_en_name, news.sub_sub_category_name, news.sub_sub_category_en_name, news.category_name, news.category_en_name]
          : [news.category_name, news.category_en_name]),
        image: news.cover_img_url || newsImageUrl(news.cover_img, base, 500, config.public.imageAd),
        imageCaption: news.cover_caption || news.img_caption || '',
        publishedAt: news.published_at || [news.news_pub_date, news.news_pub_time].filter(Boolean).join(' '),
        slug: news.news_slug || String(news.news_id),
        type: Number(news.news_type) || 1,
        typeName: news.type_name || '',
        reporter: news.reporter_names || news.news_reporter || ''
      })),
      meta: {
        total: Number(response.meta?.total) || 0,
        lastPage: Number(response.meta?.last_page) || 1
      }
    }
  } catch (error: any) {
    console.error('News search request failed:', error?.data?.message || error?.message || error)
    throw createError({
      statusCode: error?.statusCode || error?.status || 502,
      statusMessage: error?.data?.message || 'Could not search news right now.'
    })
  }
})
