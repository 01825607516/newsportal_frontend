<template>
  <main class="menu-directory">
    <div class="menu-directory__topbar">
      <SiteBrand />
      <button class="menu-directory__close" type="button" aria-label="মেনু বন্ধ করুন" title="মেনু বন্ধ করুন" @click="goBack">
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m7 7 18 18M25 7 7 25" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg>
      </button>
    </div>
    <div class="menu-directory__inner">
      <section class="menu-directory__sections" aria-label="বিভাগসমূহ">
        <NuxtLink class="menu-directory__home" to="/">প্রথম পাতা</NuxtLink>
        <nav class="menu-directory__top" aria-label="প্রধান বিভাগসমূহ">
          <NuxtLink v-for="item in menuTopItems" :key="item.slug" class="menu-directory__top-link" :to="sectionPath(item.slug)">{{ item.label }}</NuxtLink>
        </nav>
        <article v-for="item in menuPageItems" :key="item.slug" class="menu-directory__row">
          <NuxtLink class="menu-directory__category" :to="sectionPath(item.slug)">{{ item.label }}</NuxtLink>
          <span class="menu-directory__arrow" aria-hidden="true">›</span>
          <nav v-if="item.children.length" class="menu-directory__children" :aria-label="`${item.label} বিভাগ`">
            <NuxtLink
              v-for="child in item.children"
              :key="child.id"
              :to="{ path: sectionPath(item.slug), query: { sub: child.id } }"
              :style="{ marginInlineStart: `${(child.depth - 1) * 14}px` }"
            >{{ child.label }}</NuxtLink>
          </nav>
        </article>
      </section>

      <aside class="menu-directory__aside">
        <div class="menu-directory__quick-links">
          <NuxtLink v-if="readerReady && !reader" :to="loginTo" aria-label="লগইন" title="লগইন">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
          </NuxtLink>
          <NuxtLink v-else-if="readerReady" to="/saved" aria-label="সংরক্ষিত খবর" title="সংরক্ষিত খবর">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>
          </NuxtLink>
          <NuxtLink to="/search" aria-label="খুঁজুন" title="খুঁজুন">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16 16 5 5"/></svg>
          </NuxtLink>
        </div>

        <section v-if="hasSocials" class="menu-directory__aside-section">
          <h2>{{ site.footer_social_heading || 'অনুসরণ করুন' }}</h2>
          <div class="menu-directory__socials">
            <a v-if="socials.facebook" :href="socials.facebook" aria-label="Facebook" target="_blank" rel="noopener noreferrer"><SocialIcon platform="facebook" /></a>
            <a v-if="socials.twitter" :href="socials.twitter" aria-label="X" target="_blank" rel="noopener noreferrer"><SocialIcon platform="twitter" /></a>
            <a v-if="socials.instagram" :href="socials.instagram" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><SocialIcon platform="instagram" /></a>
            <a v-if="socials.youtube" :href="socials.youtube" aria-label="YouTube" target="_blank" rel="noopener noreferrer"><SocialIcon platform="youtube" /></a>
            <a v-if="socials.linkedin" :href="socials.linkedin" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer"><SocialIcon platform="linkedin" /></a>
            <a v-if="socials.tiktok" :href="socials.tiktok" aria-label="TikTok" target="_blank" rel="noopener noreferrer"><SocialIcon platform="tiktok" /></a>
          </div>
        </section>

        <section v-if="appLinks.length" class="menu-directory__aside-section">
          <h2>{{ site.footer_apps_heading || 'মোবাইল অ্যাপ ডাউনলোড করুন' }}</h2>
          <div class="menu-directory__apps">
            <a v-for="app in appLinks" :key="app.label" :href="app.url" target="_blank" rel="noopener noreferrer">{{ app.label }}</a>
          </div>
        </section>

      </aside>
    </div>
  </main>
</template>

<script setup>
const router = useRouter()
const { categories } = useNewsFeed()
const menuItems = useMenu(categories)
const menuTopItems = computed(() => menuItems.value.filter((item) => !item.children.length))
const menuPageItems = computed(() => menuItems.value.filter((item) => item.children.length > 0))
const sectionPath = (slug) => slug === 'latest' ? '/collection/latest' : `/${slug}`
const { settings: site, socials } = useSiteSettings()
function goBack() {
  const previousRoute = router.options.history.state.back
  if (typeof previousRoute === 'string' && previousRoute.startsWith('/')) router.back()
  else navigateTo('/')
}
const { user: reader, ready: readerReady, init: initReader } = useReader()
onMounted(() => { void initReader() })
const hasSocials = computed(() => Object.values(socials.value).some(Boolean))
const loginTo = computed(() => ({ path: '/login', query: { redirect: '/menu' } }))
const appLinks = computed(() => [
  { label: 'Google Play', url: safeUrl(site.value.footer_google_play_url) },
  { label: 'App Store', url: safeUrl(site.value.footer_app_store_url) }
].filter((link) => link.url))
useHead({ title: 'মেনু | আমার নিউজ', htmlAttrs: { lang: 'bn' }, bodyAttrs: { class: 'page-sticky' } })
</script>

