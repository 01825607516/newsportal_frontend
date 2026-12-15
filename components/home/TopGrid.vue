<template>
  <div class="pa-news-grid">
    <section class="pa-column pa-top-news">
      <article v-for="(story, index) in topStories" :key="story.id" class="pa-top-story" :class="{ 'pa-top-story--with-image': index < 3 }">
        <NuxtLink v-if="index < 3" class="story-link pa-top-story__image-button" :aria-label="story.title" :to="newsLink(story)">
          <img v-backend-image :src="topStoryImage(story.image)" :alt="story.imageCaption" class="pa-top-story__image">
        </NuxtLink>
        <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)"><em v-if="story.tag" class="pa-tag">{{ story.tag }} • </em>{{ story.title }}</NuxtLink></h3>
        <p v-if="index < 3 && story.summary">{{ story.summary }}</p>
        <time v-if="index < 3 && story.summary">{{ story.timeLabel }}</time>
      </article>
    </section>

    <section class="pa-column pa-featured-news">
      <article v-if="leadStories[0]" class="pa-lead-story">
        <NuxtLink class="story-link pa-lead-story__image-link" :aria-label="leadStories[0].title" :to="newsLink(leadStories[0])">
          <img v-backend-image :src="backendImageAtSize(leadStories[0].image, 500)" :alt="leadStories[0].imageCaption">
          <span v-if="leadStories[0].mediaType === 'video'" class="pa-video-mark" aria-label="ভিডিও">▶</span>
        </NuxtLink>
        <div class="pa-lead-story__body">
          <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(leadStories[0])">{{ leadStories[0].title }}</NuxtLink></h3>
          <p>{{ leadStories[0].summary }}</p>
          <time>{{ leadStories[0].timeLabel }}</time>
        </div>
      </article>

      <div class="pa-secondary-leads">
        <article v-for="story in secondaryLeadStories" :key="story.id" class="pa-secondary-lead">
          <NuxtLink class="story-link pa-secondary-lead__image-link" :aria-label="story.title" :to="newsLink(story)">
            <img v-backend-image :src="backendImageAtSize(story.image, 100)" :alt="story.imageCaption">
            <span v-if="story.mediaType === 'video'" class="pa-video-mark" aria-label="ভিডিও">▶</span>
          </NuxtLink>
          <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)"><em v-if="story.tag" class="pa-tag">{{ story.tag }} • </em>{{ story.title }}</NuxtLink></h3>
          <p>{{ story.summary }}</p>
          <time>{{ story.timeLabel }}</time>
        </article>
      </div>

      <section class="pa-selected-news">
        <article v-for="(story, index) in selectedStories" :key="story.id" class="pa-selected-story">
          <NuxtLink v-if="index < 3" class="story-link pa-selected-story__image-link" :aria-label="story.title" :to="newsLink(story)">
            <img v-backend-image :src="backendImageAtSize(story.image, 150)" :alt="story.imageCaption">
            <span v-if="story.mediaType === 'video'" class="pa-video-mark" aria-label="ভিডিও">▶</span>
          </NuxtLink>
          <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
          <p v-if="story.summary">{{ story.summary }}</p>
          <time>{{ story.timeLabel }}</time>
        </article>
      </section>
    </section>

    <aside class="pa-column pa-latest-news">
      <article v-for="story in latestStories" :key="story.id" class="pa-latest-story">
        <NuxtLink class="story-link pa-latest-story__image-link" :aria-label="story.title" :to="newsLink(story)">
          <img v-backend-image :src="backendImageAtSize(story.image, 108)" :alt="story.imageCaption">
        </NuxtLink>
        <div>
          <p class="pa-latest-story__category">{{ story.category }}</p>
          <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
        </div>
        <p v-if="story.summary">{{ story.summary }}</p>
        <time>{{ story.timeLabel }}</time>
      </article>
      <div class="pa-latest-news__ads">
        <AdSlot name="rightColumn" />
        <GoogleAdSlot />
      </div>
    </aside>
  </div>
</template>

<script setup>
const { backendImageAtSize } = useBackendImage()
const topStoryImage = (source) => backendImageAtSize(source, 100)
defineProps({
  topStories: { type: Array, default: () => [] },
  leadStories: { type: Array, default: () => [] },
  secondaryLeadStories: { type: Array, default: () => [] },
  selectedStories: { type: Array, default: () => [] },
  latestStories: { type: Array, default: () => [] }
})
</script>

