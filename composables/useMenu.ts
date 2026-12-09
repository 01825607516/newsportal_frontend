import { SECTIONS } from '~/data/sections'

type Cat = {
  id: string | number
  title?: string
  name?: string
  en_name?: string
  key_name?: string
  children?: Cat[]
}

export type MenuChild = { id: string; label: string; ids: string[] }
export type MenuItem = { slug: string; label: string; categoryId: string | null; categoryIds: string[]; children: MenuChild[] }

const labelOf = (category: Cat) => category.name || category.title || category.en_name || category.key_name || ''
const collectIds = (category: Cat): string[] => [String(category.id), ...(category.children || []).flatMap(collectIds)]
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
    const latest: MenuItem = {
      slug: 'latest', label: SECTIONS.latest.label, categoryId: null, categoryIds: [], children: []
    }
    const usedSlugs = new Set(['latest', 'video'])
    const backendItems = categories.value.map((category): MenuItem | null => {
      const label = labelOf(category)
      if (!label) return null
      const baseSlug = categorySlug(category)
      const slug = usedSlugs.has(baseSlug) ? `${baseSlug}-${category.id}` : baseSlug
      usedSlugs.add(slug)
      return {
        slug,
        label,
        categoryId: String(category.id),
        categoryIds: collectIds(category),
        children: (category.children || []).map((child) => ({
          id: String(child.id),
          label: labelOf(child),
          ids: collectIds(child)
        })).filter((child) => child.label)
      }
    }).filter((item): item is MenuItem => Boolean(item))
    const video: MenuItem = {
      slug: 'video', label: SECTIONS.video.label, categoryId: null, categoryIds: [], children: []
    }
    return [latest, ...backendItems, video]
  })
}
