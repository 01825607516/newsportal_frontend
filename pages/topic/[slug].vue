<script setup lang="ts">
const route = useRoute()
const { backendImageAtSize } = useBackendImage()
const { brandName } = useSiteSettings()

const topicName = computed(() => String(route.params.slug || '').trim())
const { data: filterOptions, pending: optionsPending, error: optionsError } = useFetch('/api/search/options', {
  key: 'topic-category-options'
})
const topicCategories = computed(() => {
  const rows: any[] = []
  const visit = (category: any) => {
    rows.push(category)
    category.children?.forEach(visit)
  }
  ;(filterOptions.value?.categories || []).forEach(visit)
  return rows
})
const categoryId = computed(() => {
  const match = topicCategories.value.find((category) =>
    [category.name, category.title, category.en_name, category.key_name]
      .some((value) => String(value || '').trim() === topicName.value)
  )
  return match ? String(match.id) : ''
})
const page = ref(1)
const stories = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)
const loading = ref(false)
const failed = ref<'' | 'notfound' | 'error'>('')

async function load(reset = false) {
  if (!/^\d+$/.test(categoryId.value)) { failed.value = 'notfound'; return }
  if (reset) { page.value = 1; stories.value = []; failed.value = '' }
  loading.value = true
  try {
    const response: any = await $fetch('/api/search', {
      query: { category_id: categoryId.value, page: page.value, sort: 'newest' }
    })
    if (reset) stories.value = response.data || []
    else {
      const seen = new Set(stories.value.map((story) => String(story.id)))
      stories.value = [...stories.value, ...(response.data || []).filter((story: any) => !seen.has(String(story.id)))]
    }
    total.value = Number(response.meta?.total) || 0
    lastPage.value = Number(response.meta?.lastPage) || 1
  } catch (error: any) {
    failed.value = (error?.statusCode || error?.status) === 404 ? 'notfound' : 'error'
  } finally {
    loading.value = false
  }
}

function loadMore() {
  if (loading.value || page.value >= lastPage.value) return
  page.value += 1
  void load()
}

watch([categoryId, optionsPending, optionsError], ([id, pending, error]) => {
  if (pending) return
  if (error) { failed.value = 'error'; return }
  if (!id) { failed.value = 'notfound'; return }
  void load(true)
}, { immediate: true })

useHead(() => ({
  title: `${topicName.value || 'বিষয়'}${brandName.value ? ` | ${brandName.value}` : ''}`,
  htmlAttrs: { lang: 'bn' }
}))
</script>

<template>
  <main class="topic-page">
    <NuxtLink to="/" class="topic-page__home">প্রথম পাতা</NuxtLink>
    <div class="topic-page__layout">
      <section class="topic-page__main">
        <h1>{{ topicName }}</h1>
        <p v-if="failed === 'notfound'" class="topic-page__message" role="alert">বিষয়টি খুঁজে পাওয়া যায়নি।</p>
        <p v-else-if="failed === 'error'" class="topic-page__message" role="alert">খবর এখন দেখা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
        <p v-else-if="(optionsPending || loading) && !stories.length" class="topic-page__message" role="status"><LoadingSpinner label="খবর লোড হচ্ছে" /></p>
        <p v-else-if="!stories.length" class="topic-page__message">এই বিষয়ে কোনো খবর পাওয়া যায়নি।</p>

        <template v-else>
          <p class="topic-page__count">মোট {{ total.toLocaleString('bn-BD') }}টি খবর</p>
          <article v-for="story in stories" :key="story.id" class="topic-page__story">
            <div class="topic-page__copy">
              <p v-if="story.category" class="topic-page__category">{{ story.category }} ·</p>
              <h2><NuxtLink :to="newsLink(story)">{{ story.title }}</NuxtLink></h2>
              <p v-if="story.summary" class="topic-page__summary">{{ story.summary }}</p>
              <time v-if="story.publishedAt">{{ story.publishedAt }}</time>
            </div>
            <NuxtLink v-if="story.image" :to="newsLink(story)" class="topic-page__image">
              <img v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.imageCaption || story.title" loading="lazy">
            </NuxtLink>
          </article>
        </template>

        <button v-if="stories.length && page < lastPage" class="topic-page__more" type="button" :disabled="loading" @click="loadMore">
          <LoadingSpinner v-if="loading" size="small" label="আরও খবর লোড হচ্ছে" />
          <template v-else>আরও খবর দেখুন</template>
        </button>
      </section>
      <aside class="topic-page__side"><AdSlot name="rightColumn" page="CAT" :category-id="categoryId" /></aside>
    </div>
  </main>
</template>

<style scoped>
.topic-page { width: min(1240px, calc(100% - 32px)); min-height: 60vh; margin: 0 auto; padding: 28px 0 60px; color: #171717; font-family: 'Noto Serif Bengali', sans-serif; }
.topic-page__home { color: #666; font-size: 14px; text-decoration: none; }
.topic-page__layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 28px; align-items: start; margin-top: 18px; }
.topic-page__main { min-width: 0; }
.topic-page h1 { margin: 0 0 16px; padding: 0 0 14px; border-bottom: 1px solid #ddd; color: #c00; font-size: 30px; line-height: 1.4; }
.topic-page__count { margin: 0 0 14px; color: #777; font-size: 13px; }
.topic-page__story { display: grid; grid-template-columns: minmax(0, 1fr) minmax(160px, 32%); gap: 16px; align-items: start; padding: 14px 0; border-bottom: 1px solid #ddd; }
.topic-page__copy { min-width: 0; }
.topic-page__category { margin: 0 0 4px; color: #c00; font-size: 13px; }
.topic-page__story h2 { margin: 0; font-size: 18px; line-height: 1.5; }
.topic-page__story h2 a { color: inherit; text-decoration: none; }
.topic-page__story h2 a:hover { color: #bd3131; }
.topic-page__summary { margin: 7px 0; color: #555; font-size: 14px; line-height: 1.6; }
.topic-page__story time { color: #777; font-size: 12px; }
.topic-page__image { display: block; aspect-ratio: 1.5; overflow: hidden; background: #eee; }
.topic-page__image img { display: block; width: 100%; height: 100%; object-fit: cover; }
.topic-page__message { padding: 24px 0; color: #555; }
.topic-page__more { display: block; margin: 26px auto 0; padding: 10px 24px; border: 1px solid #bd3131; border-radius: 3px; background: #bd3131; color: #fff; font: inherit; font-size: 15px; cursor: pointer; }
.topic-page__more:disabled { opacity: .65; cursor: default; }
@media (max-width: 760px) { .topic-page__layout { grid-template-columns: 1fr; } .topic-page__side { display: none; } }
@media (max-width: 480px) { .topic-page__story { grid-template-columns: minmax(0, 1fr) 120px; gap: 10px; } .topic-page__story h2 { font-size: 16px; } .topic-page__summary { font-size: 13px; } }
</style>