<style>
.pa-homepage .pa-news-grid { display: grid; grid-template-columns: minmax(0, 24fr) minmax(0, 50fr) minmax(0, 26fr); align-items: start; }
.pa-homepage .pa-column { min-width: 0; padding: 0 12px; }
.pa-homepage .pa-column + .pa-column { border-left: 2px solid #c4c4c4; }
.pa-homepage .pa-top-story { position: relative; min-height: 40px; padding: 13px 0; border-bottom: 2px solid #e2e2e2; }
.pa-homepage .pa-top-story--with-image { display: grid; grid-template-columns: minmax(0, 1fr) 100px; column-gap: 10px; }
.pa-homepage .pa-top-story__image-button { grid-column: 2; grid-row: 1; align-self: start; width: 100px; padding: 0; border: 0; background: transparent; cursor: pointer; }
.pa-homepage .pa-top-story__image { display: block; width: 100px; height: auto; object-fit: contain; }
.pa-homepage .pa-top-story h3 { grid-column: 1; grid-row: 1; font-size: 16px; }
.pa-homepage .pa-top-story--with-image p { grid-column: 1 / -1; grid-row: 2; }
.pa-homepage .pa-top-story--with-image time { grid-column: 1 / -1; grid-row: 3; }
.pa-homepage .pa-lead-story { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; padding: 4px 0 14px; border-bottom: 2px solid #ccc; }
.pa-homepage .pa-lead-story__image-link, .pa-homepage .pa-secondary-lead__image-link, .pa-homepage .pa-selected-story__image-link, .pa-homepage .pa-latest-story__image-link { position: relative; display: block; padding: 0; border: 0; background: transparent; cursor: pointer; }
.pa-homepage .pa-lead-story__image-link { width: 100%; max-width: 100%; }
.pa-homepage .pa-lead-story__image-link img { display: block; width: 100%; height: auto; object-fit: contain; }
.pa-homepage .pa-lead-story__body h3 { font-size: 24px; font-weight: 600; line-height: 1.45; }
.pa-homepage .pa-lead-story__body p { font-size: 15px; }
.pa-homepage .pa-secondary-leads { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-bottom: 2px solid #ccc; }
.pa-homepage .pa-secondary-lead { display: grid; grid-template-columns: minmax(0, 1fr) 100px; column-gap: 8px; align-content: start; padding: 10px 8px 10px 0; }
.pa-homepage .pa-secondary-lead + .pa-secondary-lead { padding-left: 9px; border-left: 1px solid #ddd; }
.pa-homepage .pa-secondary-lead__image-link { grid-column: 2; grid-row: 1; align-self: start; }
.pa-homepage .pa-secondary-lead__image-link { width: 100px; max-width: 100%; aspect-ratio: 1.5; overflow: hidden; }
.pa-homepage .pa-secondary-lead__image-link img { display: block; width: 100%; height: 100%; object-fit: cover; }
.pa-homepage .pa-secondary-lead h3 { grid-column: 1; grid-row: 1; font-size: 16px; font-weight: 600; }
.pa-homepage .pa-secondary-lead p { grid-column: 1 / -1; }
.pa-homepage .pa-secondary-lead time { grid-column: 1 / -1; }
.pa-homepage .pa-selected-news { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding-top: 16px; }
.pa-homepage .pa-selected-story { position: relative; min-width: 0; padding: 0 18px 16px; border-right: 1px solid #ddd; }
.pa-homepage .pa-selected-story:nth-of-type(3n) { border-right: 0; padding-right: 0; }
.pa-homepage .pa-selected-story:nth-of-type(3n + 1) { padding-left: 0; }
.pa-homepage .pa-selected-story__image-link { width: 150px; max-width: 100%; margin: 0 0 10px; }
.pa-homepage .pa-selected-story__image-link img { display: block; width: 100%; height: auto; object-fit: contain; }
.pa-homepage .pa-selected-story:nth-of-type(n + 4) { padding-top: 18px; border-top: 2px solid #b9b9b9; }
.pa-homepage .pa-selected-story h3 { font-size: 16px; font-weight: 600; }
.pa-homepage .pa-selected-story time { display: block; margin-top: 6px; }
.pa-homepage .pa-latest-story { display: block; padding: 9px 0; border-bottom: 1px solid #ddd; }
.pa-homepage .pa-latest-story__image-link { float: right; width: 108px; margin: 0 0 6px 10px; }
.pa-homepage .pa-latest-story__image-link img { display: block; width: 100%; height: auto; object-fit: contain; }
.pa-homepage .pa-latest-story__category { margin: 0 0 2px !important; color: #c32626 !important; font-size: 11px !important; }
.pa-homepage .pa-latest-story p:not(.pa-latest-story__category) { clear: both; }
.pa-homepage .pa-latest-story h3 { font-size: 16px; }
.pa-homepage .pa-latest-story::after { display: block; clear: both; content: ''; }
.pa-homepage .pa-latest-news__ads { display: grid; gap: 28px; margin-top: 22px; }
.pa-homepage .pa-latest-news__ads:empty { display: none; }
.pa-homepage .pa-latest-news__ads > .ad-slot,
.pa-homepage .pa-latest-news__ads > .google-ad-slot { box-sizing: border-box; width: 100%; margin: 0; padding: 10px; overflow: hidden; border: 1px solid #e5e7eb; border-radius: 8px; background: #f8f9fb; }
.pa-homepage .pa-latest-news__ads > .ad-slot::before,
.pa-homepage .pa-latest-news__ads > .google-ad-slot::before { display: block; margin-bottom: 8px; color: #737780; content: 'বিজ্ঞাপন'; font-size: 11px; line-height: 1.2; text-align: left; }
.pa-homepage .pa-latest-news__ads .ad-slot__box { max-width: 100% !important; }
.pa-homepage .pa-latest-news__ads .ad-slot img { border-radius: 4px; }
.pa-homepage .pa-latest-news__ads .adsbygoogle { min-height: 100px; }
@media (max-width: 1050px) {
  .pa-homepage .pa-news-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); }
  .pa-homepage .pa-latest-news { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 14px; }
  .pa-homepage .pa-latest-news__ads { grid-column: 1 / -1; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
}
@media (max-width: 680px) {
  .pa-homepage .pa-news-grid { display: flex; flex-direction: column; }
  .pa-homepage .pa-column { width: 100%; padding: 12px 0; }
  .pa-homepage .pa-column + .pa-column { border-top: 1px solid #bbb; border-left: 0; }
  .pa-homepage .pa-top-news { order: 1; }
  .pa-homepage .pa-featured-news { order: 2; }
  .pa-homepage .pa-latest-news { order: 3; display: block; }
  .pa-homepage .pa-latest-news__ads { display: grid; grid-template-columns: 1fr; gap: 24px; margin-top: 18px; }
  .pa-homepage .pa-lead-story { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
  .pa-homepage .pa-lead-story__body h3 { font-size: 21px; }
}
</style>
