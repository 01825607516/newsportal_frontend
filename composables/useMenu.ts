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

export type MenuChild = { id: string; label: string; ids: string[]; depth: number }
export type MenuItem = { slug: string; label: string; categoryId: string | null; categoryIds: string[]; children: MenuChild[] }

const labelOf = (category: Cat) => category.name || category.title || category.en_name || category.key_name || ''
const isHeaderVisible = (category: Cat) => category.header_visibility == null || Number(category.header_visibility) === 1
const collectIds = (category: Cat): string[] => [String(category.id), ...(category.children || []).flatMap(collectIds)]
const collectChildren = (category: Cat, depth = 1): MenuChild[] => (category.children || [])
  .filter(isHeaderVisible)
  .flatMap((child) => [
    { id: String(child.id), label: labelOf(child), ids: collectIds(child), depth },
    ...collectChildren(child, depth + 1)
  ])
  .filter((child) => child.label)
const slugify = (value: string) => value
  .normalize('NFKD')
  .toLocaleLowerCase()
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, '-')
  .replace(/^-|-$/g, '')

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
export function useMenu(categories: Ref<Cat[]>) {
  return computed<MenuItem[]>(() => {
    const headerCategoryLimit = 11
    const latest: MenuItem = {
      slug: 'latest', label: SECTIONS.latest.label, categoryId: null, categoryIds: [], children: []
    }
    const usedSlugs = new Set(['latest', 'video'])
    const backendItems = categories.value.filter(isHeaderVisible).map((category): MenuItem | null => {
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
        children: collectChildren(category)
      }
    }).filter((item): item is MenuItem => Boolean(item)).slice(0, headerCategoryLimit)
    const video: MenuItem = {
      slug: 'video', label: SECTIONS.video.label, categoryId: null, categoryIds: [], children: []
    }
    return [latest, ...backendItems, video]
  })
}
