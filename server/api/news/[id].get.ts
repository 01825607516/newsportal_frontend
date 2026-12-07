import { newsImageUrl } from '../../utils/image-url'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const token = String(config.newsApiToken || '')
  const id = getRouterParam(event, 'id')

  if (!base || !token) {
    throw createError({ statusCode: 503, statusMessage: 'News API is not configured.' })
  }
  if (!id || !/^\d+$/.test(id)) {
    throw createError({ statusCode: 400, statusMessage: 'A valid news ID is required.' })
  }

  try {
    const response = await $fetch<{ data?: Record<string, any> }>(`${base}/api/v1/news/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    const news = response.data

    if (!news || ![1, 2, 3, 5, 6].includes(Number(news.news_status))) {
      throw createError({ statusCode: 404, statusMessage: 'Published news was not found.' })
    }

    return {
      data: {
        id: String(news.news_id),
        title: news.news_headline,
        excerpt: news.news_details_brief || news.news_sub_headline || '',
        details: news.news_details || '',
        reporter: news.news_reporter || news.reporter_names || '',
        // Linkable reporters ({ id, name }); `reporter` above stays as the plain-text fallback.
        reporters: Array.isArray(news.reporters)
          ? news.reporters
              .filter((r: any) => r && Number.isInteger(Number(r.id)) && String(r.name || '').trim())
              .map((r: any) => ({ id: String(r.id), name: String(r.name).trim() }))
          : [],
        category: news.category_name || news.category_en_name || 'News',
        publishedAt: news.published_at || [news.news_pub_date, news.news_pub_time].filter(Boolean).join(' '),
        image: newsImageUrl(news.cover_img, base, 500, config.public.imageAd),
        imageCaption: news.cover_caption || news.img_caption || '',
        slug: news.news_slug || String(news.news_id)
      }
    }
  } catch (error: any) {
    if (error?.statusCode) throw error
    console.error('News detail request failed:', error?.data?.message || error?.message || error)
    throw createError({
      statusCode: error?.statusCode || error?.status || 502,
      statusMessage: error?.data?.message || 'Could not load this news article.'
    })
  }
})
