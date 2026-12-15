type PageSeo = {
  title?: string | null
  description?: string | null
  keywords?: string | null
  image?: string | null
  type?: 'website' | 'article' | 'profile'
}

const text = (value?: string | null) => String(value || '').trim()

export function usePageSeo(getPageSeo: () => PageSeo = () => ({})) {
  const { settings, brandName, logoUrl } = useSiteSettings({ immediate: false })

  useHead(() => {
    const page = getPageSeo()
    const title = text(page.title) || text(settings.value.web_title) || brandName.value
    const description = text(page.description) || text(settings.value.web_description)
    const keywords = text(page.keywords) || text(settings.value.web_keyword)
    const image = safeUrl(page.image)
      || safeUrl(settings.value.default_meta_image_path_url)
      || logoUrl.value
    const meta: Array<Record<string, string>> = []

    if (description) {
      meta.push(
        { name: 'description', content: description },
        { property: 'og:description', content: description },
        { name: 'twitter:description', content: description }
      )
    }
    if (keywords) meta.push({ name: 'keywords', content: keywords })
    if (title) {
      meta.push(
        { property: 'og:title', content: title },
        { name: 'twitter:title', content: title }
      )
    }
    if (brandName.value) meta.push({ property: 'og:site_name', content: brandName.value })
    meta.push({ property: 'og:type', content: page.type || 'website' })
    if (image) {
      meta.push(
        { property: 'og:image', content: image },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: image }
      )
    }

    return {
      title: title || undefined,
      htmlAttrs: { lang: 'bn' },
      meta
    }
  })
}
