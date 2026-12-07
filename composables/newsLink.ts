// Single place that decides where a story links to. The details page only needs the id.
export const newsLink = (story?: { id?: string | number | null } | null) => {
  const id = String(story?.id ?? '').trim()
  return /^\d+$/.test(id) ? { path: '/news', query: { id } } : '/'
}
