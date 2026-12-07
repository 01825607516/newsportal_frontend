<template>
  <section id="world" class="pa-world pa-anchor" aria-label="বিশ্ব">
    <h2 class="pa-bd__title"><span>বিশ্ব <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg></span></h2>
    <div class="pa-world__grid">
      <article class="pa-world__lead">
        <NuxtLink class="story-link pa-img-btn" :to="newsLink(worldLead)"><img v-backend-image :src="backendImageAtSize(worldLead.image, 1000)" :alt="worldLead.title"></NuxtLink>
        <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(worldLead)">{{ worldLead.title }}</NuxtLink></h3>
        <p>{{ worldLead.summary }}</p>
        <time>{{ worldLead.timeLabel }}</time>
      </article>
      <div class="pa-world__cards">
        <article v-for="story in worldCards" :key="story.id" class="pa-world__card">
          <NuxtLink class="story-link pa-img-btn" :to="newsLink(story)"><img v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.title"></NuxtLink>
          <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
          <time>{{ story.timeLabel }}</time>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
const { backendImageAtSize } = useBackendImage()
defineProps({
  worldLead: { type: Object, required: true },
  worldCards: { type: Array, default: () => [] }
})
</script>

<style>
.pa-homepage .pa-world { margin-top: 40px; border-top: 3px solid #999; }
.pa-homepage .pa-world__grid { display: grid; grid-template-columns: minmax(0, 39fr) minmax(0, 61fr); margin-top: 16px; }
.pa-homepage .pa-world__lead { min-width: 0; padding-right: 14px; }
.pa-homepage .pa-world__lead .pa-img-btn img { aspect-ratio: 1.2; }
.pa-homepage .pa-world__lead h3 { margin-top: 12px; font-size: 22px; font-weight: 600; line-height: 1.45; }
.pa-homepage .pa-world__lead p { margin-top: 12px; font-size: 14px; line-height: 1.7; }
.pa-homepage .pa-world__lead time { display: block; margin-top: 10px; }
.pa-homepage .pa-world__cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); min-width: 0; border-left: 2px solid #c4c4c4; }
.pa-homepage .pa-world__card { min-width: 0; padding: 0 14px 16px; }
.pa-homepage .pa-world__card:nth-child(even) { padding-right: 0; border-left: 1px solid #ddd; }
.pa-homepage .pa-world__card:nth-child(n + 3) { padding-top: 16px; border-top: 2px solid #ccc; }
.pa-homepage .pa-world__card .pa-img-btn img { aspect-ratio: 1.5; }
.pa-homepage .pa-world__card h3 { margin-top: 10px; font-size: 19px; font-weight: 500; line-height: 1.5; }
.pa-homepage .pa-world__card time { display: block; margin-top: 8px; }
@media (max-width: 860px) {
  .pa-homepage .pa-world__grid { display: block; }
  .pa-homepage .pa-world__cards { border-top: 2px solid #c4c4c4; }
  .pa-homepage .pa-world__cards { border-left: 0; margin-top: 14px; }
  .pa-homepage .pa-world__lead { padding-right: 0; }
}
</style>
