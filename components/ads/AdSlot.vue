<template>
  <aside v-if="ads.length" class="ad-slot" :class="`ad-slot--${name}`" aria-label="বিজ্ঞাপন">
    <div v-for="ad in ads" :key="ad.id" class="ad-slot__box">
      <a v-if="ad.link" :href="ad.link" target="_blank" rel="noopener sponsored">
        <img :src="ad.image" :alt="ad.title" loading="lazy">
      </a>
      <img v-else :src="ad.image" :alt="ad.title" loading="lazy">
    </div>
  </aside>
</template>

<script setup>
const props = defineProps({
  name: { type: String, required: true },
  page: { type: String, default: '' },
  categoryId: { type: [String, Number], default: '' }
})
const { adRequest } = useAds()
const request = computed(() => adRequest(props.name, props.page, props.categoryId))
const { data } = useFetch('/api/ads', {
  key: computed(() => `ads-${props.name}-${request.value?.page || 'none'}-${request.value?.position || 'none'}-${request.value?.category_id || ''}`),
  query: request,
  watch: [request],
  immediate: Boolean(request.value),
  default: () => ({ data: [] }),
  server: false
})
const ads = computed(() => request.value ? data.value?.data || [] : [])
</script>

<style scoped>
.ad-slot { width: 100%; min-width: 0; margin: 14px auto; overflow: hidden; text-align: center; }
.ad-slot--belowMenu, .ad-slot--bottomBanner { max-width: 970px; }
.ad-slot--rightColumn { margin: 0 0 12px; }
.ad-slot__box { width: 100%; margin: 0 auto; }
.ad-slot img, .ad-slot iframe { display: block; width: 100%; max-width: 100%; height: auto; margin: 0 auto; border: 0; }

/* ---- animation ---- */
.ad-slot__box { animation: ad-in .7s ease-out both, ad-float 4s ease-in-out .7s infinite; }
.ad-slot a { position: relative; display: block; overflow: hidden; border-radius: 4px; transition: transform .25s ease, box-shadow .25s ease; }
.ad-slot a:hover { transform: scale(1.04); box-shadow: 0 6px 16px rgba(0, 0, 0, .25); }
.ad-slot a::after { content: ''; position: absolute; top: 0; left: -80%; width: 50%; height: 100%; background: linear-gradient(100deg, transparent, rgba(255, 255, 255, .55), transparent); transform: skewX(-20deg); animation: ad-shine 3.5s ease-in-out 1.2s infinite; pointer-events: none; }
@keyframes ad-in { from { opacity: 0; transform: translateY(14px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes ad-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@keyframes ad-shine { 0% { left: -80%; } 45%, 100% { left: 140%; } }
@media (prefers-reduced-motion: reduce) {
  .ad-slot__box, .ad-slot a::after { animation: none; }
}
.ad-slot a:focus-visible { outline: 2px solid #2563eb; outline-offset: 3px; }
</style>
