<template>
  <div class="site-shell">
    <SiteHeader v-if="!isMenuPage" />
    <AdSlot v-if="!isMenuPage" name="belowMenu" />
    <NuxtPage @page:start="handlePageStart" @page:finish="handlePageFinish" />
    <AdSlot v-if="!isMenuPage" name="bottomBanner" />
    <SiteFooter v-if="!isMenuPage" />
    <div v-if="isLoading" class="global-loading-overlay" role="status" aria-live="polite" aria-label="লোড হচ্ছে">
      <LoadingSpinner :track="false" label="লোড হচ্ছে" />
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
useHead({ bodyAttrs: { class: 'page-sticky' } })
usePageSeo()
const isMenuPage = computed(() => route.path === '/menu')
const isNewsDetailPage = computed(() => Boolean(route.params.newsSlug))
function handlePageStart() { pageLoading.value = !isNewsDetailPage.value }
function handlePageFinish() { pageLoading.value = false }
const pageLoading = ref(false)
const activeLoadingSpinners = useState('active-loading-spinners', () => 0)
const isLoading = computed(() => !isNewsDetailPage.value && (pageLoading.value || activeLoadingSpinners.value > 0))
</script>

<style>
.global-loading-overlay { position: fixed; inset: 0; z-index: 9999; display: grid; place-items: center; background: #fff; }
.loading-spinner { display: inline-grid; width: 42px; height: 42px; place-items: center; color: #d71920; }
.loading-spinner--small { width: 18px; height: 18px; color: currentColor; vertical-align: middle; }
.loading-spinner--local { position: absolute !important; width: 1px !important; height: 1px !important; overflow: hidden !important; clip: rect(0, 0, 0, 0) !important; clip-path: inset(50%) !important; white-space: nowrap !important; }
.loading-spinner svg { display: block; width: 100%; height: 100%; animation: loading-spinner-rotate .85s steps(12, end) infinite; }
.loading-spinner path { stroke: currentColor; stroke-linecap: round; stroke-width: 2.8; }
.loading-spinner .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; clip-path: inset(50%); }
@keyframes loading-spinner-rotate { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .loading-spinner svg { animation-duration: 2s; } }
</style>
