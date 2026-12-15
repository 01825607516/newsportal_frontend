<template>
  <section id="bangladesh" class="pa-bd pa-anchor" aria-label="বাংলাদেশ">
    <h2 class="pa-bd__title"><a href="/bangladesh">বাংলাদেশ <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg></a></h2>
    <form class="pa-area-filter" @submit.prevent="searchBangladesh">
      <strong><span aria-hidden="true">◎</span> আমার এলাকার খবর</strong>
      <select v-model="homeArea.division" aria-label="বিভাগ" @change="homeArea.district = ''; homeArea.upazila = ''">
        <option value="">বিভাগ</option>
        <option v-for="division in areaDivisions" :key="division" :value="division">{{ division }}</option>
      </select>
      <select v-model="homeArea.district" aria-label="জেলা" :disabled="!homeDistricts.length" @change="homeArea.upazila = ''">
        <option value="">জেলা</option>
        <option v-for="district in homeDistricts" :key="district" :value="district">{{ district }}</option>
      </select>
      <select v-model="homeArea.upazila" aria-label="উপজেলা" :disabled="!homeUpazilas.length">
        <option value="">উপজেলা</option>
        <option v-for="upazila in homeUpazilas" :key="upazila" :value="upazila">{{ upazila }}</option>
      </select>
      <button type="submit" :disabled="areaSearching"><span aria-hidden="true">⌕</span> {{ areaSearching ? 'খোঁজা হচ্ছে…' : 'খুঁজুন' }}</button>
    </form>
    <p v-if="areaMessage" class="pa-area-filter__message" role="status">{{ areaMessage }}</p>
    <div class="pa-bd__grid">
      <article class="pa-bd__lead">
        <NuxtLink class="story-link pa-img-btn" :to="newsLink(bdLead)"><img v-backend-image :src="backendImageAtSize(bdLead.image, 1000)" :alt="bdLead.title"></NuxtLink>
        <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(bdLead)"><em v-if="bdLead.tag" class="pa-tag">{{ bdLead.tag }} <i>•</i> </em>{{ bdLead.title }}</NuxtLink></h3>
        <p>{{ bdLead.summary }}</p>
        <time>{{ bdLead.timeLabel }}</time>
      </article>

      <div class="pa-bd__mid">
        <article v-for="story in bdMid" :key="story.id" class="pa-bd__item">
          <NuxtLink class="story-link pa-img-btn pa-bd__item-img" :to="newsLink(story)"><img v-backend-image :src="backendImageAtSize(story.image, 300)" :alt="story.title"></NuxtLink>
          <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
          <p>{{ story.summary }}</p>
          <time>{{ story.timeLabel }}</time>
        </article>
      </div>

      <div class="pa-bd__right">
        <article v-for="story in bdRight" :key="story.id" class="pa-bd__small">
          <NuxtLink class="story-link pa-img-btn pa-bd__small-img" :to="newsLink(story)"><img v-backend-image :src="backendImageAtSize(story.image, 150)" :alt="story.title"></NuxtLink>
          <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)"><em v-if="story.tag" class="pa-tag">{{ story.tag }} <i>•</i> </em>{{ story.title }}</NuxtLink></h3>
          <time>{{ story.timeLabel }}</time>
        </article>
        <!-- তৃতীয় কলামের বিজ্ঞাপন (composables/useAds.js -> bangladeshRight) -->
        <AdSlot name="bangladeshRight" />
      </div>
    </div>
  </section>
</template>

<script setup>
import { PLACEHOLDER_DIVISIONS, PLACEHOLDER_DISTRICTS, PLACEHOLDER_UPAZILAS } from '~/data/areas'

const props = defineProps({
  bdLead: { type: Object, required: true },
  bdMid: { type: Array, default: () => [] },
  bdRight: { type: Array, default: () => [] },
  bdStories: { type: Array, default: () => [] }
})
const { backendImageAtSize } = useBackendImage()
const { categories } = useNewsFeed()

// আমার এলাকার খবর (বিভাগ/জেলা/উপজেলা)
//    expected: { divisions: string[], districts: { [বিভাগ]: string[] }, upazilas: { [জেলা]: string[] } }
//    connect: const { data: areaFromApi } = useFetch('/api/areas')   (tarpor data/areas.js delete koro)
const areaFromApi = ref(null)
const areaDivisions = computed(() => areaFromApi.value?.divisions ?? PLACEHOLDER_DIVISIONS)
const areaDistricts = computed(() => areaFromApi.value?.districts ?? PLACEHOLDER_DISTRICTS)
const areaUpazilas = computed(() => areaFromApi.value?.upazilas ?? PLACEHOLDER_UPAZILAS)

