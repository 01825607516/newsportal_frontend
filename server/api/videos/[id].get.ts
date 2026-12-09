type MediaRow = { media_type?: number | string; video_link?: string | null }

function youtubeEmbedUrl(value: unknown): string {
  const raw = String(value || '').trim()
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return `https://www.youtube-nocookie.com/embed/${raw}?rel=0`

  try {
    const url = new URL(raw)
    if (!['http:', 'https:'].includes(url.protocol)) return ''
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    let id = ''
    if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || ''
    else if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      id = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/)?.[1] || url.searchParams.get('v') || ''
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : ''
  } catch {
    return ''
  }
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const token = String(config.newsApiToken || '')
  const identifier = String(getRouterParam(event, 'id') || '').trim()

  if (!base || !token) throw createError({ statusCode: 503, statusMessage: 'News API is not configured.' })
  if (!identifier || identifier.length > 255) throw createError({ statusCode: 400, statusMessage: 'A valid video ID or slug is required.' })

  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' }
  try {
    let id = identifier
    if (!/^\d+$/.test(identifier)) {
      const params = new URLSearchParams({ per_page: '1', fields: 'news_id,news_slug' })
      params.set('filter[news_slug]', identifier)
      const matches = await $fetch<{ data?: { news_id?: string | number }[] }>(
        `${base}/api/v1/tables/news_info?${params.toString()}`,
        { headers }
      )
      id = String(matches.data?.[0]?.news_id || '')
      if (!/^\d+$/.test(id)) {
        throw createError({ statusCode: 404, statusMessage: 'Published video was not found.' })
      }
    }

    const [newsResponse, mediaResponse] = await Promise.all([
      $fetch<{ data?: Record<string, any> }>(`${base}/api/v1/news/${encodeURIComponent(id)}`, { headers }),
      $fetch<{ data?: MediaRow[] }>(`${base}/api/v1/news/${encodeURIComponent(id)}/media`, { headers })
    ])
    const news = newsResponse.data
    if (!news || Number(news.news_type) !== 3 || ![1, 2, 3, 5, 6].includes(Number(news.news_status))) {
      throw createError({ statusCode: 404, statusMessage: 'Published video was not found.' })
    }

    const media = (mediaResponse.data || []).find((item) => Number(item.media_type) === 2 && item.video_link)
    const embedUrl = youtubeEmbedUrl(media?.video_link || news.video_link)
    if (!embedUrl) throw createError({ statusCode: 404, statusMessage: 'This video is not available to play.' })

    return {
      data: {
        id: String(news.news_id),
        title: news.news_headline || '',
        summary: news.news_details_brief || news.news_sub_headline || '',
        details: news.news_details || '',
        category: news.category_name || news.category_en_name || 'ভিডিও',
        reporter: news.reporter_names || news.news_reporter || '',
        publishedAt: news.published_at || [news.news_pub_date, news.news_pub_time].filter(Boolean).join(' '),
        image: news.cover_img_url || news.cover_img || '',
        imageCaption: news.cover_caption || news.img_caption || '',
        embedUrl
      }
    }
  } catch (error: any) {
    if (error?.statusCode) throw error
    console.error('Video detail request failed:', error?.data?.message || error?.message || error)
    throw createError({ statusCode: error?.statusCode || error?.status || 502, statusMessage: error?.data?.message || 'Could not load this video.' })
  }
})
