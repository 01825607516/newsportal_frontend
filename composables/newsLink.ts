// Single place that decides where a story links to. The details page only needs the id.
export const newsLink = (story?: { id?: string | number | null } | null) => {
  const id = String(story?.id ?? '').trim()
  return /^\d+$/.test(id) ? { path: '/news', query: { id } } : '/'
}

// Reporter page: /reporter?id=<reporterId> (same query style as /news?id=).
export const reporterLink = (reporter?: { id?: string | number | null } | null) => {
  const id = String(reporter?.id ?? '').trim()
  return /^\d+$/.test(id) ? { path: '/reporter', query: { id } } : '/'
}