<style scoped>
.menu-directory { --menu-width: min(1240px, calc(100% - 48px)); font-family: 'Noto Serif Bengali', sans-serif; }
.menu-directory__topbar { position: sticky; top: 0; z-index: 1000; display: flex; width: 100%; min-height: 92px; align-items: center; justify-content: space-between; gap: 20px; margin: 0 auto; padding-inline: max(24px, calc((100% - 1240px) / 2)); border-bottom: 1px solid #eee; background: #fff; }
.menu-directory__close { display: grid; width: 48px; height: 48px; flex: 0 0 48px; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: #171717; cursor: pointer; transition: background .15s ease, color .15s ease; }
.menu-directory__close:hover { background: #f1f1f1; color: #bd3131; }
.menu-directory__close:focus-visible { outline: 3px solid rgb(189 49 49 / 30%); outline-offset: 2px; }
.menu-directory__close svg { display: block; width: 32px; height: 32px; }
.menu-directory__inner { display: grid; grid-template-columns: minmax(0, 3fr) minmax(250px, 1fr); width: var(--menu-width); margin: 32px auto 0; }
.menu-directory__sections { min-width: 0; padding-right: 34px; }
.menu-directory__top { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; padding: 14px 0; border-bottom: 1px solid #ddd; }
.menu-directory__top-link { color: #111; font-size: 15px; font-weight: 700; text-decoration: none; white-space: nowrap; }
.menu-directory__top-link:hover { color: #c83232; }
.menu-directory__home, .menu-directory__row { display: grid; grid-template-columns: 76px 18px minmax(0, 1fr); align-items: start; gap: 10px; padding: 14px 0; border-bottom: 1px solid #ddd; color: #111; text-decoration: none; }
.menu-directory__home { display: block; font-size: 17px; font-weight: 700; }
.menu-directory__category { color: #111; font-size: 17px; font-weight: 700; text-decoration: none; }
.menu-directory__category:hover, .menu-directory__children a:hover, .menu-directory__home:hover { color: #c83232; }
.menu-directory__arrow { color: #d71920; font: 24px/1 Arial, sans-serif; text-align: center; }
.menu-directory__children { display: flex; flex-wrap: wrap; gap: 8px 18px; padding-top: 2px; }
.menu-directory__children a { color: #333; font-size: 14px; text-decoration: none; }
.menu-directory__aside { min-width: 0; padding-left: 28px; border-left: 1px solid #bbb; }
.menu-directory__quick-links { display: flex; gap: 10px; padding: 0 0 18px; border-bottom: 1px solid #bbb; }
.menu-directory__quick-links a, .menu-directory__apps a { flex: 1; padding: 8px 10px; border: 1px solid #ddd; border-radius: 3px; color: #333; text-align: center; text-decoration: none; }
.menu-directory__quick-links a { display: grid; width: 42px; height: 42px; flex: 0 0 42px; place-items: center; padding: 0; }
.menu-directory__quick-links a:hover { border-color: #c83232; color: #c83232; }
.menu-directory__quick-links svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.8; }
.menu-directory__aside-section { padding: 18px 0; border-bottom: 1px solid #bbb; }
.menu-directory__aside-section h2 { margin: 0 0 14px; color: #333; font-size: 14px; font-weight: 500; }
.menu-directory__socials, .menu-directory__apps, .menu-directory__other-sites { display: flex; flex-wrap: wrap; gap: 10px; }
.menu-directory__socials a { display: grid; width: 34px; height: 34px; place-items: center; border: 1px solid #ddd; border-radius: 50%; color: #444; }
.menu-directory__socials svg { width: 18px; height: 18px; }
.menu-directory__apps a { flex: 0 1 calc(50% - 5px); font-size: 12px; }
@media (max-width: 820px) {
  .menu-directory__inner { grid-template-columns: 1fr; }
  .menu-directory__sections { padding-right: 0; }
  .menu-directory__aside { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 20px; margin-top: 28px; padding: 0; border-left: 0; border-top: 1px solid #bbb; }
  .menu-directory__quick-links { grid-column: 1 / -1; padding-top: 18px; }
}
@media (max-width: 520px) {
  .menu-directory { --menu-width: calc(100% - 32px); }
  .menu-directory__topbar { min-height: 76px; gap: 8px; padding-inline: 16px; }
  .menu-directory__topbar :deep(.news-masthead__logo) { min-height: 64px; flex: 0 1 200px; justify-content: flex-start; font-size: 32px; }
  .menu-directory__topbar :deep(.news-masthead__logo-img) { max-width: 170px; max-height: 56px; }
  .menu-directory__topbar :deep(.news-masthead__sun) { top: 8px; transform: translateX(-50%) scale(.72); }
  .menu-directory__topbar :deep(.news-masthead__brand-name) { margin-top: 18px; }
  .menu-directory__close { width: 44px; height: 44px; flex-basis: 44px; }
  .menu-directory__close svg { width: 28px; height: 28px; }
  .menu-directory__row { grid-template-columns: 70px 12px minmax(0, 1fr); gap: 8px; }
  .menu-directory__category { font-size: 15px; }
  .menu-directory__children { gap: 8px 12px; }
  .menu-directory__aside { grid-template-columns: 1fr; }
}
</style>
