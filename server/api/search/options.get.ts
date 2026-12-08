import { cachedServerRequest } from '../../utils/request-cache'

type ApiRows<T> = { data?: T[] }
type CategoryRow = {
  id: string | number
  parent_id?: string | number | null
  level?: number | string
  name?: string
  title?: string
  en_name?: string
  key_name?: string
  status?: number | string
  children?: CategoryRow[]
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const base = String(config.newsApiBase || '').replace(/\/+$/, '')
  const token = String(config.newsApiToken || '')

  if (!base || !token) {
    throw createError({ statusCode: 503, statusMessage: 'News API is not configured.' })
  }

  return cachedServerRequest('search-options', 300_000, async () => {
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' }
    const tableUrl = (table: string, fields: string, extra = '') =>
      `${base}/api/v1/tables/${table}?per_page=200&fields=${encodeURIComponent(fields)}${extra}`

    try {
      const [categoryResult, reporterResult, typeResult] = await Promise.all([
        $fetch<ApiRows<CategoryRow>>(tableUrl('categories', 'id,parent_id,level,name,title,en_name,key_name,status', '&filter[status]=1'), { headers }),
        $fetch<ApiRows<{ id: string | number; name?: string }>>(tableUrl('reporters', 'id,name'), { headers }),
        $fetch<ApiRows<{ news_type_id: string | number; type_name?: string; slug_name?: string; type_status?: number | string }>>(
          tableUrl('news_type_info', 'news_type_id,type_name,slug_name,type_status', '&filter[type_status]=1'), { headers }
        )
      ])

      const rows = (categoryResult.data || []).map((category) => ({ ...category, children: [] as CategoryRow[] }))
      const byId = new Map(rows.map((category) => [String(category.id), category]))
      const categories: CategoryRow[] = []
      for (const category of rows) {
        const parent = category.parent_id == null ? undefined : byId.get(String(category.parent_id))
        if (parent) parent.children?.push(category)
        else categories.push(category)
      }

      return {
        categories,
        reporters: (reporterResult.data || [])
          .filter((reporter) => reporter.name)
          .map((reporter) => ({ id: String(reporter.id), name: String(reporter.name) }))
          .sort((a, b) => a.name.localeCompare(b.name, 'bn')),
        types: (typeResult.data || [])
          .filter((type) => type.type_status == null || Number(type.type_status) === 1)
          .map((type) => ({ id: String(type.news_type_id), name: String(type.type_name || type.slug_name || 'ধরন') }))
      }
    } catch (error: any) {
      console.error('Search filter options request failed:', error?.data?.message || error?.message || error)
      throw createError({
        statusCode: error?.statusCode || error?.status || 502,
        statusMessage: error?.data?.message || 'Could not load search filters.'
      })
    }
  })
})
