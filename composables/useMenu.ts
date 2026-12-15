import { SECTIONS } from '~/data/sections'

type Cat = {
  id: string | number
  title?: string
  name?: string
  en_name?: string
  key_name?: string
  header_visibility?: number | string | boolean
  children?: Cat[]
}

export type MenuChild = { id: string; slug: string; label: string; ids: string[]; depth: number }
export type MenuItem = { slug: string; label: string; categoryId: string | null; categoryIds: string[]; children: MenuChild[] }

const labelOf = (category: Cat) => category.name || category.title || category.en_name || category.key_name || ''
const isHeaderVisible = (category: Cat) => category.header_visibility == null || Number(category.header_visibility) === 1
const collectIds = (category: Cat): string[] => [String(category.id), ...(category.children || []).flatMap(collectIds)]
const slugify = (value: string) => value
  .normalize('NFKD')
  .toLocaleLowerCase()
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, '-')
  .replace(/^-|-$/g, '')
const childSlugOf = (category: Cat) => slugify(String(category.key_name || category.en_name || category.name || category.title || ''))
  || `category-${category.id}`
const collectChildren = (category: Cat, headerOnly: boolean, depth = 1): MenuChild[] => {
  const slugs = new Set<string>()
  return (category.children || [])
    .filter((child) => !headerOnly || isHeaderVisible(child))
    .flatMap((child) => {
      const baseSlug = childSlugOf(child)
      const slug = slugs.has(baseSlug) ? `${baseSlug}-${child.id}` : baseSlug
      slugs.add(slug)
      return [
        { id: String(child.id), slug, label: labelOf(child), ids: collectIds(child), depth },
        ...collectChildren(child, headerOnly, depth + 1)
      ]
    })
    .filter((child) => child.label)
}

const categorySlug = (category: Cat) => {
  const value = String(category.key_name || category.en_name || category.name || category.title || '')
  const known = Object.entries(SECTIONS).find(([slug, section]) =>
    slug !== 'latest' && slug !== 'video' && section.pattern
    && [category.title, category.name, category.en_name, category.key_name]
      .some((name) => section.pattern!.test(String(name || '')))
  )
  return known?.[0] || slugify(value) || `category-${category.id}`
}

// Parent names and hierarchy come from the backend categories API. Keep only the
// utility links (latest and video) local; their destinations are not categories.
export function useMenu(categories: Ref<Cat[]>, options: { headerOnly?: boolean } = {}) {
  const headerOnly = options.headerOnly ?? false
  return computed<MenuItem[]>(() => {
    const latest: MenuItem = {
      slug: 'latest', label: SECTIONS.latest.label, categoryId: null, categoryIds: [], children: []
    }
    const usedSlugs = new Set(['latest', 'video'])
    const categoryRows = categories.value.filter((category) => !headerOnly || isHeaderVisible(category))
    const videoCategory = categoryRows.find((category) => categorySlug(category) === 'video')
    const backendItems = categoryRows.map((category): MenuItem | null => {
      const label = labelOf(category)
      const baseSlug = categorySlug(category)
      if (!label || baseSlug === 'latest' || baseSlug === 'video') return null
      const slug = usedSlugs.has(baseSlug) ? `${baseSlug}-${category.id}` : baseSlug
      usedSlugs.add(slug)
      return {
        slug,
        label,
        categoryId: String(category.id),
        categoryIds: collectIds(category),
        children: collectChildren(category, headerOnly)
      }
    }).filter((item): item is MenuItem => Boolean(item))
    const visibleCategories = headerOnly ? backendItems.slice(0, 11) : backendItems
    const video: MenuItem = {
      slug: 'video',
      label: SECTIONS.video.label,
      categoryId: null,
      categoryIds: [],
      children: videoCategory ? collectChildren(videoCategory, headerOnly) : []
    }
    return [latest, ...visibleCategories, video]
  })
}
