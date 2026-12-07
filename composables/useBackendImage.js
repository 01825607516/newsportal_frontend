// Backend-er /image/ URL-e ?size=NNN jure dey (choto image = druto load).
// Component e use korte: const { backendImageAtSize } = useBackendImage()
export const useBackendImage = () => {
  const imageBase = String(useRuntimeConfig().public.imageBase || '').replace(/\/+$/, '')
  const backendImageAtSize = (source, size) => {
    if (!source || !imageBase) return source
    try {
      const imageUrl = new URL(source)
      const baseUrl = new URL(imageBase)
      const imagePrefix = `${baseUrl.pathname.replace(/\/+$/, '')}/image/`
      if (imageUrl.origin !== baseUrl.origin || !imageUrl.pathname.startsWith(imagePrefix)) return source
      imageUrl.searchParams.set('size', String(size))
      return imageUrl.href
    } catch {
      return source
    }
  }
  return { backendImageAtSize }
}
