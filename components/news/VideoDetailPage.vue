<script setup lang="ts">
import { LATEST_LIMIT } from '~/data/sections'

const { brandName } = useSiteSettings()
const props = defineProps<{ identifier: string }>()
const videoId = computed(() => String(props.identifier || '').trim())
const { data: response, pending, error, refresh } = useFetch(() => `/api/videos/${encodeURIComponent(videoId.value || '0')}`, {
  key: computed(() => `video-detail-${videoId.value}`),
  watch: [videoId],
  immediate: Boolean(videoId.value)
})
const video = computed(() => response.value?.data)
const currentVideoId = computed(() => String(video.value?.id || videoId.value))
const description = computed(() => video.value?.summary || 'ভিডিওটি দেখুন।')

const { stories } = useNewsFeed()
const relatedVideos = computed(() => stories.value
  .filter((story) => Number(story.type) === 3 && String(story.id) !== currentVideoId.value)
  .slice(0, LATEST_LIMIT))

useHead(() => ({
  title: videoId.value ? `${video.value?.title || 'ভিডিও'}${brandName.value ? ` | ${brandName.value}` : ''}` : undefined,
  meta: [
    ...(videoId.value ? [
      { name: 'description', content: description.value },
      { property: 'og:type', content: 'video.other' },
      { property: 'og:title', content: video.value?.title || 'ভিডিও' },
      { property: 'og:description', content: description.value },
      { property: 'og:image', content: video.value?.image || '' }
    ] : [])
  ],
  htmlAttrs: { lang: 'bn' }
}))
</script>

<template>
  <main class="video-page">
    <NuxtLink to="/" class="video-page__home">প্রথম পাতা</NuxtLink>

    <div v-if="pending" class="video-page__state" role="status"><LoadingSpinner label="ভিডিও লোড হচ্ছে" /></div>
    <section v-else-if="!videoId || error || !video" class="video-page__state" role="alert">
      <h1>ভিডিওটি এখন চালানো যাচ্ছে না</h1>
      <p>ভিডিওটি সরানো হয়ে থাকতে পারে। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
      <button type="button" @click="refresh">আবার চেষ্টা করুন</button>
    </section>

    <div v-else class="video-page__layout">
      <article class="video-main">
        <div class="video-player">
          <iframe
            :src="video.embedUrl"
            :title="video.title"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        </div>
        <p class="video-category">{{ video.category }}</p>
        <h1>{{ video.title }}</h1>
        <div class="video-meta">
          <span v-if="video.reporter">প্রতিবেদক: <b>{{ video.reporter }}</b></span>
          <time v-if="video.publishedAt">প্রকাশ: {{ video.publishedAt }}</time>
        </div>
        <p v-if="video.summary" class="video-summary">{{ video.summary }}</p>
        <div v-if="relatedVideos.length" class="video-related-mobile">
          <h2>আরও ভিডিও</h2>
          <div class="video-related-grid">
            <NuxtLink v-for="item in relatedVideos" :key="item.id" class="video-related-card" :to="newsLink(item)">
              <img v-if="item.image" v-backend-image :src="item.image" :alt="item.title" loading="lazy">
              <span>{{ item.title }}</span>
            </NuxtLink>
          </div>
        </div>
      </article>

      <aside class="video-side">
        <AdSlot name="rightColumn" page="VID" />
        <section v-if="relatedVideos.length" class="video-related">
          <h2>পরবর্তী ভিডিও</h2>
          <NuxtLink v-for="item in relatedVideos" :key="item.id" class="video-related-card" :to="newsLink(item)">
            <img v-if="item.image" v-backend-image :src="item.image" :alt="item.title" loading="lazy">
            <span>{{ item.title }}</span>
          </NuxtLink>
        </section>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.video-page { width: min(1240px, calc(100% - 32px)); min-height: 65vh; margin: 0 auto; padding: 26px 0 60px; color: #171717; font-family: 'Noto Serif Bengali', sans-serif; }
.video-page__home { display: inline-block; margin-bottom: 14px; color: #777; font-size: 13px; text-decoration: none; }
.video-page__home:hover { color: #bd3131; }
.video-page__layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 36px; align-items: start; }
.video-main { min-width: 0; }
.video-player { position: relative; overflow: hidden; width: 100%; aspect-ratio: 16 / 9; background: #111; }
.video-player iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.video-category { margin: 15px 0 5px; color: #bd3131; font-size: 14px; }
.video-main h1 { margin: 0 0 10px; font-size: clamp(24px, 3vw, 32px); line-height: 1.45; }
.video-meta { display: flex; flex-wrap: wrap; gap: 6px 18px; padding: 10px 0; border-top: 1px solid #ddd; border-bottom: 1px solid #ddd; color: #777; font-size: 13px; }
.video-meta b { color: #222; }
.video-summary { margin: 15px 0 0; padding: 14px 16px; background: #f7f7f7; color: #555; font-size: 15px; line-height: 1.75; }
.video-side { min-width: 0; }
.video-related { margin-top: 18px; }
.video-related h2, .video-related-mobile h2 { margin: 0 0 10px; padding-top: 9px; border-top: 2px solid #aaa; font-size: 17px; }
.video-related-card { display: grid; grid-template-columns: minmax(0, 1fr) 118px; gap: 12px; align-items: start; padding: 11px 0; border-bottom: 1px solid #e1e1e1; color: #222; font-size: 14px; font-weight: 600; line-height: 1.45; text-decoration: none; }
.video-related-card:hover { color: #bd3131; }
.video-related-card img { display: block; width: 118px; aspect-ratio: 1.6; object-fit: cover; background: #eee; }
.video-related-mobile { display: none; }
.video-page__state { padding: 48px 20px; border: 1px solid #eee; border-radius: 7px; background: #fafafa; text-align: center; }
.video-page__state h1 { margin: 0 0 8px; font-size: 22px; }
.video-page__state p { margin: 0; color: #666; }
.video-page__state button { margin-top: 15px; padding: 8px 16px; border: 1px solid #bd3131; border-radius: 4px; background: #fff; color: #bd3131; font: inherit; cursor: pointer; }
@media (max-width: 820px) { .video-page__layout { grid-template-columns: 1fr; gap: 24px; } .video-side { display: none; } .video-related-mobile { display: block; margin-top: 24px; } .video-related-mobile .video-related-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; } .video-related-mobile .video-related-card { display: flex; flex-direction: column; padding: 0; border: 0; } .video-related-mobile .video-related-card img { width: 100%; } }
</style>
