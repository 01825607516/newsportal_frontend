import { SECTIONS } from '~/data/sections'

type Cat = { id: string | number; title?: string; name?: string; en_name?: string; key_name?: string; children?: Cat[] }

export type MenuChild = { id: string; label: string; ids: string[]; pattern?: RegExp }
export type MenuItem = { slug: string; label: string; categoryId: string | null; children: MenuChild[] }

const labelOf = (c: Cat) => c.name || c.title || c.en_name || ''
const collectIds = (c: Cat): string[] => [String(c.id), ...(c.children || []).flatMap(collectIds)]

// Header/page subcategory links come from backend category children.
// data/sections.js keeps only matching content patterns for the seeded key names.
export function useMenu(categories: Ref<Cat[]>) {
  return computed<MenuItem[]>(() => Object.entries(SECTIONS).map(([slug, section]) => {
    const { label, pattern } = section
    const fallbackSubs = ((section as { subs?: { id: string; label: string; pattern: RegExp }[] }).subs || [])
    const cat = pattern
      ? categories.value.find((c) => [c.title, c.name, c.en_name, c.key_name].some((n) => pattern.test(String(n || ''))))
      : undefined
    const backendChildren: MenuChild[] = (cat?.children || [])
      .map((child) => ({ id: String(child.id), label: labelOf(child), ids: collectIds(child) }))
      .filter((child) => child.label)
    const backendChildrenWithFilters = backendChildren.map((child) => {
      const category = cat?.children?.find((item) => String(item.id) === child.id)
      const filter = fallbackSubs.find((sub) => sub.id === category?.key_name)
      return filter ? { ...child, pattern: filter.pattern } : child
    })
    return {
      slug,
      label,
      categoryId: cat ? String(cat.id) : null,
      children: backendChildrenWithFilters
    }
  }))
}
