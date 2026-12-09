<template>
  <div class="site-shell">
    <SiteHeader v-if="!isMenuPage" />
    <AdSlot v-if="!isMenuPage" name="belowMenu" />
    <NuxtPage @page:start="pageLoading = true" @page:finish="pageLoading = false" />
    <AdSlot v-if="!isMenuPage" name="bottomBanner" />
    <SiteFooter v-if="!isMenuPage" />
    <div v-if="pageLoading" class="page-loading-overlay" role="status" aria-label="পাতা লোড হচ্ছে">
      <LoadingSpinner label="পাতা লোড হচ্ছে" />
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const isMenuPage = computed(() => route.path === '/menu')
const pageLoading = ref(false)
</script>

<style>
.page-loading-overlay { position: fixed; inset: 0; z-index: 9999; display: grid; place-items: center; background: #fff; }
.loading-spinner { display: inline-grid; width: 42px; height: 42px; place-items: center; color: #d71920; }
.loading-spinner--small { width: 18px; height: 18px; color: currentColor; vertical-align: middle; }
.loading-spinner svg { display: block; width: 100%; height: 100%; animation: loading-spinner-rotate .85s steps(12, end) infinite; }
.loading-spinner path { stroke: currentColor; stroke-linecap: round; stroke-width: 2.8; }
.loading-spinner .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; clip-path: inset(50%); }
@keyframes loading-spinner-rotate { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .loading-spinner svg { animation-duration: 2s; } }
</style>
