<template>
  <div class="pa-trio">
    <div class="pa-trio__col">
      <article v-for="story in sec.left" :key="story.id" class="pa-trio__item">
        <div>
          <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
          <time>{{ story.timeLabel }}</time>
        </div>
        <NuxtLink class="story-link pa-img-btn pa-trio__thumb" :to="newsLink(story)"><img v-backend-image :src="backendImageAtSize(story.image, 150)" :alt="story.title"></NuxtLink>
      </article>
    </div>
    <article class="pa-trio__lead">
      <NuxtLink class="story-link pa-img-btn" :to="newsLink(sec.lead)"><img v-backend-image :src="backendImageAtSize(sec.lead.image, 400)" :alt="sec.lead.title"></NuxtLink>
      <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(sec.lead)">{{ sec.lead.title }}</NuxtLink></h3>
      <p>{{ sec.lead.summary }}</p>
      <time>{{ sec.lead.timeLabel }}</time>
    </article>
    <div class="pa-trio__col">
      <article v-for="story in sec.right" :key="story.id" class="pa-trio__item">
        <div>
          <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
          <time>{{ story.timeLabel }}</time>
        </div>
        <NuxtLink class="story-link pa-img-btn pa-trio__thumb" :to="newsLink(story)"><img v-backend-image :src="backendImageAtSize(story.image, 150)" :alt="story.title"></NuxtLink>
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
.pa-homepage .pa-trio { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 16px; }
.pa-homepage .pa-trio > * { min-width: 0; padding: 0 12px; }
.pa-homepage .pa-trio > *:first-child { padding-left: 0; }
.pa-homepage .pa-trio > *:last-child { padding-right: 0; }
.pa-homepage .pa-trio > * + * { border-left: 2px solid #c4c4c4; }
.pa-homepage .pa-trio__item { display: grid; grid-template-columns: minmax(0, 1fr) 150px; gap: 12px; align-items: start; padding: 0 0 14px; }
.pa-homepage .pa-trio__item + .pa-trio__item { padding-top: 14px; border-top: 1px solid #ddd; }
.pa-homepage .pa-trio__item h3 { font-size: 16px; font-weight: 500; line-height: 1.5; }
.pa-homepage .pa-trio__item time { display: block; margin-top: 6px; }
.pa-homepage .pa-trio__thumb { width: 150px; max-width: 100%; }
.pa-homepage .pa-trio__thumb img, .pa-homepage .pa-trio__lead .pa-img-btn img { height: auto; aspect-ratio: auto; object-fit: contain; }
.pa-homepage .pa-trio__lead .pa-img-btn { width: 400px; max-width: 100%; }
.pa-homepage .pa-trio__lead h3 { margin-top: 10px; font-size: 22px; font-weight: 600; line-height: 1.45; }
.pa-homepage .pa-trio__lead p { margin-top: 8px; font-size: 13px; line-height: 1.6; }
.pa-homepage .pa-trio__lead time { display: block; margin-top: 8px; }
@media (min-width: 861px) {
  .pa-homepage .pa-trio__item h3 { font-size: 18px; }
  .pa-homepage .pa-trio__lead p { font-size: 14px; }
}
@media (max-width: 860px) {
  .pa-homepage .pa-trio { display: block; }
  .pa-homepage .pa-trio > * { padding: 14px 0; border-left: 0 !important; }
  .pa-homepage .pa-trio > * + * { border-top: 2px solid #c4c4c4; }
}
</style>
