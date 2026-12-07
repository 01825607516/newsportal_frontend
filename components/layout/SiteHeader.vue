<template>
  <div class="site-header">
    <div class="news-masthead">
      <div class="news-masthead__inner">
        <a href="/" class="news-masthead__logo" :aria-label="visibleBrandName || 'Home'">
          <img v-if="logoUrl" :src="logoUrl" :alt="site.brand_logo_alt || brandName" class="news-masthead__logo-img">
          <template v-else>
            <span class="news-masthead__sun" aria-hidden="true"></span>
            <span>{{ visibleBrandName }}</span>
          </template>
        </a>
        <div class="news-masthead__trending">
          <NuxtLink v-for="story in trendingStories" :key="story.id" class="news-masthead__trend" :to="newsLink(story)">
            <img v-if="story.image" v-backend-image :src="tickerImage(story.image)" :alt="story.imageCaption">
            <span>{{ story.title }}</span>
          </NuxtLink>
        </div>
      </div>
    </div>
    <header class="news-header">
      <nav class="news-header__bar" aria-label="প্রধান নেভিগেশন">
        <ul class="news-header__links">
          <li v-for="item in menuItems" :key="item.slug" :class="{ 'has-sub': item.children.length }">
            <NuxtLink :to="`/section/${item.slug}`">{{ item.label }}</NuxtLink>
            <ul v-if="item.children.length" class="news-header__dropdown">
              <li v-for="child in item.children" :key="child.id">
                <NuxtLink :to="{ path: `/section/${item.slug}`, query: { sub: child.id } }">{{ child.label }}</NuxtLink>
              </li>
            </ul>
          </li>
        </ul>
        <div class="news-header__actions">
          <a class="news-header__action news-header__search" href="#" aria-label="খুঁজুন" aria-disabled="true" @click.prevent>
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13.5" cy="13.5" r="9.5"/><path d="m21 21 7 7"/></svg>
            <span>খুঁজুন</span>
          </a>
          <button class="news-header__action news-header__language" type="button">
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M3 16h26M16 3c4 4 6 8 6 13s-2 9-6 13c-4-4-6-8-6-13s2-9 6-13Z"/></svg>
            <span>Eng</span>
          </button>
        </div>
      </nav>
    </header>
  </div>
</template>

<script setup>
// Shared site header: logo, trending stories and main menu.
const route = useRoute()
const isArticlePage = computed(() => route.path === '/news')
const { brandName, logoUrl, settings: site, refresh: refreshSettings } = useSiteSettings({ immediate: !isArticlePage.value })
const visibleBrandName = computed(() => brandName.value || 'Amar News')
const { stories, categories, refresh: refreshStories } = useNewsFeed({ immediate: !isArticlePage.value })
const menuItems = useMenu(categories) // data/sections.js + backend sub-category (dropdown)

// backend news_status: 3 = breaking. Fall back to the newest stories.
const trendingStories = computed(() => {
  const breaking = stories.value.filter((story) => Number(story.newsStatus) === 3)
  return (breaking.length ? breaking : stories.value).slice(0, 3)
})
const tickerImage = (source) => {
  try {
    const image = new URL(source)
    if (image.pathname.includes('/image/')) image.searchParams.set('size', '100')
    return image.href
  } catch {
    return source
  }
}

// The homepage feed makes several large backend requests. On an article page,
// let the article and its cover image load first, then refresh the shared ticker.
if (import.meta.client) {
  onMounted(() => {
    if (isArticlePage.value) {
      window.setTimeout(() => {
        void refreshSettings()
        void refreshStories()
      }, 3000)
    }
  })
}

</script>

