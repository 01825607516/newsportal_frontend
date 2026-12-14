<template>
  <section class="pa-strip" aria-label="বিশেষ আয়োজন">
    <div class="pa-strip__grid">
      <NuxtLink v-for="item in stripStories" :key="item.id" class="story-link pa-strip__card" :to="newsLink(item)">
        <img v-backend-image :src="backendImageAtSize(item.image, 300)" :alt="item.title">
        <span class="pa-strip__text"><em>{{ item.category }}</em>{{ item.title }}</span>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup>
const { backendImageAtSize } = useBackendImage()
defineProps({
  stripStories: { type: Array, default: () => [] }
})
</script>

<style>
.pa-homepage .pa-strip { margin-top: 36px; padding: 14px 0; background: #fdeeee; box-shadow: 0 0 0 100vmax #fdeeee; clip-path: inset(0 -100vmax); }
.pa-homepage .pa-strip__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
.pa-homepage .pa-strip__card { position: relative; display: block; aspect-ratio: 1.95; padding: 0; overflow: hidden; border: 0; background: #222; color: #fff; text-align: left; cursor: pointer; }
.pa-homepage .pa-strip__card img { display: block; width: 100%; height: 100%; object-fit: cover; opacity: .75; }
.pa-homepage .pa-strip__text { position: absolute; right: 0; bottom: 0; left: 0; padding: 22px 8px 8px; background: linear-gradient(transparent, rgba(0, 0, 0, .85)); font-size: 12px; font-weight: 600; line-height: 1.4; }
.pa-homepage .pa-strip__text em { display: block; color: #ffb400; font-size: 11px; font-style: normal; }
.pa-homepage .pa-strip__card:hover .pa-strip__text { text-decoration: underline; }
@media (min-width: 861px) and (max-width: 1100px) {
  .pa-homepage .pa-strip__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
}
@media (max-width: 860px) {
  .pa-homepage .pa-strip__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
