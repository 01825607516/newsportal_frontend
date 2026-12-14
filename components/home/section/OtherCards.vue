<template>
  <div class="pa-other-cards">
    <article v-for="card in sec.cards" :key="card.id" class="pa-other-card">
      <h3 class="pa-other-card__category"><span>{{ card.title }}</span></h3>
      <NuxtLink class="story-link pa-img-btn pa-other-card__image" :to="newsLink(card.lead)"><img v-backend-image :src="card.lead.image" :alt="card.lead.title"></NuxtLink>
      <h4><NuxtLink class="story-link pa-story-title" :to="newsLink(card.lead)">{{ card.lead.title }}</NuxtLink></h4>
      <ul>
        <li v-for="story in card.items" :key="story.id"><NuxtLink class="story-link pa-story-title" :to="newsLink(story)"><em v-if="story.tag" class="pa-tag">{{ story.tag }} • </em>{{ story.title }}</NuxtLink></li>
      </ul>
      <NuxtLink class="story-link pa-other-card__more" :to="newsLink(card.lead)">আরও</NuxtLink>
    </article>
  </div>
</template>

<script setup>
defineProps({
  sec: { type: Object, required: true }
})
</script>

<style>
.pa-homepage .pa-other-cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-top: 16px; }
.pa-homepage .pa-other-card { display: flex; min-width: 0; flex-direction: column; padding: 8px; border: 1px solid #ddd; }
.pa-homepage .pa-other-card__category { margin: 0 0 7px !important; color: #d71920; font-size: 12px !important; font-weight: 600 !important; }
.pa-homepage .pa-other-card__image { aspect-ratio: 1.5; overflow: hidden; }
.pa-homepage .pa-other-card__image img { height: 100%; }
.pa-homepage .pa-other-card h4 { margin-top: 7px; font-size: 12px; font-weight: 600; line-height: 1.45; }
.pa-homepage .pa-other-card ul { margin: 7px 0 10px; padding: 0; list-style: none; }
.pa-homepage .pa-other-card li { padding: 6px 0; border-top: 1px solid #ddd; font-size: 11px; line-height: 1.45; }
.pa-homepage .pa-other-card__more { align-self: center; min-width: 42px; margin-top: auto; padding: 4px 10px; border: 0; border-radius: 2px; background: #0878e8; color: #fff; font: 11px 'Noto Serif Bengali', sans-serif; cursor: pointer; }
@media (min-width: 861px) and (max-width: 1100px) {
  .pa-homepage .pa-other-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 860px) {
  .pa-homepage .pa-other-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 420px) {
  .pa-homepage .pa-other-cards { grid-template-columns: 1fr; }
}
</style>
