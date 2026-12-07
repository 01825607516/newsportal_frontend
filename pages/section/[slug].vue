<template>
  <main class="section-page" :class="{ 'section-page--latest': route.params.slug === 'latest' }">
    <NuxtLink to="/" class="section-page__home">প্রথম পাতা</NuxtLink>
    <h1>{{ section.label }}</h1>

    <p v-if="pending && !ready" class="section-page__message">খবর লোড হচ্ছে…</p>
    <!-- Menu-r shesh page (ভিডিও): ম্যাগাজিন front + নিচে বাটন -> টাইমলাইন -->
    <SectionMagazine v-else-if="route.params.slug === MAGAZINE_SLUG" :stories="sectionStories" />
    <p v-else-if="!sectionStories.length" class="section-page__message">এই বিভাগে এখনো কোনো খবর পাওয়া যায়নি।</p>
    <div v-else-if="route.params.slug === 'latest'" class="section-page__editorial">
      <article v-for="story in visibleStories" :key="story.id" class="section-page__editorial-story">
        <p v-if="story.category" class="section-page__category">{{ story.category }}</p>
        <h2><NuxtLink :to="newsLink(story)">{{ story.title }}</NuxtLink></h2>
        <NuxtLink v-if="story.image" :to="newsLink(story)" class="section-page__editorial-image">
          <img v-backend-image :src="backendImageAtSize(story.image, 700)" :alt="story.imageCaption || story.title">
        </NuxtLink>
        <p v-if="story.summary" class="section-page__summary">{{ story.summary }}</p>
        <time v-if="story.timeLabel">{{ story.timeLabel }}</time>
      </article>
    </div>
    <div v-else-if="route.params.slug !== 'latest'" class="section-page__stories">
      <article v-for="story in visibleStories" :key="story.id" class="section-page__story">
        <NuxtLink v-if="story.image" :to="newsLink(story)" class="section-page__image">
          <img v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.imageCaption || story.title">
        </NuxtLink>
        <div>
          <p v-if="story.category" class="section-page__category">{{ story.category }}</p>
          <h2><NuxtLink :to="newsLink(story)">{{ story.title }}</NuxtLink></h2>
          <p v-if="story.summary" class="section-page__summary">{{ story.summary }}</p>
          <time v-if="story.timeLabel">{{ story.timeLabel }}</time>
        </div>
      </article>
    </div>

    <button
      v-if="route.params.slug === 'latest' && visibleStories.length < sectionStories.length"
      class="section-page__more"
      type="button"
      @click="visibleCount += 5"
    >আরও খবর দেখুন</button>

    <NewsCardGrid v-if="route.params.slug !== MAGAZINE_SLUG" title="সব বিভাগের সর্বশেষ খবর" :stories="allCategoryStories" :cols="5" />
  </main>
</template>

<script setup>
import { SECTIONS, ALL_CATEGORY_LIMIT, MAGAZINE_SLUG } from '~/data/sections'

const route = useRoute()
const { stories, categoryMatches, pending, ready, latestStories } = useNewsFeed()
const visibleCount = ref(5)
const section = computed(() => SECTIONS[String(route.params.slug)] || SECTIONS.latest)
const sectionStories = computed(() => {
  if (route.params.slug === 'latest') return stories.value
  if (route.params.slug === 'video') return stories.value.filter((story) => Number(story.type) === 3)
  if (!section.value.pattern) return stories.value
  return stories.value.filter((story) => categoryMatches(story, section.value.pattern))
})
const visibleStories = computed(() => route.params.slug === 'latest'
  ? sectionStories.value.slice(0, visibleCount.value)
  : sectionStories.value)
watch(() => route.params.slug, () => { visibleCount.value = 5 })
// Page-er ekdom niche: shob category-r shorboshesh 10 ta khobor ('সর্বশেষ' page-e lagbe na, kon ta-i to shob khobor)
const allCategoryStories = computed(() => route.params.slug === 'latest' ? [] : latestStories(ALL_CATEGORY_LIMIT))