<style scoped>
.news-header {
  position: relative; z-index: 20; width: 100%; margin-top: 0;
  border-top: 1px solid #eee; border-bottom: 2px solid #c83232; background: #fff;
}
.news-masthead { width: 100%; border-bottom: 1px solid #eee; background: #fff; }
.news-masthead__inner { display: grid; width: var(--pa-w); min-height: 92px; grid-template-columns: 250px minmax(0, 1fr); align-items: center; column-gap: 56px; margin: 0 auto; }
.news-masthead__logo { position: relative; display: flex; min-height: 78px; align-items: center; justify-content: flex-start; color: #171717; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; font-size: 46px; font-weight: 900; letter-spacing: -2px; line-height: 1; text-decoration: none; white-space: nowrap; }
.news-masthead__sun { position: absolute; top: 2px; left: 51%; width: 56px; height: 56px; transform: translateX(-50%); background: repeating-conic-gradient(#f13a2c 0deg 5deg, transparent 5deg 24deg); -webkit-mask: radial-gradient(circle, transparent 0 14px, #000 15px); mask: radial-gradient(circle, transparent 0 14px, #000 15px); }
.news-masthead__sun::after { position: absolute; top: 16px; left: 16px; width: 24px; height: 24px; border-radius: 50%; background: #f13a2c; content: ''; }
.news-masthead__logo > span:last-child { position: relative; z-index: 1; margin-top: 24px; }
.news-masthead__trending { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; min-width: 0; }
.news-masthead__trend { display: grid; grid-template-columns: 58px minmax(0, 1fr); gap: 8px; align-items: start; padding: 0; border: 0; background: transparent; color: #222; font: 12px/1.45 Shurjo, 'Noto Sans Bengali', sans-serif; text-align: left; cursor: pointer; }
.news-masthead__trend img { width: 58px; height: 58px; object-fit: cover; }
.news-masthead__trend span { display: -webkit-box; overflow: hidden; -webkit-line-clamp: 3; -webkit-box-orient: vertical; }
.news-masthead__trend span::before { color: #d71920; content: '● '; font-size: 8px; }
.news-header__bar, .news-header__links, .news-header__actions { display: flex; align-items: stretch; }
.news-header__bar { width: var(--pa-w); min-height: 58px; justify-content: space-between; margin: 0 auto; padding: 0; }
.news-header__links { flex: 1 1 auto; min-width: 0; justify-content: flex-start; gap: 22px; margin: 0; padding: 0 14px 0 0; list-style: none; }
.news-header__links a, .news-header__action { color: #111; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.news-header__links a, .news-header__action { font-size: 14px; font-weight: 500; line-height: 1.3; text-decoration: none; white-space: nowrap; }
.news-header__links a { display: flex; height: 100%; align-items: center; }
.news-header__links a:hover, .news-header__action:hover { color: #bd3131; }
.news-header__actions { flex: 0 0 auto; }
.news-header__action { display: flex; min-width: 60px; align-items: center; justify-content: center; gap: 6px; padding: 0 9px; border: 0; border-left: 1px solid #dedede; background: #fff; cursor: pointer; }
.news-header__action svg { width: 20px; height: 20px; flex: 0 0 auto; fill: none; stroke: #555; stroke-linecap: round; stroke-linejoin: round; stroke-width: 2.5; }
.news-header__language { min-width: 52px; background: #fbe8e8; }
.news-masthead__logo-img { display: block; width: auto; max-width: 100%; max-height: 48px; object-fit: contain; }
@media (max-width: 1050px) {
  .news-header { margin-top: 0; }
  .news-header__bar { padding: 0 10px; overflow-x: auto; }
  .news-header__links { justify-content: flex-start; gap: 18px; overflow-x: auto; }
  .news-header__dropdown { display: none; }
  .news-masthead__inner { grid-template-columns: 230px minmax(0, 1fr); gap: 24px; }
  .news-masthead__trending { display: none; }
}
@media (max-width: 680px) {
  .news-masthead__inner { width: calc(100% - 20px); grid-template-columns: 1fr; gap: 4px; padding-bottom: 10px; }
  .news-masthead__logo { min-height: 66px; justify-content: center; font-size: 38px; }
  .news-masthead__sun { top: -2px; transform: translateX(-50%) scale(.75); }
  .news-header__bar { min-height: 52px; }
  .news-header__links { gap: 16px; }
  .news-header__links a, .news-header__action { font-size: 13px; }
  .news-header__action { min-width: 40px; padding: 0 7px; }
  .news-header__action span { display: none; }
  .news-header__language span { display: inline; }
  .news-header__action svg { width: 17px; height: 17px; }
  .news-header__language { min-width: 46px; }
}

.news-header__links > li { position: relative; display: flex; }
.has-sub > a::after { margin-left: 4px; color: #999; content: '▾'; font-size: 10px; }
.news-header__dropdown { position: absolute; top: 100%; left: 0; z-index: 30; min-width: 170px; margin: 0; padding: 6px 0; list-style: none; border: 1px solid #dedede; border-top: 2px solid #bd3131; background: #fff; box-shadow: 0 6px 16px rgba(0, 0, 0, .12); opacity: 0; visibility: hidden; transform: translateY(4px); transition: opacity .15s, transform .15s, visibility .15s; }
.has-sub:hover > .news-header__dropdown { opacity: 1; visibility: visible; transform: none; }
.news-header__dropdown a { display: block !important; height: auto !important; padding: 9px 18px; font-size: 14px; }
.news-header__dropdown a:hover { background: #f6f6f6; }
.site-header { --pa-w: min(1370px, calc(100% - 48px)); }
.news-masthead__trend { text-decoration: none; }
.news-masthead__trend:hover span { color: #bd3131; }
.news-header__links > li > a { position: relative; padding: 0 2px; transition: color .15s ease; }
.news-header__links > li > a::before { position: absolute; right: 0; bottom: 0; left: 0; height: 2px; background: #c83232; content: ''; transform: scaleX(0); transform-origin: left; transition: transform .15s ease; }
.news-header__links > li > a:hover::before, .news-header__links > li > a:focus-visible::before { transform: scaleX(1); }
</style>
