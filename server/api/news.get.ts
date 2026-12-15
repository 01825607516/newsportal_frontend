import { newsImageUrl } from '../utils/image-url'
import { cachedServerRequest } from '../utils/request-cache'
import { categorySlugFromNames } from '../../utils/category-slug'

type ApiRows<T> = { data?: T[] }

type NewsRow = {
  news_id: number | string
  news_headline: string
  news_details_brief?: string
  news_reporter?: string
  news_status?: number | string
  cat_id?: number | string
  cat_child_1?: number | string
  cat_child_2?: number | string
  news_pub_date?: string
  news_pub_time?: string
  news_type?: number | string
}

type NewsInfo = {
  news_id: number | string
  news_slug?: string
  news_sub_headline?: string
  news_details?: string
  img_caption?: string
}

type NewsImage = {
  news_id: number | string
  media_type?: number | string
  img_path?: string
  caption?: string
  is_cover?: number | string | boolean
  section_no?: number | string
  video_link?: string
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
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
  meta_image_path?: string
  metaImageUrl?: string | null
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

  const headers = { Authorization: `Bearer ${token}` }
  const query = getQuery(event)
  const requestedCategoryId = typeof query.category_id === 'string' ? query.category_id : ''
  const requestedCategoryLevel = typeof query.category_level === 'string' ? query.category_level : '1'
  const requestedPage = typeof query.page === 'string' && /^\d+$/.test(query.page) ? Math.max(1, Number(query.page)) : 1
  if ((requestedCategoryId && (!/^\d+$/.test(requestedCategoryId) || !['1', '2', '3'].includes(requestedCategoryLevel))) || requestedPage > 10000) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid category filter.' })
  }

  const tableUrl = (table: string, query: Record<string, string>) => {
    const params = new URLSearchParams(query)
    return `${base}/api/v1/tables/${table}?${params.toString()}`
  }

  const cacheKey = `${requestedCategoryId ? `news:${requestedCategoryLevel}:${requestedCategoryId}` : 'news:all'}:page:${requestedPage}`

  try {
    return await cachedServerRequest(cacheKey, 60_000, async () => {
    const [newsResult, infoResult, imageResult, categoryResult] = await Promise.all([
      $fetch<ApiRows<NewsRow>>(tableUrl('news_common_info', {
        per_page: '100', page: String(requestedPage), order_by: 'news_pub_date', direction: 'desc',
        fields: 'news_id,news_headline,news_details_brief,news_reporter,news_status,cat_id,cat_child_1,cat_child_2,news_pub_date,news_pub_time,news_type',
        ...(requestedCategoryId ? {
          [`filter[${requestedCategoryLevel === '1' ? 'cat_id' : requestedCategoryLevel === '2' ? 'cat_child_1' : 'cat_child_2'}]`]: requestedCategoryId
        } : {})
      }), { headers }),
      $fetch<ApiRows<NewsInfo>>(tableUrl('news_info', {
        per_page: '200', fields: 'news_id,news_slug,news_sub_headline,img_caption'
      }), { headers }),
      $fetch<ApiRows<NewsImage>>(tableUrl('news_image_info', {
        per_page: '200', fields: 'news_id,media_type,img_path,caption,is_cover,video_link'
      }), { headers }),
      $fetch<ApiRows<Category>>(tableUrl('categories', {
        per_page: '200',
        order_by: 'sort_order', direction: 'asc',
        fields: 'id,parent_id,level,sort_order,header_visibility,title,name,en_name,key_name,keywords,description,image_path,meta_title,meta_description,meta_keywords,meta_image_path,status',
        'filter[status]': '1'
      }), { headers })
    ])

    const infoById = new Map((infoResult.data || []).map((row) => [String(row.news_id), row]))
    const imagesById = new Map<string, NewsImage[]>()
    for (const image of imageResult.data || []) {
      const key = String(image.news_id)
      imagesById.set(key, [...(imagesById.get(key) || []), image])
    }

    const categoryRows = (categoryResult.data || []).map((category) => ({
      ...category,
      imageUrl: category.image_path
        ? newsImageUrl(category.image_path, base, 500, config.public.imageAd)
        : null,
      metaImageUrl: category.meta_image_path
        ? newsImageUrl(category.meta_image_path, base, 1200)
        : null,
      children: [] as Category[]
    }))
    const categoryMap = new Map(categoryRows.map((category) => [String(category.id), category]))
    const categories: Category[] = []
    for (const category of categoryRows) {
      const parentId = category.parent_id == null ? '' : String(category.parent_id)
      const parent = parentId ? categoryMap.get(parentId) : undefined
      if (parent) parent.children?.push(category)
      else categories.push(category)
    }

    const categoryById = new Map(categoryRows.map((category) => [
      String(category.id), category.name || category.en_name || category.title || 'News'
    ]))

    const publicNewsStatuses = new Set([1, 2, 3, 5, 6])
    const data = (newsResult.data || [])
      .filter((row) => publicNewsStatuses.has(Number(row.news_status)))
      .map((row) => {
        const id = String(row.news_id)
        const images = imagesById.get(id) || []
        const cover = images.find((image) => Boolean(Number(image.is_cover))) || images[0]
        const video = images.find((image) => Number(image.media_type) === 2 && image.video_link)
        const slug = infoById.get(id)?.news_slug
        const categoryIds = Number(row.news_type) === 3
          ? [row.cat_child_1, row.cat_child_2, row.cat_id]
          : [row.cat_id]
        const categoryNames = categoryIds
          .map((categoryId) => categoryMap.get(String(categoryId)))
          .filter(Boolean)
          .flatMap((category) => [category?.key_name, category?.en_name, category?.name, category?.title])

        return {
          id,
          categorySlug: categorySlugFromNames(categoryNames),
          newsStatus: Number(row.news_status),
          categoryId: String(row.cat_id ?? ''),
          categoryChild1Id: String(row.cat_child_1 ?? ''),
          categoryChild2Id: String(row.cat_child_2 ?? ''),
          title: row.news_headline,
          excerpt: row.news_details_brief || infoById.get(id)?.news_sub_headline || '',
          reporter: row.news_reporter || '',
          category: categoryById.get(String(row.cat_child_2 || row.cat_child_1 || row.cat_id))
            || categoryById.get(String(row.cat_id))
            || 'News',
          publishedAt: [row.news_pub_date, row.news_pub_time].filter(Boolean).join(' '),
          image: newsImageUrl(cover?.img_path, base, 500, config.public.imageAd),
          imageCaption: cover?.caption || infoById.get(id)?.img_caption || '',
          videoUrl: video?.video_link || '',
          slug: slug || id,
          type: Number(row.news_type) || 1
        }
      })

    // The API query sorts by publish date only; include publish time so today's
    // latest stories appear first as well.
    data.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || Number(b.id) - Number(a.id))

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
