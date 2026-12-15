export type SiteSettings = {
  portal_name?: string | null
  portal_link?: string | null
  news_scroll_mode?: 'latest' | 'category' | string | null
  news_scroll_limit?: number | string | null
  web_title?: string | null
  web_keyword?: string | null
  web_description?: string | null
  default_meta_image_path?: string | null
  default_meta_image_path_url?: string | null
  brand_logo_url?: string | null
  brand_logo_path_url?: string | null
  brand_logo_alt?: string | null
  favicon_url?: string | null
  favicon_path_url?: string | null
  header_tagline_bn?: string | null
  header_tagline_en?: string | null
  portal_fb_link?: string | null
  portal_tw_link?: string | null
  portal_yt_link?: string | null
  portal_ig_link?: string | null
  portal_linkedin_link?: string | null
  portal_tiktok_link?: string | null
  footer_logo_path_url?: string | null
  footer_tagline_bn?: string | null
  footer_social_heading?: string | null
  footer_apps_heading?: string | null
  footer_google_play_url?: string | null
  footer_app_store_url?: string | null
  footer_sites?: Array<{ label: string; url: string }>
  footer_legal_links?: Array<{ label: string; url: string }>
  registration_no?: string | null
  editor_info_bn?: string | null
  email?: string | null
  contact?: string | null
  address?: string | null
  footer_family_url?: string | null
  footer_privacy_url?: string | null
  footer_partner_name?: string | null
  footer_partner_logo_path_url?: string | null
  footer_partner_url?: string | null
  footer_copyright_bn?: string | null
  footer_builder_name?: string | null
  footer_builder_url?: string | null
}

const CACHE_KEY = 'site-settings-cache-v1'

// Last *real* response from the backend, kept in the browser. On reload the page can
// paint real data immediately instead of an empty/mock layout, then refresh silently.
export const readCache = <T>(key: string): T | null => {
  if (!import.meta.client) return null
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}
export const writeCache = (key: string, value: unknown) => {
  if (!import.meta.client) return
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full/blocked */ }
}

// Only http(s) links are allowed (backend text is not trusted for javascript: urls).
export const safeUrl = (value?: string | null): string => {
  const raw = String(value || '').trim()
  if (!raw) return ''
  try {
    const url = new URL(raw, 'https://placeholder.invalid')
    return ['http:', 'https:'].includes(url.protocol) ? raw : ''
  } catch {
    return ''
  }
}

export function useSiteSettings(options: { immediate?: boolean } = {}) {
  const { data, pending, error, refresh } = useFetch<{ data?: SiteSettings }>('/api/site-settings', {
    key: 'site-settings',
    immediate: options.immediate ?? true,
    default: () => readCache<{ data?: SiteSettings }>(CACHE_KEY) as any
  })

  watch(data, (value) => { if (value?.data && Object.keys(value.data).length) writeCache(CACHE_KEY, value) })

  const settings = computed<SiteSettings>(() => data.value?.data || {})
  const loaded = computed(() => Boolean(data.value?.data && Object.keys(data.value.data).length))
  const brandName = computed(() => settings.value.portal_name || settings.value.web_title || '')
  const logoUrl = computed(() => safeUrl(settings.value.brand_logo_url || settings.value.brand_logo_path_url))
  const faviconUrl = computed(() => safeUrl(settings.value.favicon_url || settings.value.favicon_path_url))
  const socials = computed(() => ({
    facebook: safeUrl(settings.value.portal_fb_link),
    twitter: safeUrl(settings.value.portal_tw_link),
    youtube: safeUrl(settings.value.portal_yt_link),
    instagram: safeUrl(settings.value.portal_ig_link),
    linkedin: safeUrl(settings.value.portal_linkedin_link),
    tiktok: safeUrl(settings.value.portal_tiktok_link)
  }))

  return { settings, loaded, pending, error, refresh, brandName, logoUrl, faviconUrl, socials }
}
