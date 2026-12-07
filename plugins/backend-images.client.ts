export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const imageBase = String(config.public.imageBase || '').replace(/\/+$/, '')

  const applyBackendImage = (image: HTMLImageElement) => {
    const source = image.getAttribute('src') || ''
    if (!imageBase || !source.startsWith('/img/content/')) return

    const localUrl = new URL(source, window.location.origin)
    const imageUrl = new URL(`${imageBase}/image/${localUrl.pathname.replace(/^\/+/, '')}`)
    imageUrl.searchParams.set('size', '500')
    if (config.public.imageAd || localUrl.searchParams.get('ad') === '1') imageUrl.searchParams.set('ad', '1')

    const nextSource = imageUrl.toString()
    if (image.src !== nextSource) image.src = nextSource
  }

  nuxtApp.vueApp.directive('backend-image', {
    mounted: applyBackendImage,
    updated: applyBackendImage
  })
})
