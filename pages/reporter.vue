<script setup lang="ts">
const route = useRoute()
const { backendImageAtSize } = useBackendImage()

const reporterId = computed(() => String(route.query.id || '').trim())
const page = ref(1)
const stories = ref<any[]>([])
const reporter = ref<{
  id: string
  name: string
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
  meta_image_url?: string
} | null>(null)
const lastPage = ref(1)
const total = ref(0)
const loading = ref(false)
const failed = ref<'' | 'notfound' | 'error'>('')

async function load(reset = false) {
  if (!/^\d+$/.test(reporterId.value)) { failed.value = 'notfound'; return }
  if (reset) { page.value = 1; stories.value = []; failed.value = '' }
  loading.value = true
  try {
    const res: any = await $fetch(`/api/reporters/${reporterId.value}`, { query: { page: page.value, per_page: 12 } })
    reporter.value = res.reporter || reporter.value
    lastPage.value = res.meta.lastPage
    total.value = res.meta.total
    const seen = new Set(stories.value.map((s) => s.id))
    stories.value = [...stories.value, ...res.data.filter((s: any) => !seen.has(s.id))]
  } catch (e: any) {
    if (stories.value.length === 0) failed.value = (e?.statusCode || e?.status) === 404 ? 'notfound' : 'error'
  } finally {
    loading.value = false
  }
}

function loadMore() {
  if (loading.value || page.value >= lastPage.value) return
  page.value += 1
  load()
}

watch(reporterId, () => { reporter.value = null; load(true) }, { immediate: true })

usePageSeo(() => ({
  title: reporter.value?.meta_title || reporter.value?.name,
  description: reporter.value?.meta_description,
  keywords: reporter.value?.meta_keywords,
  image: reporter.value?.meta_image_url,
  type: 'profile'
}))
</script>

<template>
  <main class="section-page">
    <NuxtLink to="/" class="section-page__home">প্রথম পাতা</NuxtLink>
    <h1>
      <span class="reporter-label">প্রতিবেদক</span>
      {{ reporter?.name || '' }}
    </h1>

    <p v-if="failed === 'notfound'" class="section-page__message" role="alert">এই প্রতিবেদককে খুঁজে পাওয়া যায়নি।</p>
    <p v-else-if="failed === 'error'" class="section-page__message" role="alert">খবর এখন দেখা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
    <p v-else-if="loading && !stories.length" class="section-page__message"><LoadingSpinner label="খবর লোড হচ্ছে" /></p>
    <p v-else-if="!stories.length" class="section-page__message">এই প্রতিবেদকের কোনো প্রকাশিত খবর এখনো পাওয়া যায়নি।</p>

    <div v-else class="section-page__stories">
      <article v-for="story in stories" :key="story.id" class="section-page__story">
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
      v-if="stories.length && page < lastPage"
      class="section-page__more"
      type="button"
      :disabled="loading"
      @click="loadMore"
    ><LoadingSpinner v-if="loading" size="small" label="আরও খবর লোড হচ্ছে" /><template v-else>আরও খবর দেখুন</template></button>
  </main>
</template>

<style scoped>
/* Match the category listing layout. */
.section-page { width: min(1240px, calc(100% - 32px)); min-height: 60vh; margin: 0 auto; padding: 28px 0 60px; color: #171717; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.section-page__home { color: #666; font-size: 14px; text-decoration: none; }
.section-page h1 { margin: 12px 0 22px; padding-bottom: 10px; border-bottom: 3px solid #bd3131; font-size: 28px; }
.reporter-label { display: inline-block; margin-right: .5rem; color: #bd3131; font-size: .6em; font-weight: 700; vertical-align: middle; }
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
.section-page__more:disabled { opacity: .65; cursor: default; }
@media (max-width: 700px) { .section-page__stories { grid-template-columns: 1fr; } }
@media (max-width: 440px) { .section-page__story { grid-template-columns: 110px minmax(0, 1fr); gap: 10px; } .section-page__story h2 { font-size: 16px; } }
</style>
