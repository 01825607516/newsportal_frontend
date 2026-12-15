import { newsImageUrl } from '../utils/image-url'
import { cachedServerRequest } from '../utils/request-cache'
import { categorySlugFromNames } from '../../utils/category-slug'

type ApiRows<T> = { data?: T[] }

type NewsRow = {
  news_id: number | string
  news_headline: string
  news_slug?: string
  news_details_brief?: string
  news_sub_headline?: string
  news_reporter?: string
  reporter_names?: string
  news_status?: number | string
  cat_id?: number | string
  cat_child_1?: number | string
  cat_child_2?: number | string
  category_name?: string
  category_en_name?: string
  sub_category_name?: string
  sub_category_en_name?: string
  sub_sub_category_name?: string
  sub_sub_category_en_name?: string
  news_pub_date?: string
  news_pub_time?: string
  published_at?: string
  news_type?: number | string
  cover_img?: string
  cover_caption?: string
  img_caption?: string
  video_link?: string
  video_links?: string
}

type Category = {
  id: number | string
  parent_id?: number | string | null
  level?: number | string
  sort_order?: number | string
  header_visibility?: number | string | boolean
  title?: string
  name?: string
  en_name?: string
  key_name?: string
  keywords?: string
  description?: string
  image_path?: string
  imageUrl?: string | null
  children?: Category[]
}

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

  const query = getQuery(event)
  const requestedCategoryId = typeof query.category_id === 'string' ? query.category_id : ''
  const requestedCategoryLevel = typeof query.category_level === 'string' ? query.category_level : '1'
  const requestedPage = typeof query.page === 'string' && /^\d+$/.test(query.page) ? Math.max(1, Number(query.page)) : 1
  if ((requestedCategoryId && (!/^\d+$/.test(requestedCategoryId) || !['1', '2', '3'].includes(requestedCategoryLevel))) || requestedPage > 10000) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid category filter.' })
  }

  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' }
  const cacheKey = `${requestedCategoryId ? `news:${requestedCategoryLevel}:${requestedCategoryId}` : 'news:all'}:page:${requestedPage}`

  try {
    return await cachedServerRequest(cacheKey, 60_000, async () => {
      // The reader API returns joined news, slug, category names and cover media in one query.
      // Keep categories as a separate, longer-lived cache for the site menu.
      const [newsResult, categoryRows] = await Promise.all([
        $fetch<ApiRows<NewsRow>>(`${base}/api/v1/news`, {
          query: {
            per_page: '100',
            page: String(requestedPage),
            ...(requestedCategoryId ? { category_id: requestedCategoryId } : {})
          },
          headers,
          timeout: 5_000
        }),
        cachedServerRequest('news:categories', 300_000, async () => {
          const params = new URLSearchParams({
            per_page: '200',
            order_by: 'sort_order',
            direction: 'asc',
            fields: 'id,parent_id,level,sort_order,header_visibility,title,name,en_name,key_name,keywords,description,image_path,status',
            'filter[status]': '1'
          })
          const result = await $fetch<ApiRows<Category>>(`${base}/api/v1/tables/categories?${params}`, { headers, timeout: 3_000 })
          return result.data || []
        }).catch((error) => {
          console.warn('News category request failed:', error?.data?.message || error?.message || error)
          return []
        })
      ])

      const categoriesWithImages = categoryRows.map((category) => ({
        ...category,
        imageUrl: category.image_path
          ? newsImageUrl(category.image_path, base, 500, config.public.imageAd)
          : null,
        children: [] as Category[]
      }))
      const categoryMap = new Map(categoriesWithImages.map((category) => [String(category.id), category]))
      const categories: Category[] = []
      for (const category of categoriesWithImages) {
        const parentId = category.parent_id == null ? '' : String(category.parent_id)
        const parent = parentId ? categoryMap.get(parentId) : undefined
        if (parent) parent.children?.push(category)
        else categories.push(category)
      }

      const categoryNameById = new Map(categoriesWithImages.map((category) => [
        String(category.id), category.name || category.en_name || category.title || 'News'
      ]))

      const publicNewsStatuses = new Set([1, 2, 3, 5, 6])
      const data = (newsResult.data || [])
        .filter((row) => row.news_status == null || publicNewsStatuses.has(Number(row.news_status)))
        .map((row) => {
          const id = String(row.news_id)
          const categoryIds = [row.cat_child_2, row.cat_child_1, row.cat_id].filter(Boolean).map(String)
          const categoryNames = [
            row.sub_sub_category_name, row.sub_sub_category_en_name,
            row.sub_category_name, row.sub_category_en_name,
            row.category_name, row.category_en_name,
            ...categoryIds.map((categoryId) => categoryNameById.get(categoryId))
          ].filter(Boolean) as string[]
          const category = row.sub_sub_category_name || row.sub_category_name || row.category_name
            || categoryIds.map((categoryId) => categoryNameById.get(categoryId)).find(Boolean)
            || 'News'

          return {
            id,
            categorySlug: categorySlugFromNames(categoryNames),
            // Missing/invalid status must not promote an ordinary news item to lead status.
            newsStatus: row.news_status == null || row.news_status === '' ? 0 : Number(row.news_status),
            categoryId: String(row.cat_id ?? ''),
            categoryChild1Id: String(row.cat_child_1 ?? ''),
            categoryChild2Id: String(row.cat_child_2 ?? ''),
            title: row.news_headline,
            excerpt: row.news_details_brief || row.news_sub_headline || '',
            reporter: row.reporter_names || row.news_reporter || '',
            category,
            publishedAt: row.published_at || [row.news_pub_date, row.news_pub_time].filter(Boolean).join(' '),
            image: newsImageUrl(row.cover_img, base, 500, config.public.imageAd),
            imageCaption: row.cover_caption || row.img_caption || '',
            videoUrl: row.video_link || String(row.video_links || '').split(',')[0] || '',
            slug: row.news_slug || id,
            type: Number(row.news_type) || 1
          }
        })

      return { data, categories }
    })
  } catch (error: any) {
    console.error('News API request failed:', error?.data?.message || error?.message || error)
    throw createError({
      statusCode: error?.statusCode || error?.status || 502,
      statusMessage: error?.data?.message || 'Could not load news from the backend API.'
    })
  }
})
