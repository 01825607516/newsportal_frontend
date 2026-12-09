<template>
  <div class="site-header">
    <div class="news-masthead">
      <div class="news-masthead__inner">
        <a href="/" class="news-masthead__logo" :class="{ 'news-masthead__logo--image': logoUrl }" :aria-label="visibleBrandName || 'Home'">
          <img v-if="logoUrl" :src="logoUrl" :alt="site.brand_logo_alt || ''" class="news-masthead__logo-img">
          <span v-else class="news-masthead__sun" aria-hidden="true"></span>
          <span v-if="!logoUrl" class="news-masthead__brand-name">{{ visibleBrandName }}</span>
        </a>
        <div class="news-masthead__details">
          <div class="news-masthead__date">
            <time :datetime="gregorianIso">
              <span>আজ {{ bengaliDate }}</span>
              <span>{{ gregorianDate }} খ্রিস্টাব্দ</span>
            </time>
          </div>
          <nav v-if="hasSocials" class="news-masthead__socials" aria-label="সামাজিক যোগাযোগমাধ্যম">
            <a v-if="socials.facebook" class="is-facebook" :href="socials.facebook" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">
              <SocialIcon platform="facebook" />
            </a>
            <a v-if="socials.twitter" class="is-twitter" :href="socials.twitter" target="_blank" rel="noopener noreferrer" aria-label="X" title="X">
              <SocialIcon platform="twitter" />
            </a>
            <a v-if="socials.instagram" class="is-instagram" :href="socials.instagram" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram">
              <SocialIcon platform="instagram" />
            </a>
            <a v-if="socials.youtube" class="is-youtube" :href="socials.youtube" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube">
              <SocialIcon platform="youtube" />
            </a>
            <a v-if="socials.linkedin" class="is-linkedin" :href="socials.linkedin" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
              <SocialIcon platform="linkedin" />
            </a>
            <a v-if="socials.tiktok" class="is-tiktok" :href="socials.tiktok" target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok">
              <SocialIcon platform="tiktok" />
            </a>
          </nav>
        </div>
      </div>
    </div>
    <header class="news-header">
      <nav class="news-header__bar" aria-label="প্রধান নেভিগেশন">
        <ul class="news-header__links">
          <li v-for="item in menuItems" :key="item.slug" :class="{ 'has-sub': item.children.length }">
            <NuxtLink :to="sectionPath(item.slug)">{{ item.label }}</NuxtLink>
            <ul v-if="item.children.length" class="news-header__dropdown">
              <li v-for="child in item.children" :key="child.id">
                <NuxtLink :to="{ path: sectionPath(item.slug), query: { sub: child.id } }">{{ child.label }}</NuxtLink>
              </li>
            </ul>
          </li>
        </ul>
        <div class="news-header__actions">
          <template v-if="readerReady">
            <NuxtLink v-if="!reader" class="news-header__action news-header__account" :to="loginTo">
              <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="11" r="6"/><path d="M5 28c1-6 5-9 11-9s10 3 11 9"/></svg>
              <span>লগইন</span>
            </NuxtLink>
            <template v-else>
              <NuxtLink class="news-header__action news-header__account" to="/saved">
                <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 4h16a1 1 0 0 1 1 1v23l-9-6-9 6V5a1 1 0 0 1 1-1Z"/></svg>
                <span>সংরক্ষিত</span>
              </NuxtLink>
              <button class="news-header__action news-header__account" type="button" :title="reader.name" @click="onLogout">
                <span>লগআউট</span>
              </button>
            </template>
          </template>
          <NuxtLink class="news-header__action news-header__search" to="/search" aria-label="খুঁজুন">
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13.5" cy="13.5" r="9.5"/><path d="m21 21 7 7"/></svg>
            <span>খুঁজুন</span>
          </NuxtLink>
          <button class="news-header__action news-header__language" type="button">
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M3 16h26M16 3c4 4 6 8 6 13s-2 9-6 13c-4-4-6-8-6-13s2-9 6-13Z"/></svg>
            <span>Eng</span>
          </button>
          <button class="news-header__action news-header__menu" type="button" aria-label="মেনু খুলুন" :aria-expanded="drawerOpen" @click="drawerOpen = !drawerOpen">
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>
    </header>
    <div class="site-overlay" :class="{ 'is-open': drawerOpen }" @click="drawerOpen = false"></div>
    <aside class="site-drawer" :class="{ 'is-open': drawerOpen }" :aria-hidden="!drawerOpen">
      <button class="site-drawer__close" type="button" aria-label="মেনু বন্ধ করুন" @click="drawerOpen = false">×</button>
      <nav aria-label="মেনু">
        <ul class="site-drawer__menu">
          <li><NuxtLink to="/">প্রথম পাতা</NuxtLink></li>
          <li v-for="item in menuItems" :key="item.slug"><NuxtLink :to="sectionPath(item.slug)">{{ item.label }}</NuxtLink></li>
          <template v-if="readerReady">
            <li v-if="!reader"><NuxtLink :to="loginTo">লগইন / নতুন অ্যাকাউন্ট</NuxtLink></li>
            <template v-else>
              <li><NuxtLink to="/saved">সংরক্ষিত খবর</NuxtLink></li>
              <li><a href="#" @click.prevent="onLogout">লগআউট ({{ reader.name }})</a></li>
            </template>
          </template>
        </ul>
      </nav>
      <div v-if="hasSocials" class="site-drawer__socials">
        <a v-if="socials.facebook" :href="socials.facebook" target="_blank" rel="noopener">Facebook</a>
        <a v-if="socials.twitter" :href="socials.twitter" target="_blank" rel="noopener">X</a>
        <a v-if="socials.youtube" :href="socials.youtube" target="_blank" rel="noopener">YouTube</a>
        <a v-if="socials.instagram" :href="socials.instagram" target="_blank" rel="noopener">Instagram</a>
      </div>
    </aside>
  </div>
