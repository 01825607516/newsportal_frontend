<template>
  <div class="pa-op">
    <article class="pa-op__feature">
      <NuxtLink class="story-link pa-op__box" :to="newsLink(sec.feature)">
        <span class="pa-op__head"><span class="pa-op__byline">{{ sec.feature.byline }} • </span><span class="pa-op__hl">{{ sec.feature.title }}</span></span>
        <span class="pa-op__sum">{{ sec.feature.summary }}</span>
        <span class="pa-op__author">
          <img v-backend-image :src="sec.feature.authorImage" :alt="sec.feature.author">
          <span><b>{{ sec.feature.author }}</b><small>{{ sec.feature.role }}</small></span>
        </span>
      </NuxtLink>
    </article>
    <ul class="pa-op__list">
      <li v-for="story in sec.items" :key="story.id">
        <span class="pa-op__avatar">
          <img v-backend-image v-if="story.avatar" :src="story.avatar" alt="">
          <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3"/></svg>
        </span>
        <div>
          <NuxtLink class="story-link pa-story-title" :to="newsLink(story)"><em class="pa-tag">{{ story.tag }} <i>•</i> </em>{{ story.title }}</NuxtLink>
          <small v-if="story.author">{{ story.author }}</small>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
defineProps({
  sec: { type: Object, required: true }
})
</script>

<style>
.pa-homepage .pa-op { display: grid; grid-template-columns: minmax(0, 37.5fr) minmax(0, 62.5fr); align-items: start; margin-top: 18px; }
.pa-homepage .pa-op__feature { min-width: 0; padding: 0 24px 0 48px; }
.pa-homepage .pa-op__box { display: block; box-sizing: border-box; width: 100%; padding: 14px 16px 16px; border: 1px solid #8c8c8c; background: #fff; color: #111; font: inherit; text-align: left; cursor: pointer; }
.pa-homepage .pa-op__head { display: block; margin: 0 0 12px -26px; line-height: 1.55; }
.pa-homepage .pa-op__byline, .pa-homepage .pa-op__hl { padding: 2px 6px; background: #0b1a4d; font-size: 17px; font-weight: 700; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.pa-homepage .pa-op__byline { color: #ffc400; }
.pa-homepage .pa-op__hl { color: #fff; }
.pa-homepage .pa-op__sum { display: block; margin: 0 0 14px; padding: 0 6px; color: #444; font-size: 12px; line-height: 1.7; }
.pa-homepage .pa-op__author { display: flex; align-items: center; gap: 10px; padding: 10px 6px 0; border-top: 3px solid #e3e3e3; }
.pa-homepage .pa-op__author img { width: 44px; height: 44px; flex: 0 0 auto; border-radius: 50%; object-fit: cover; }
.pa-homepage .pa-op__author b { display: block; font-size: 12px; font-weight: 600; }
.pa-homepage .pa-op__author small { display: block; color: #777; font-size: 10px; line-height: 1.4; }
.pa-homepage .pa-op__list { margin: 0; padding: 0 40px 0 0; list-style: none; }
.pa-homepage .pa-op__list li { display: grid; grid-template-columns: 54px minmax(0, 1fr); gap: 16px; align-items: start; padding: 10px 0; border-bottom: 1px solid #e0e0e0; }
.pa-homepage .pa-op__list li:first-child { padding-top: 0; }
.pa-homepage .pa-op__list li:last-child { border-bottom: 0; }
.pa-homepage .pa-op__avatar { display: grid; width: 54px; height: 54px; place-items: center; overflow: hidden; border-radius: 50%; background: #e4e4e4; }
.pa-homepage .pa-op__avatar img { width: 100%; height: 100%; object-fit: cover; }
.pa-homepage .pa-op__avatar svg { width: 24px; height: 24px; fill: none; stroke: #fff; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.pa-homepage .pa-op__list .pa-story-title { font-size: 14px; font-weight: 400; line-height: 1.6; }
.pa-homepage .pa-op__list small { display: block; margin-top: 6px; color: #555; font-size: 11px; }
@media (min-width: 861px) {
  .pa-homepage .pa-op { grid-template-columns: minmax(0, 37.5fr) minmax(0, 62.5fr); }
  .pa-homepage .pa-op__feature { padding: 0 36px 0 82px; }
  .pa-homepage .pa-op__box { padding: 24px 26px 26px; }
  .pa-homepage .pa-op__head { margin: 0 0 18px -44px; }
  .pa-homepage .pa-op__byline, .pa-homepage .pa-op__hl { padding: 3px 8px; font-size: 22px; }
  .pa-homepage .pa-op__sum { margin-bottom: 20px; font-size: 15px; line-height: 1.75; }
  .pa-homepage .pa-op__author { gap: 14px; padding-top: 14px; }
  .pa-homepage .pa-op__author img { width: 60px; height: 60px; }
  .pa-homepage .pa-op__author b { font-size: 15px; }
  .pa-homepage .pa-op__author small { font-size: 12px; }
  .pa-homepage .pa-op__list { padding-right: 70px; }
  .pa-homepage .pa-op__list li { grid-template-columns: 82px minmax(0, 1fr); gap: 24px; padding: 18px 0; }
  .pa-homepage .pa-op__avatar { width: 82px; height: 82px; }
  .pa-homepage .pa-op__avatar svg { width: 34px; height: 34px; }
  .pa-homepage .pa-op__list .pa-story-title { font-size: 20px; line-height: 1.6; }
  .pa-homepage .pa-op__list small { margin-top: 8px; font-size: 14px; }
}
@media (max-width: 860px) {
  .pa-homepage .pa-op { display: block; }
  .pa-homepage .pa-op__feature { padding: 0 0 16px; }
  .pa-homepage .pa-op__head { margin-left: 0; }
  .pa-homepage .pa-op__list { padding-right: 0; }
}
</style>