const homeArea = reactive({ division: '', district: '', upazila: '' })
const homeDistricts = computed(() => areaDistricts.value[homeArea.division] || [])
const homeUpazilas = computed(() => areaUpazilas.value[homeArea.district] || [])
const areaMessage = ref('')
const areaSearching = ref(false)
const bangladeshCategoryId = computed(() => {
  const roots = categories.value || []
  const score = (category) => {
    const names = [category.name, category.title, category.en_name, category.key_name].map((name) => String(name || '').toLocaleLowerCase())
    if (names.some((name) => /bangladesh|বাংলাদেশ/.test(name))) return 3
    if (names.some((name) => /national|জাতীয়|জাতীয়/.test(name))) return 2
    if (names.some((name) => /local|স্থানীয়|স্থানীয়/.test(name))) return 1
    return 0
  }
  return roots
    .map((category) => ({ category, score: score(category) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)[0]?.category?.id || ''
})
const searchBangladesh = async () => {
  const area = homeArea.upazila || homeArea.district || homeArea.division
  if (!area) {
    areaMessage.value = 'খবর খুঁজতে আগে বিভাগ, জেলা বা উপজেলা নির্বাচন করুন।'
    return
  }
  areaMessage.value = ''
  if (!bangladeshCategoryId.value) {
    areaMessage.value = 'বাংলাদেশ বিভাগের খবর খোঁজা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।'
    return
  }

  areaSearching.value = true
  try {
    const result = await $fetch('/api/search', {
      query: { q: area, category_id: String(bangladeshCategoryId.value), sort: 'newest', page: '1' }
    })
    const story = result?.data?.[0]
    if (story) {
      await navigateTo(newsLink(story))
      return
    }
    areaMessage.value = `${area} এলাকায় কোনো খবর পাওয়া যায়নি।`
  } catch {
    areaMessage.value = 'খবর খুঁজতে সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।'
  } finally {
    areaSearching.value = false
  }
}
</script>

<style>
.pa-homepage .pa-bd { margin-top: 28px; border-top: 3px solid #999; }
.pa-homepage .pa-area-filter { display: grid; grid-template-columns: minmax(150px, 1fr) repeat(3, minmax(110px, 1.15fr)) auto; gap: 12px; align-items: center; margin: 0 0 12px; padding: 14px 20px; background: #e5f2fd; }
.pa-homepage .pa-area-filter strong { display: flex; align-items: center; gap: 8px; color: #111; font-size: 15px; white-space: nowrap; }
.pa-homepage .pa-area-filter strong span { color: #e21b23; font-size: 20px; }
.pa-homepage .pa-area-filter select { width: 100%; min-width: 0; height: 40px; padding: 7px 10px; border: 1px solid #cad2d9; border-radius: 3px; background: #fff; color: #444; font: 14px 'Noto Serif Bengali', sans-serif; }
.pa-homepage .pa-area-filter select:disabled { color: #999; background: #f6f8fa; }
.pa-homepage .pa-area-filter button { height: 40px; padding: 0 18px; border: 0; border-radius: 3px; background: #0d4ca1; color: #fff; font: 15px 'Noto Serif Bengali', sans-serif; white-space: nowrap; cursor: pointer; }
.pa-homepage .pa-area-filter__message { margin: 8px 0 12px; color: #a12626; }
.pa-homepage .pa-bd__grid { display: grid; grid-template-columns: minmax(0, 35fr) minmax(0, 38fr) minmax(0, 25fr); margin-top: 16px; }
.pa-homepage .pa-bd__grid > * { min-width: 0; padding: 0 14px; }
.pa-homepage .pa-bd__grid > *:first-child { padding-left: 0; }
.pa-homepage .pa-bd__grid > *:last-child { padding-right: 0; }
.pa-homepage .pa-bd__grid > * + * { border-left: 2px solid #c4c4c4; }
.pa-homepage .pa-bd__lead .pa-img-btn img { height: auto; aspect-ratio: auto; object-fit: contain; }
.pa-homepage .pa-bd__lead h3 { margin-top: 8px; font-size: 20px; font-weight: 600; line-height: 1.45; }
.pa-homepage .pa-bd__lead p { margin-top: 8px; font-size: 13px; line-height: 1.65; }
.pa-homepage .pa-bd__item { display: block; padding: 0 0 16px; }
.pa-homepage .pa-bd__item + .pa-bd__item { padding-top: 16px; border-top: 2px solid #ddd; }
.pa-homepage .pa-bd__item-img { float: right; width: 300px; max-width: 60%; margin: 0 0 6px 12px; }
.pa-homepage .pa-bd__item-img img { height: auto; aspect-ratio: auto; object-fit: contain; }
.pa-homepage .pa-bd__item h3 { font-size: 16px; font-weight: 500; line-height: 1.5; }
.pa-homepage .pa-bd__item p { margin-top: 8px; font-size: 12px; line-height: 1.65; }
.pa-homepage .pa-bd__item p, .pa-homepage .pa-bd__item time { clear: none; }
.pa-homepage .pa-bd__item::after { display: block; clear: both; content: ''; }
.pa-homepage .pa-bd__item time, .pa-homepage .pa-bd__lead time { display: block; margin-top: 10px; }
.pa-homepage .pa-bd__small { display: block; padding: 0 0 14px; }
.pa-homepage .pa-bd__small + .pa-bd__small { padding-top: 14px; border-top: 2px solid #ddd; }
.pa-homepage .pa-bd__small-img { float: right; width: 150px; max-width: 55%; margin: 0 0 6px 10px; }
.pa-homepage .pa-bd__small-img img { height: auto; aspect-ratio: auto; object-fit: contain; }
.pa-homepage .pa-bd__small h3 { font-size: 15px; font-weight: 500; line-height: 1.5; }
.pa-homepage .pa-bd__small time { display: block; clear: both; margin-top: 8px; }
@media (max-width: 860px) {
  .pa-homepage .pa-bd__grid { display: block; }
  .pa-homepage .pa-area-filter { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 12px; }
  .pa-homepage .pa-area-filter strong { grid-column: 1 / -1; }
  .pa-homepage .pa-area-filter button { grid-column: 1 / -1; }
  .pa-homepage .pa-bd__grid > * { padding: 14px 0; border-left: 0 !important; }
  .pa-homepage .pa-bd__grid > * + * { border-top: 2px solid #c4c4c4; }
}
@media (max-width: 680px) {
  .pa-homepage .pa-area-filter { grid-template-columns: 1fr; gap: 8px; }
  .pa-homepage .pa-area-filter strong, .pa-homepage .pa-area-filter button { grid-column: auto; }
}
</style>
