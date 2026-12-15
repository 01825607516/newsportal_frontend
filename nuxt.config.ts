// Original template ke ekdom same rakhar jonno:
// css/js/img/fonts sob /public e ase, ar page gulo e original HTML markup-i ase.
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },
  // Private values are only available in Nuxt server routes, never in browser JS.
  runtimeConfig: {
    newsApiBase: process.env.NUXT_NEWS_API_BASE || '',
    newsApiToken: process.env.NUXT_NEWS_API_TOKEN || '',
    public: {
      imageBase: process.env.NUXT_PUBLIC_IMAGE_BASE || process.env.NUXT_NEWS_API_BASE || '',
      // Ad composition is opt-in; an individual image can also request it with ?ad=1.
      imageAd: process.env.NUXT_PUBLIC_IMAGE_AD === '1',
      adsenseClient: process.env.NUXT_PUBLIC_ADSENSE_CLIENT || '',
      adsenseRightColumnSlot: process.env.NUXT_PUBLIC_ADSENSE_RIGHT_COLUMN_SLOT || ''
    }
  },
  // layout/ ads/ news/ folder-er component gulo folder-er naam chara-i use hoy (<SiteHeader />, <AdSlot />, <NewsCardGrid />).
  // home/ folder-er gulo prefix soho (home/TopGrid.vue -> <HomeTopGrid />).
  components: [
    { path: '~/components/layout', pathPrefix: false },
    { path: '~/components/ads', pathPrefix: false },
    { path: '~/components/news', pathPrefix: false },
    { path: '~/components', pathPrefix: true }
  ],
  vite: { vue: { template: { transformAssetUrls: false } } }, // img/css gulo public/ theke direct serve hobe
  // Home page-er shared style: component-er style-er age load hoy (cascade ager moto thake)
  css: ['~/assets/css/home-shared.css', '~/assets/css/pages-shared.css'],
  ssr: false, // template-er jQuery plugin gulo browser-only, tai SPA mode
  app: {
    head: {
      htmlAttrs: { lang: 'bn' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, shrink-to-fit=no' },
        { name: 'description', content: '' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        { rel: 'stylesheet', href: '/css/bootstrap.min.css' },
        { rel: 'stylesheet', href: '/css/font-icons.css' },
        { rel: 'stylesheet', href: '/css/style.css' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@400;500;600;700&display=swap' },
        { rel: 'stylesheet', href: '/css/bangla.css' },
        { rel: 'apple-touch-icon', href: '/img/apple-touch-icon.png' },
        { rel: 'apple-touch-icon', sizes: '72x72', href: '/img/apple-touch-icon-72x72.png' },
        { rel: 'apple-touch-icon', sizes: '114x114', href: '/img/apple-touch-icon-114x114.png' }
      ],
      // lazysizes must be in <head> to work
      script: [{ src: '/js/lazysizes.min.js' }]
    }
  }
})