</template>

<script setup>
// Shared site header: logo, date, social links and main menu.
const route = useRoute()
const isArticlePage = computed(() => route.path === '/news')
const { brandName, logoUrl, faviconUrl, socials, settings: site, refresh: refreshSettings } = useSiteSettings({ immediate: !isArticlePage.value })
const hasSocials = computed(() => Object.values(socials.value).some(Boolean))
const visibleBrandName = computed(() => brandName.value || 'Amar News')
const sectionPath = (slug) => slug === 'latest' ? '/collection/latest' : `/${slug}`
useHead(() => ({
  link: [{ key: 'portal-favicon', rel: 'icon', href: faviconUrl.value || '/img/favicon.ico' }]
}))
const { categories } = useNewsFeed({ immediate: !isArticlePage.value })
const menuItems = useMenu(categories) // data/sections.js + backend sub-category (dropdown)
const dateNow = useState('news-masthead-date', () => new Date().toISOString())
const currentDate = computed(() => new Date(dateNow.value))
const bengaliDate = computed(() => {
  const date = currentDate.value
  const parts = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZone: 'Asia/Dhaka'
  }).formatToParts(date)
  const localDate = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  const year = Number(localDate.year)
  const month = Number(localDate.month)
  const day = Number(localDate.day)
  const currentYearStart = Date.UTC(year, 3, 14)
  const localTimestamp = Date.UTC(year, month - 1, day)
  const startYear = localTimestamp < currentYearStart ? year - 1 : year
  // Some browsers fall back to Gregorian for the Bengali calendar locale.
  const isLeapYear = (value) => value % 4 === 0 && (value % 100 !== 0 || value % 400 === 0)
  const monthNames = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র']
  const monthLengths = [31, 31, 31, 31, 31, 30, 30, 30, 30, 30, isLeapYear(startYear + 1) ? 31 : 30, 30]
  let dayOfYear = Math.floor((localTimestamp - Date.UTC(startYear, 3, 14)) / 86_400_000)
  let monthIndex = 0
  while (dayOfYear >= monthLengths[monthIndex]) {
    dayOfYear -= monthLengths[monthIndex]
    monthIndex += 1
  }
  const weekday = new Intl.DateTimeFormat('bn-BD', { weekday: 'long', timeZone: 'Asia/Dhaka' }).format(date)
  const number = new Intl.NumberFormat('bn-BD', { useGrouping: false })
  return `${weekday}, ${number.format(dayOfYear + 1)} ${monthNames[monthIndex]} ${number.format(startYear - 593)}`
})
const gregorianDate = computed(() => new Intl.DateTimeFormat('bn-BD', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Dhaka'
}).format(currentDate.value))
const gregorianIso = computed(() => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Dhaka'
  }).formatToParts(currentDate.value)
  const date = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${date.year}-${date.month}-${date.day}`
})

// The homepage feed makes several large backend requests. On an article page,
// let the article and its cover image load first, then refresh the shared settings.
if (import.meta.client) {
  let dateTimer
  onMounted(() => {
    dateTimer = window.setInterval(() => { dateNow.value = new Date().toISOString() }, 60_000)
    if (isArticlePage.value) {
      window.setTimeout(() => { void refreshSettings() }, 3000)
    }
  })
  onBeforeUnmount(() => window.clearInterval(dateTimer))
}

const drawerOpen = ref(false)

// Reader login state (see composables/useReader.ts)
const { user: reader, ready: readerReady, logout: readerLogout } = useReader()
const loginTo = computed(() => (route.path === '/login' ? '/login' : { path: '/login', query: { redirect: route.fullPath } }))
async function onLogout() {
  drawerOpen.value = false
  await readerLogout()
  if (route.path === '/saved') await navigateTo('/')
}
watch(() => route.fullPath, () => { drawerOpen.value = false })
</script>

<style scoped>
.news-header {
  position: relative; z-index: 20; width: 100%; margin-top: 0;
  border-top: 1px solid #eee; border-bottom: 2px solid #c83232; background: #fff;
}
.news-masthead { width: 100%; border-bottom: 1px solid #eee; background: #fff; }
.news-masthead__inner { display: flex; width: var(--pa-w); min-height: 92px; align-items: center; justify-content: space-between; gap: 24px; margin: 0 auto; }
.news-masthead__logo { position: relative; display: flex; min-height: 78px; align-items: center; justify-content: flex-start; gap: 12px; color: #171717; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; font-size: 46px; font-weight: 900; letter-spacing: -2px; line-height: 1; text-decoration: none; white-space: nowrap; }
.news-masthead__logo { flex: 0 0 250px; }
.news-masthead__sun { position: absolute; top: 2px; left: 51%; width: 56px; height: 56px; transform: translateX(-50%); background: repeating-conic-gradient(#f13a2c 0deg 5deg, transparent 5deg 24deg); -webkit-mask: radial-gradient(circle, transparent 0 14px, #000 15px); mask: radial-gradient(circle, transparent 0 14px, #000 15px); }
.news-masthead__sun::after { position: absolute; top: 16px; left: 16px; width: 24px; height: 24px; border-radius: 50%; background: #f13a2c; content: ''; }
.news-masthead__brand-name { position: relative; z-index: 1; }
.news-masthead__logo:not(.news-masthead__logo--image) .news-masthead__brand-name { margin-top: 24px; }
.news-masthead__details { display: flex; min-width: 0; align-items: center; justify-content: flex-end; gap: 32px; }
.news-masthead__date { color: #555; font: 14px/1.55 Shurjo, 'Noto Sans Bengali', sans-serif; text-align: right; white-space: nowrap; }
.news-masthead__date time { display: flex; flex-direction: column; }
.news-masthead__socials { display: flex; flex: 0 0 auto; align-items: center; gap: 14px; }
.news-masthead__socials a { display: grid; width: 36px; height: 36px; place-items: center; border-radius: 50%; color: #fff; text-decoration: none; transition: filter .15s ease, transform .15s ease; }
.news-masthead__socials svg { display: block; width: 20px; height: 20px; fill: currentColor; }
.news-masthead__socials a:hover { color: #fff; filter: brightness(.9); transform: translateY(-1px); }
.news-masthead__socials .is-facebook { background: #1877f2; }
.news-masthead__socials .is-twitter { background: #111; }
.news-masthead__socials .is-instagram { background: radial-gradient(circle at 30% 110%, #ffdb55 0 18%, #ff543e 42%, #c837ab 68%, #405de6 100%); }
.news-masthead__socials .is-youtube { background: #f00; }
.news-masthead__socials .is-youtube svg path:first-child { fill: none; }
.news-masthead__socials .is-youtube svg path:last-child { fill: #fff; }
.news-masthead__socials .is-linkedin { background: #0a66c2; }
.news-masthead__socials .is-tiktok { background: #111; }
.news-header__bar, .news-header__links, .news-header__actions { display: flex; align-items: stretch; }
.news-header__bar { width: var(--pa-w); min-height: 58px; justify-content: space-between; margin: 0 auto; padding: 0; }
.news-header__links { flex: 1 1 auto; min-width: 0; justify-content: flex-start; gap: 16px; margin: 0; padding: 0 14px 0 0; list-style: none; }
.news-header__links a, .news-header__action { color: #111; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.news-header__links a, .news-header__action { font-size: 14px; font-weight: 500; line-height: 1.3; text-decoration: none; white-space: nowrap; }
.news-header__links a { display: flex; height: 100%; align-items: center; }
.news-header__links a:hover, .news-header__action:hover { color: #bd3131; }
.news-header__actions { flex: 0 0 auto; }
.news-header__action { display: flex; min-width: 60px; align-items: center; justify-content: center; gap: 6px; padding: 0 9px; border: 0; border-left: 1px solid #dedede; background: #fff; cursor: pointer; }
.news-header__action svg { width: 20px; height: 20px; flex: 0 0 auto; fill: none; stroke: #555; stroke-linecap: round; stroke-linejoin: round; stroke-width: 2.5; }
.news-header__language { min-width: 52px; background: #fbe8e8; }
.news-header__menu { min-width: 42px; flex-direction: column; gap: 3px; padding: 0 12px; margin: 0; }
.news-header__menu span { display: block; width: 16px; height: 2px; border-radius: 2px; background: #292929; }
.news-masthead__logo-img { display: block; width: auto; max-width: 100px; max-height: 48px; flex: 0 0 auto; object-fit: contain; }
@media (max-width: 1050px) {
  .news-header { margin-top: 0; }
  .news-header__bar { padding: 0 10px; overflow-x: auto; }
  .news-header__links { justify-content: flex-start; gap: 18px; overflow-x: auto; }
  .news-header__dropdown { display: none; }
  .news-masthead__inner { gap: 20px; }
  .news-masthead__logo { flex-basis: 230px; }
  .news-masthead__details { gap: 18px; }
  .news-masthead__date { font-size: 12px; }
  .news-masthead__socials { gap: 10px; }
  .news-masthead__socials a { width: 32px; height: 32px; }
}
@media (max-width: 760px) {
  .news-masthead__inner { width: calc(100% - 20px); min-height: 0; flex-direction: column; gap: 4px; padding: 6px 0 10px; }
  .news-masthead__logo { flex: none; min-height: 66px; justify-content: center; font-size: 38px; }
  .news-masthead__sun { top: -2px; transform: translateX(-50%) scale(.75); }
  .news-masthead__details { width: 100%; flex-wrap: wrap; justify-content: center; gap: 8px 12px; }
  .news-masthead__date { font-size: 10px; line-height: 1.45; text-align: center; white-space: normal; }
  .news-masthead__socials { gap: 10px; }
  .news-masthead__socials a { width: 29px; height: 29px; }
  .news-masthead__socials svg { width: 18px; height: 18px; }
}
@media (max-width: 680px) {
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
.site-header { --pa-w: min(1240px, calc(100% - 32px)); }
.news-header__links > li > a { position: relative; padding: 0 2px; transition: color .15s ease; }
.news-header__links > li > a::before { position: absolute; right: 0; bottom: 0; left: 0; height: 2px; background: #c83232; content: ''; transform: scaleX(0); transform-origin: left; transition: transform .15s ease; }
.news-header__links > li > a:hover::before, .news-header__links > li > a:focus-visible::before { transform: scaleX(1); }
.site-overlay { position: fixed; inset: 0; z-index: 1000; background: rgba(0, 0, 0, .5); opacity: 0; visibility: hidden; transition: opacity .25s; }
.site-overlay.is-open { opacity: 1; visibility: visible; }
.site-drawer { position: fixed; top: 0; right: 0; bottom: 0; z-index: 1001; width: 280px; max-width: 85vw; padding: 56px 24px 24px; overflow-y: auto; background: #fff; box-shadow: -4px 0 20px rgba(0, 0, 0, .2); transform: translateX(100%); visibility: hidden; transition: transform .25s, visibility .25s; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.site-drawer.is-open { transform: none; visibility: visible; }
.site-drawer__close { position: absolute; top: 10px; right: 14px; border: 0; background: transparent; color: #222; font-size: 32px; line-height: 1; cursor: pointer; }
.site-drawer__menu { margin: 0; padding: 0; list-style: none; }
.site-drawer__menu a { display: block; padding: 12px 0; border-bottom: 1px solid #eee; color: #111; font-size: 16px; text-decoration: none; }
.site-drawer__menu a:hover { color: #bd3131; }
.site-drawer__socials { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 24px; }
.site-drawer__socials a { color: #555; font-size: 14px; text-decoration: none; }
</style>
