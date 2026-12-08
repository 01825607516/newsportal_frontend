<script setup lang="ts">
const route = useRoute()
const { user, ready, init, toggleSave } = useReader()
const { backendImageAtSize } = useBackendImage()
const { brandName } = useSiteSettings()

const stories = ref<any[]>([])
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const loading = ref(false)
const failed = ref(false)

async function load() {
  loading.value = true
  failed.value = false
  try {
    const res: any = await $fetch('/api/saved', { query: { page: page.value, per_page: 12 } })
    const seen = new Set(stories.value.map((s) => s.id))
    stories.value = [...stories.value, ...res.data.filter((s: any) => !seen.has(s.id))]
    lastPage.value = res.meta.lastPage
    total.value = res.meta.total
  } catch (error: any) {
    if (Number(error?.statusCode || error?.status) === 401) {
      user.value = null
      await navigateTo({ path: '/login', query: { redirect: route.fullPath } })
      return
    }
    failed.value = true
  } finally {
    loading.value = false
  }
}

function loadMore() {
  if (loading.value || page.value >= lastPage.value) return
  page.value += 1
  load()
}

async function remove(story: any) {
  const result = await toggleSave(story.id) // currently saved -> unsaves
  if (result === 'ok') {
    stories.value = stories.value.filter((s) => s.id !== story.id)
    total.value = Math.max(0, total.value - 1)
  } else if (result === 'login') {
    await navigateTo({ path: '/login', query: { redirect: route.fullPath } })
  }
}

onMounted(async () => {
  await init()
  if (!user.value) {
    await navigateTo({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  await load()
})

useHead(() => ({
  title: `সংরক্ষিত খবর${brandName.value ? ` | ${brandName.value}` : ''}`,
  htmlAttrs: { lang: 'bn' }
}))
</script>

<template>
  <main class="section-page">
    <NuxtLink to="/" class="section-page__home">প্রথম পাতা</NuxtLink>
    <h1>সংরক্ষিত খবর<span v-if="total" class="saved-count"> ({{ bnDigits(total) }})</span></h1>

    <p v-if="!ready || (loading && !stories.length)" class="section-page__message"><LoadingSpinner label="সংরক্ষিত খবর লোড হচ্ছে" /></p>
    <p v-else-if="failed && !stories.length" class="section-page__message" role="alert">সংরক্ষিত খবর এখন দেখা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
    <p v-else-if="!stories.length" class="section-page__message">আপনি এখনো কোনো খবর সংরক্ষণ করেননি। খবরের পাতায় বুকমার্ক আইকনে ক্লিক করে সংরক্ষণ করুন।</p>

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
          <button class="saved-remove" type="button" @click="remove(story)">সংরক্ষণ বাতিল</button>
        </div>
      </article>
    </div>

    <button v-if="stories.length && page < lastPage" class="section-page__more" type="button" :disabled="loading" @click="loadMore">
      <LoadingSpinner v-if="loading" size="small" label="আরও খবর লোড হচ্ছে" />
      <template v-else>আরও খবর দেখুন</template>
    </button>
  </main>
</template>

<style scoped>
.section-page { width: min(1080px, calc(100% - 32px)); min-height: 60vh; margin: 0 auto; padding: 28px 0 60px; color: #171717; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.section-page__home { color: #666; font-size: 14px; text-decoration: none; }
.section-page h1 { margin: 12px 0 22px; padding-bottom: 10px; border-bottom: 3px solid #bd3131; font-size: 28px; }
.saved-count { color: #888; font-size: .7em; font-weight: 500; }
.section-page__stories { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; }
.section-page__story { display: grid; grid-template-columns: minmax(130px, 38%) minmax(0, 1fr); gap: 14px; padding-bottom: 18px; border-bottom: 1px solid #ddd; }
.section-page__image { display: block; aspect-ratio: 1.5; overflow: hidden; }
.section-page__image img { width: 100%; height: 100%; object-fit: cover; }
.section-page__category { margin: 0 0 5px; color: #bd3131; font-size: 13px; }
.section-page__story h2 { margin: 0; font-size: 18px; line-height: 1.5; }
.section-page__story h2 a { color: inherit; text-decoration: none; }
.section-page__story h2 a:hover { color: #bd3131; }
.section-page__summary { margin: 7px 0; color: #555; font-size: 14px; line-height: 1.6; }
.section-page__story time { display: block; color: #777; font-size: 12px; }
.saved-remove { margin-top: 8px; padding: 0; border: 0; background: none; color: #bd3131; font: inherit; font-size: 13px; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.section-page__message { padding: 28px 0; color: #555; }
.section-page__more { display: block; margin: 26px auto 0; padding: 10px 24px; border: 1px solid #bd3131; border-radius: 3px; background: #bd3131; color: #fff; font: inherit; font-size: 15px; cursor: pointer; }
.section-page__more:hover { background: #a52626; }
.section-page__more:disabled { opacity: .65; cursor: default; }
@media (max-width: 700px) { .section-page__stories { grid-template-columns: 1fr; } }
@media (max-width: 440px) { .section-page__story { grid-template-columns: 110px minmax(0, 1fr); gap: 10px; } .section-page__story h2 { font-size: 16px; } }
</style>
