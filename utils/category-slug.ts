import { SECTIONS } from '~/data/sections'

export function categorySlugFromNames(names: unknown[]): string {
  const values = names.map((name) => String(name || '').trim()).filter(Boolean)
  const section = Object.entries(SECTIONS).find(([slug, config]) =>
    slug !== 'latest' && config.pattern && values.some((name) => config.pattern!.test(name))
  )
  if (section) return section[0]

  const fallback = values.find((name) => /^[a-z0-9_-]+$/i.test(name))
  return fallback?.toLowerCase() || 'news'
}
