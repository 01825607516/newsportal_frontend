import { newsImageUrl } from '../../utils/image-url'
import { readerApi } from '../../utils/reader-api'
import { categorySlugFromNames } from '../../../utils/category-slug'

// GET /api/saved?page=1&per_page=12  -> the logged-in reader's saved (still published) news
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const q = getQuery(event)
  const page = Math.max(1, Number.parseInt(String(q.page ?? '1'), 10) || 1)
  const perPage = Math.min(48, Math.max(1, Number.parseInt(String(q.per_page ?? '12'), 10) || 12))

  const res = await readerApi<{ data: any[]; meta: Record<string, any> }>(event, '/me/saved-news', { auth: true, query: { page, per_page: perPage } })
  return {
    data: (res.data || []).map((row) => ({
      id: String(row.news_id),
      title: row.news_headline,
      summary: row.news_details_brief || '',
      category: row.category_name || '',
      categorySlug: categorySlugFromNames(Number(row.news_type) === 3
        ? [row.sub_category_name, row.sub_category_en_name, row.sub_sub_category_name, row.sub_sub_category_en_name, row.category_name, row.category_en_name]
        : [row.category_name, row.category_en_name]),
      slug: row.news_slug || String(row.news_id),
      type: Number(row.news_type) || 1,
      timeLabel: row.published_at || [row.news_pub_date, row.news_pub_time].filter(Boolean).join(' '),
      image: newsImageUrl(row.cover_img, base, 500, config.public.imageAd),
      imageCaption: ''
    })),
    meta: { page: Number(res.meta?.page) || page, lastPage: Number(res.meta?.last_page) || 1, total: Number(res.meta?.total) || 0 }
  }
})
