<template>
  <NuxtLink to="/" class="news-masthead__logo" :class="{ 'news-masthead__logo--image': logoUrl }" :aria-label="visibleBrandName || 'Home'">
    <img v-if="logoUrl" :src="logoUrl" :alt="site.brand_logo_alt || visibleBrandName" class="news-masthead__logo-img">
    <template v-else>
      <span class="news-masthead__sun" aria-hidden="true"></span>
      <span class="news-masthead__brand-name">{{ visibleBrandName }}</span>
    </template>
  </NuxtLink>
</template>

<script setup>
const { logoUrl, settings: site, brandName } = useSiteSettings()
const visibleBrandName = computed(() => brandName.value || 'আমার নিউজ')
</script>

<style scoped>
.news-masthead__logo { position: relative; display: flex; min-height: 78px; flex: 0 0 250px; align-items: center; justify-content: flex-start; gap: 12px; color: #171717; font-family: 'Noto Serif Bengali', sans-serif; font-size: 46px; font-weight: 900; letter-spacing: -2px; line-height: 1; text-decoration: none; white-space: nowrap; }
.news-masthead__sun { position: absolute; top: 2px; left: 51%; width: 56px; height: 56px; transform: translateX(-50%); background: repeating-conic-gradient(#f13a2c 0deg 5deg, transparent 5deg 24deg); -webkit-mask: radial-gradient(circle, transparent 0 14px, #000 15px); mask: radial-gradient(circle, transparent 0 14px, #000 15px); }
.news-masthead__sun::after { position: absolute; top: 16px; left: 16px; width: 24px; height: 24px; border-radius: 50%; background: #f13a2c; content: ''; }
.news-masthead__brand-name { position: relative; z-index: 1; margin-top: 24px; }
.news-masthead__logo-img { display: block; width: auto; max-width: 240px; max-height: 70px; flex: 0 0 auto; object-fit: contain; }
@media (max-width: 1050px) {
  .news-masthead__logo { flex-basis: 230px; }
}
@media (max-width: 760px) {
  .news-masthead__logo { min-height: 66px; flex: none; justify-content: center; font-size: 38px; }
  .news-masthead__sun { top: -2px; transform: translateX(-50%) scale(.75); }
}
</style>
