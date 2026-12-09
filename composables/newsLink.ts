import { categorySlugFromNames } from '~/utils/category-slug'

// Use the category and backend slug for readable article and video URLs.
export const newsLink = (story?: {
  id?: string | number | null
  slug?: string | null
  categorySlug?: string | null
  category?: string | null
  type?: string | number | null
} | null) => {
  const id = String(story?.id ?? '').trim()
  if (!/^\d+$/.test(id)) return '/'
  const slug = String(story?.slug || id).trim()
  const inferredCategory = categorySlugFromNames([story?.category])
  const savedCategory = String(story?.categorySlug || '').trim()
  const category = Number(story?.type) === 3 && savedCategory === 'video'
    ? inferredCategory
    : savedCategory || inferredCategory
  const articlePath = `/${category || 'news'}/${encodeURIComponent(slug || id)}`
  return Number(story?.type) === 3 ? `/video${articlePath}` : articlePath
}

// Reporter page: /reporter?id=<reporterId>.
export const reporterLink = (reporter?: { id?: string | number | null } | null) => {
  const id = String(reporter?.id ?? '').trim()
  return /^\d+$/.test(id) ? { path: '/reporter', query: { id } } : '/'
}
