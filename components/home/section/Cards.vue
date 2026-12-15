<template>
  <div class="pa-cards4">
    <article v-for="story in sec.items" :key="story.id" class="pa-cards4__item">
      <NuxtLink class="story-link pa-img-btn" :to="newsLink(story)"><img v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.title"></NuxtLink>
      <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
      <p>{{ story.summary }}</p>
      <time>{{ story.timeLabel }}</time>
    </article>
  </div>
</template>

<script setup>
defineProps({
  sec: { type: Object, required: true }
})
const { backendImageAtSize } = useBackendImage()
</script>

<style>
.pa-homepage .pa-cards4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 16px; }
.pa-homepage .pa-cards4__item { min-width: 0; padding: 0 12px 16px; }
.pa-homepage .pa-cards4__item:first-child { padding-left: 0; }
.pa-homepage .pa-cards4__item:last-child { padding-right: 0; }
.pa-homepage .pa-cards4__item + .pa-cards4__item { border-left: 1px solid #ddd; }
.pa-homepage .pa-cards4__item .pa-img-btn { aspect-ratio: 1.5; overflow: hidden; }
.pa-homepage .pa-cards4__item .pa-img-btn img { height: 100%; }
.pa-homepage .pa-cards4__item h3 { margin-top: 10px; font-size: 16px; font-weight: 500; line-height: 1.5; }
.pa-homepage .pa-cards4__item p { margin-top: 8px; font-size: 13px; line-height: 1.65; }
.pa-homepage .pa-cards4__item time { display: block; margin-top: 8px; }
@media (min-width: 861px) {
  .pa-homepage .pa-cards4__item h3 { font-size: 18px; }
  .pa-homepage .pa-cards4__item p { font-size: 13.5px; }
}
@media (max-width: 860px) {
  .pa-homepage .pa-cards4 { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 16px; }
  .pa-homepage .pa-cards4__item:nth-child(odd) { padding-left: 0; border-left: 0; }
  .pa-homepage .pa-cards4__item:nth-child(even) { padding-right: 0; }
}
@media (min-width: 861px) and (max-width: 1100px) {
  .pa-homepage .pa-cards4 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .pa-homepage .pa-cards4__item:nth-child(3n + 1) { padding-left: 0; border-left: 0; }
  .pa-homepage .pa-cards4__item:nth-child(3n) { padding-right: 0; }
}
</style>