const { backendImageAtSize } = useBackendImage()
const { brandName } = useSiteSettings()

useHead(() => ({
  title: `${section.value.label}${brandName.value ? ` | ${brandName.value}` : ''}`,
  htmlAttrs: { lang: 'bn' }
}))
</script>

<style scoped>
.section-page { width: min(1080px, calc(100% - 32px)); min-height: 60vh; margin: 0 auto; padding: 28px 0 60px; color: #171717; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.section-page__home { color: #666; font-size: 14px; text-decoration: none; }
.section-page h1 { margin: 12px 0 22px; padding-bottom: 10px; border-bottom: 3px solid #bd3131; font-size: 28px; }
.section-page--latest h1 { margin: 12px 0 26px; padding: 12px 0 14px; border-top: 1px solid #d8d8d8; border-bottom: 1px solid #d8d8d8; font-size: 30px; font-weight: 700; }
.section-page__editorial { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 28px; align-items: start; }
.section-page__editorial-story { min-width: 0; padding: 0 0 20px; border-bottom: 1px solid #d8d8d8; }
.section-page__editorial-story h2 { margin: 0; font-family: Georgia, 'Noto Serif Bengali', Shurjo, serif; font-size: 22px; font-weight: 600; line-height: 1.35; }
.section-page__editorial-story h2 a { color: inherit; text-decoration: none; }
.section-page__editorial-story h2 a:hover { color: #8d2929; }
.section-page__editorial-image { display: block; margin-top: 12px; overflow: hidden; background: #f0efec; }
.section-page__editorial-image img { display: block; width: 100%; aspect-ratio: 1.5; object-fit: cover; transition: transform .35s ease; }
.section-page__editorial-image:hover img { transform: scale(1.035); }
.section-page__editorial-story .section-page__category { margin: 0 0 6px; color: #8d2929; font-size: 12px; }
.section-page__editorial-story .section-page__summary { margin: 10px 0 8px; color: #555; font-size: 14px; line-height: 1.6; }
.section-page__editorial-story time { color: #777; font-size: 11px; }
.section-page__stories { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; }
.section-page__story { display: grid; grid-template-columns: minmax(130px, 38%) minmax(0, 1fr); gap: 14px; padding-bottom: 18px; border-bottom: 1px solid #ddd; }
.section-page__image { display: block; aspect-ratio: 1.5; overflow: hidden; }
.section-page__image img { width: 100%; height: 100%; object-fit: cover; }
.section-page__category { margin: 0 0 5px; color: #bd3131; font-size: 13px; }
.section-page__story h2 { margin: 0; font-size: 18px; line-height: 1.5; }
.section-page__story h2 a { color: inherit; text-decoration: none; }
.section-page__story h2 a:hover { color: #bd3131; }
.section-page__summary { margin: 7px 0; color: #555; font-size: 14px; line-height: 1.6; }
.section-page__story time { color: #777; font-size: 12px; }
.section-page__message { padding: 28px 0; color: #555; }
.section-page__more { display: block; margin: 26px auto 0; padding: 10px 24px; border: 1px solid #bd3131; border-radius: 3px; background: #bd3131; color: #fff; font: inherit; font-size: 15px; cursor: pointer; }
.section-page__more:hover { background: #a52626; }
@media (max-width: 700px) { .section-page__stories { grid-template-columns: 1fr; } }
@media (max-width: 440px) { .section-page__story { grid-template-columns: 110px minmax(0, 1fr); gap: 10px; } .section-page__story h2 { font-size: 16px; } }
@media (max-width: 760px) { .section-page__editorial { gap: 20px; } }
@media (max-width: 520px) { .section-page__editorial { grid-template-columns: 1fr; } .section-page__editorial-story h2 { font-size: 21px; } .section-page--latest h1 { font-size: 26px; } }
</style>
