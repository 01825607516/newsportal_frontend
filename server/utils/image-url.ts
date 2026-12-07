/** Keep the backend image path intact and add its on-demand transform options. */
export function withImageOptions(imageUrl: string, size = 500, includeAd = false): string {
  const hashIndex = imageUrl.indexOf('#')
  const imagePath = hashIndex === -1 ? imageUrl : imageUrl.slice(0, hashIndex)
  const hash = hashIndex === -1 ? '' : imageUrl.slice(hashIndex)
  const queryIndex = imagePath.indexOf('?')
  const path = queryIndex === -1 ? imagePath : imagePath.slice(0, queryIndex)
  const query = new URLSearchParams(queryIndex === -1 ? '' : imagePath.slice(queryIndex + 1))

  query.set('size', String(size))
  if (includeAd) query.set('ad', '1')
  else query.delete('ad')

  return `${path}?${query.toString()}${hash}`
}

/** Keep absolute uploaded image URLs intact; route relative paths through Laravel's image endpoint. */
export function newsImageUrl(imagePath: string | null | undefined, backendBase: string, size = 500, includeAd = false): string {
  const path = String(imagePath || '').trim()
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path

  const queryString = path.split('#', 1)[0].split('?').slice(1).join('?')
  const pathRequestsAd = new URLSearchParams(queryString).get('ad') === '1'
  return withImageOptions(
    `${backendBase.replace(/\/+$/, '')}/image/${path.replace(/^[/\\]+/, '')}`,
    size,
    includeAd || pathRequestsAd
  )
}
