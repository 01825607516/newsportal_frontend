<template>
  <div class="pa-biz">
    <article class="pa-biz__lead">
      <NuxtLink class="story-link pa-img-btn" :to="newsLink(sec.lead)"><img v-backend-image :src="backendImageAtSize(sec.lead.image, 1000)" :alt="sec.lead.title"></NuxtLink>
      <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(sec.lead)">{{ sec.lead.title }}</NuxtLink></h3>
      <p>{{ sec.lead.summary }}</p>
      <time>{{ sec.lead.timeLabel }}</time>
    </article>
    <div class="pa-biz__grid">
      <article v-for="story in sec.items" :key="story.id" class="pa-biz__card">
        <NuxtLink class="story-link pa-img-btn" :to="newsLink(story)"><img v-backend-image :src="backendImageAtSize(story.image, 500)" :alt="story.title"></NuxtLink>
        <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)"><em v-if="story.tag" class="pa-tag">{{ story.tag }} <i>•</i> </em>{{ story.title }}</NuxtLink></h3>
        <time>{{ story.timeLabel }}</time>
      </article>
    </div>
  </div>
</template>

<script setup>
defineProps({
  sec: { type: Object, required: true }
})
const { backendImageAtSize } = useBackendImage()
</script>

<style>
.pa-homepage .pa-biz { display: grid; grid-template-columns: minmax(0, 40fr) minmax(0, 60fr); margin-top: 16px; }
.pa-homepage .pa-biz__lead { min-width: 0; padding-right: 14px; }
.pa-homepage .pa-biz__lead .pa-img-btn img { aspect-ratio: 1.33; }
.pa-homepage .pa-biz__lead h3 { margin-top: 10px; font-size: 16px; font-weight: 600; line-height: 1.5; }
.pa-homepage .pa-biz__lead p { margin-top: 8px; font-size: 11px; line-height: 1.6; }
.pa-homepage .pa-biz__lead time { display: block; margin-top: 8px; }
.pa-homepage .pa-biz__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); min-width: 0; border-left: 2px solid #c4c4c4; }
.pa-homepage .pa-biz__card { min-width: 0; padding: 0 12px 14px; }
.pa-homepage .pa-biz__card:nth-child(even) { padding-right: 0; border-left: 1px solid #ddd; }
.pa-homepage .pa-biz__card:nth-child(n + 3) { padding-top: 14px; border-top: 2px solid #ccc; }
.pa-homepage .pa-biz__card .pa-img-btn img { aspect-ratio: 1.5; }
.pa-homepage .pa-biz__card h3 { margin-top: 8px; font-size: 13px; font-weight: 500; line-height: 1.5; }
.pa-homepage .pa-biz__card time { display: block; margin-top: 6px; }
@media (min-width: 861px) {
  .pa-homepage .pa-biz__lead { padding-right: 20px; }
  .pa-homepage .pa-biz__lead h3 { font-size: 24px; }
  .pa-homepage .pa-biz__lead p { font-size: 15px; }
  .pa-homepage .pa-biz__card { padding: 0 18px 20px; }
  .pa-homepage .pa-biz__card:nth-child(n + 3) { padding-top: 20px; }
  .pa-homepage .pa-biz__card h3 { font-size: 19px; }
}
@media (max-width: 860px) {
  .pa-homepage .pa-biz { display: block; }
  .pa-homepage .pa-biz__lead { padding-right: 0; padding-bottom: 14px; }
  .pa-homepage .pa-biz__grid { border-left: 0; }
}
</style>
