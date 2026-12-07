<template>
  <aside v-if="ad" class="ad-slot" :class="`ad-slot--${name}`" aria-label="বিজ্ঞাপন">
    <div class="ad-slot__box" :style="ad.width ? { maxWidth: ad.width + 'px' } : null">
      <a v-if="ad.image" :href="ad.link || '#'" target="_blank" rel="noopener sponsored">
        <img v-backend-image :src="ad.image" :alt="ad.alt || 'বিজ্ঞাপন'" loading="lazy">
      </a>
      <iframe
        v-else-if="ad.iframe"
        :src="ad.iframe"
        :width="ad.width"
        :height="ad.height"
        :style="ad.width && ad.height ? { aspectRatio: ad.width + ' / ' + ad.height } : null"
        sandbox="allow-scripts allow-popups allow-same-origin"
        scrolling="no"
        frameborder="0"
        title="বিজ্ঞাপন"
      />
    </div>
  </aside>
</template>

<script setup>
const props = defineProps({ name: { type: String, required: true } })
const ads = useAds()
// Khali hole kichui render hoy na, tai kono faka jayga thake na.
const ad = computed(() => {
  const a = ads[props.name]
  return a && (a.image || a.iframe) ? a : null
})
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
