import { newsImageUrl } from '../../utils/image-url'
import { cachedServerRequest } from '../../utils/request-cache'
import { categorySlugFromNames } from '../../../utils/category-slug'

type ReporterNewsRow = Record<string, any>

// GET /api/reporters/:id?page=1&per_page=12
// Proxies the Laravel portal API so the portal token never reaches the browser.
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const token = String(config.newsApiToken || '')
  const id = getRouterParam(event, 'id')
  const query = getQuery(event)

  if (!base || !token) {
    throw createError({ statusCode: 503, statusMessage: 'News API is not configured.' })
  }
  if (!id || !/^\d+$/.test(id)) {
    throw createError({ statusCode: 400, statusMessage: 'A valid reporter ID is required.' })
  }

  const page = Math.max(1, Number.parseInt(String(query.page ?? '1'), 10) || 1)
  const perPage = Math.min(48, Math.max(1, Number.parseInt(String(query.per_page ?? '12'), 10) || 12))

  try {
    return await cachedServerRequest(`reporter:${id}:${page}:${perPage}`, 60_000, async () => {
      const response = await $fetch<{ data?: ReporterNewsRow[]; meta?: Record<string, any> }>(
        `${base}/api/v1/reporters/${encodeURIComponent(id)}/news`,
        { headers: { 'X-API-Token': token }, query: { page, per_page: perPage } }
      )

      const data = (response.data || []).map((row) => ({
        id: String(row.news_id),
        title: row.news_headline,
        summary: row.news_details_brief || '',
        category: row.sub_sub_category_name || row.sub_category_name || row.category_name || '',
        categorySlug: categorySlugFromNames(Number(row.news_type) === 3
          ? [row.sub_category_name, row.sub_category_en_name, row.sub_sub_category_name, row.sub_sub_category_en_name, row.category_name, row.category_en_name]
          : [row.category_name, row.category_en_name]),
        slug: row.news_slug || String(row.news_id),
        type: Number(row.news_type) || 1,
        timeLabel: row.published_at || [row.news_pub_date, row.news_pub_time].filter(Boolean).join(' '),
        image: newsImageUrl(row.cover_img, base, 500, config.public.imageAd),
        imageCaption: row.cover_caption || row.img_caption || ''
      }))

      return {
        data,
        reporter: response.meta?.reporter ? {
          id: String(response.meta.reporter.id),
          name: response.meta.reporter.name,
          meta_title: response.meta.reporter.meta_title || '',
          meta_description: response.meta.reporter.meta_description || '',
          meta_keywords: response.meta.reporter.meta_keywords || '',
          meta_image_url: response.meta.reporter.meta_image_url || ''
        } : null,
        meta: {
          page: Number(response.meta?.page) || page,
          lastPage: Number(response.meta?.last_page) || 1,
          total: Number(response.meta?.total) || data.length
        }
      }
    })
  } catch (error: any) {
    if (error?.statusCode === 404 || error?.status === 404) {
      throw createError({ statusCode: 404, statusMessage: 'Reporter was not found.' })
    }
    console.error('Reporter news request failed:', error?.data?.message || error?.message || error)
    throw createError({
      statusCode: error?.statusCode || error?.status || 502,
      statusMessage: error?.data?.message || 'Could not load this reporter\'s news.'
    })
  }
})
