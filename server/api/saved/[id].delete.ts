import { readerApi } from '../../utils/reader-api'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id || !/^\d+$/.test(id)) throw createError({ statusCode: 400, statusMessage: 'A valid news ID is required.' })
  await readerApi(event, `/me/saved-news/${id}`, { method: 'DELETE', auth: true })
  return { saved: false }
})
