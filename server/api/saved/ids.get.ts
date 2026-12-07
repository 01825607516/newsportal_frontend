import { readerApi } from '../../utils/reader-api'

// GET /api/saved/ids -> ids of saved news, used to fill the bookmark icons on cards.
// The backend only has a paginated list, so read up to 5 x 100 (a reader with more still works, icons for older ones stay empty).
export default defineEventHandler(async (event) => {
  const ids: string[] = []
  let truncated = false
  for (let page = 1; page <= 5; page++) {
    const res = await readerApi<{ data: any[]; meta: Record<string, any> }>(event, '/me/saved-news', { auth: true, query: { page, per_page: 100 } })
    for (const row of res.data || []) ids.push(String(row.news_id))
    const last = Number(res.meta?.last_page) || 1
    if (page >= last) break
    if (page === 5) truncated = true
  }
  return { ids, truncated }
})
