<template>
  <div class="pa-category-directory">
    <article v-for="category in sec.categories" :key="category.id" class="pa-category-card">
      <h3 class="pa-category-card__title"><span>{{ category.title }} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg></span></h3>
      <NuxtLink class="story-link pa-img-btn pa-category-card__image" :to="newsLink(category.lead)"><img v-backend-image :src="backendImageAtSize(category.lead.image, 400)" :alt="category.lead.title"></NuxtLink>
      <h4><NuxtLink class="story-link pa-story-title" :to="newsLink(category.lead)">{{ category.lead.title }}</NuxtLink></h4>
      <p>{{ category.lead.summary }}</p>
      <ul class="pa-category-card__headlines">
        <li v-for="story in category.items" :key="story.id"><NuxtLink class="story-link pa-story-title" :to="newsLink(story)"><em v-if="story.tag" class="pa-tag">{{ story.tag }} • </em>{{ story.title }}</NuxtLink></li>
      </ul>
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
.pa-homepage .pa-sec--category-directory { margin-top: 34px; border-top: 0; }
.pa-homepage .pa-category-directory { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: 18px; row-gap: 28px; }
.pa-homepage .pa-category-card { min-width: 0; }
.pa-homepage .pa-category-card__title { margin: 0 0 8px !important; padding-top: 3px; border-top: 2px solid #999; font-size: 13px !important; font-weight: 600 !important; line-height: 1.35 !important; }
.pa-homepage .pa-category-card__title span { display: inline-flex; align-items: center; gap: 4px; }
.pa-homepage .pa-category-card__title svg { width: 10px; height: 10px; fill: none; stroke: #d71920; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.pa-homepage .pa-category-card__image { aspect-ratio: 1.5; overflow: hidden; }
.pa-homepage .pa-category-card__image img { height: 100%; }
.pa-homepage .pa-category-card h4 { margin-top: 5px; font-size: 12px; font-weight: 600; line-height: 1.4; }
.pa-homepage .pa-category-card p { margin: 5px 0 6px; font-size: 11px; line-height: 1.5; }
.pa-homepage .pa-category-card__headlines { margin: 0; padding: 0; list-style: none; }
.pa-homepage .pa-category-card__headlines li { padding: 5px 0; border-top: 1px solid #ddd; font-size: 11px; line-height: 1.4; }
@media (min-width: 861px) and (max-width: 1100px) {
  .pa-homepage .pa-category-directory { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 860px) {
  .pa-homepage .pa-category-directory { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 420px) {
  .pa-homepage .pa-category-directory { grid-template-columns: 1fr; }
}
</style>
