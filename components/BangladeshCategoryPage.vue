<template>
  <main class="bc-page">
    <div class="bc-container">
      <header class="bc-heading">
        <NuxtLink to="/bangladesh" class="bc-breadcrumb">বাংলাদেশ</NuxtLink>
        <h1>{{ category.label }}</h1>
        <nav class="bc-topics" aria-label="বাংলাদেশের বিষয়">
          <NuxtLink v-for="item in categoryLinks" :key="item.slug" :to="`/bangladesh/${item.slug}`" :class="{ 'is-active': item.slug === categorySlug }">{{ item.label }}</NuxtLink>
        </nav>
      </header>

      <section class="bc-layout">
        <div class="bc-main">
          <p v-if="!ready && !error" class="bc-empty"><LoadingSpinner label="খবর লোড হচ্ছে" /></p>
          <p v-else-if="error && !stories.length" class="bc-empty">খবর লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।</p>
          <div v-if="stories[0]" class="bc-lead-row">
            <article class="bc-lead" v-if="stories[0]">
              <button type="button" class="bc-lead__image" @click="openNews(stories[0])">
                <img v-backend-image :src="stories[0].image" :alt="stories[0].title">
                <span></span>
                <strong>{{ stories[0].title }}</strong>
                <time>{{ stories[0].timeLabel }}</time>
              </button>
            </article>
            <article class="bc-feature" v-if="stories[1]">
              <button type="button" class="bc-feature__image" @click="openNews(stories[1])"><img v-backend-image :src="stories[1].image" :alt="stories[1].title"></button>
              <h2><button class="bc-link" type="button" @click="openNews(stories[1])">{{ stories[1].title }}</button></h2>
              <p>{{ stories[1].summary }}</p>
              <time>{{ stories[1].timeLabel }}</time>
            </article>
          </div>

          <div v-if="stories.length > 2" class="bc-top-cards">
            <article v-for="story in stories.slice(2, 5)" :key="story.id" class="bc-top-card">
              <button type="button" class="bc-top-card__image" @click="openNews(story)"><img v-backend-image :src="story.image" :alt="story.title"></button>
              <h2><button class="bc-link" type="button" @click="openNews(story)">{{ story.title }}</button></h2>
              <p>{{ story.summary }}</p>
              <time>{{ story.timeLabel }}</time>
            </article>
          </div>
        </div>

        <aside class="bc-sidebar">
          <div class="bc-tabs">
            <div class="bc-tabs__head" role="tablist" aria-label="জনপ্রিয় খবর">
              <button v-for="tab in Object.keys(sideLists)" :key="tab" type="button" role="tab" :aria-selected="activeTab === tab" :class="{ 'is-active': activeTab === tab }" @click="activeTab = tab">{{ tab }}</button>
            </div>
            <ol>
              <li v-for="(story, index) in sideLists[activeTab]" :key="story.id">
                <span>{{ bn(index + 1) }}</span>
                <button type="button" class="bc-link" @click="openNews(story)">{{ story.title }}</button>
              </li>
            </ol>
          </div>

          <form class="bc-area" @submit.prevent="applyAreaFilter">
            <h2>আমার এলাকার খবর</h2>
            <select v-model="area.division" aria-label="বিভাগ" @change="area.district = ''; area.upazila = ''">
              <option value="">বিভাগ</option><option v-for="item in divisions" :key="item" :value="item">{{ item }}</option>
            </select>
            <select v-model="area.district" aria-label="জেলা" :disabled="!districtOptions.length" @change="area.upazila = ''">
              <option value="">জেলা</option><option v-for="item in districtOptions" :key="item" :value="item">{{ item }}</option>
            </select>
            <select v-model="area.upazila" aria-label="উপজেলা" :disabled="!upazilaOptions.length">
              <option value="">উপজেলা</option><option v-for="item in upazilaOptions" :key="item" :value="item">{{ item }}</option>
            </select>
            <input v-model="area.query" type="search" placeholder="খবর খুঁজুন" aria-label="খবর খুঁজুন">
            <button type="submit">⌕ খুঁজুন</button>
            <button v-if="hasAreaFilter" type="button" class="bc-area__clear" @click="clearAreaFilter">সব খবর</button>
          </form>
        </aside>
      </section>

      <section class="bc-feed" aria-label="এই বিভাগের সব খবর">
        <h2>আরও - {{ category.label }}</h2>
        <article v-for="story in visibleStories" :key="story.id" class="bc-feed__item">
          <div>
            <h3><button type="button" class="bc-link" @click="openNews(story)">{{ story.title }}</button></h3>
            <p>{{ story.summary }}</p>
            <time>{{ story.timeLabel }}</time>
          </div>
          <button type="button" class="bc-feed__image" @click="openNews(story)"><img v-backend-image :src="story.image" :alt="story.title"></button>
        </article>
        <p v-if="!visibleStories.length" class="bc-empty">এই খোঁজে কোনো খবর পাওয়া যায়নি।</p>
        <button v-if="visibleCount < filteredStories.length" type="button" class="bc-more" @click="visibleCount += 5">আরও</button>
      </section>
    </div>

    <footer v-if="brandName" class="bc-footer"><div><NuxtLink to="/" class="bc-footer__brand"><span></span><strong>{{ site.portal_link || brandName }}</strong></NuxtLink><p>{{ site.footer_copyright_bn || brandName }}<template v-if="site.editor_info_bn"> | {{ site.editor_info_bn }}</template></p></div></footer>
  </main>
</template>

<script setup>
const props = defineProps({ categorySlug: { type: String, required: true } })
const categoryLinks = [
  { label: 'রাজধানী', slug: 'capital' }, { label: 'জেলা', slug: 'district' },
  { label: 'করোনাভাইরাস', slug: 'coronavirus' }, { label: 'অপরাধ', slug: 'crime' }, { label: 'পরিবেশ', slug: 'environment' }
]
const categoryMap = {
  capital: { label: 'রাজধানী', category: 'রাজধানী' },
  district: { label: 'জেলা', category: 'জেলা' },
  coronavirus: { label: 'করোনাভাইরাস', category: 'করোনাভাইরাস' },
  crime: { label: 'অপরাধ', category: 'অপরাধ' },
  environment: { label: 'পরিবেশ', category: 'পরিবেশ' }
}
const category = computed(() => categoryMap[props.categorySlug] || categoryMap.district)
const { stories: backendStories, categoryMatches, ready, error } = useNewsFeed()
const { settings: site, brandName } = useSiteSettings()
const categoryPatterns = {
  capital: /dhaka|capital|ঢাকা|রাজধানী/i,
  district: /district|জেলা/i,
  coronavirus: /coronavirus|covid|করোনা/i,
  crime: /crime|অপরাধ/i,
  environment: /environment|পরিবেশ/i
}
// Real backend stories only. Before the first response arrives this is simply empty
// (no mock fallback), and once loaded the matching category - or the latest news - is shown.
const stories = computed(() => {
  if (!backendStories.value.length) return []
  const matching = backendStories.value.filter((story) => categoryMatches(story, categoryPatterns[props.categorySlug] || /district|জেলা/i))
  return matching.length ? matching : backendStories.value.slice(0, 20)
})
const feedStories = computed(() => stories.value.slice(5))
const activeTab = ref('নির্বাচিত')
const sideLists = computed(() => ({
  'নির্বাচিত': stories.value.slice(0, 5),
  'পঠিত': [...stories.value].reverse().slice(0, 5)
}))
const divisions = ['ঢাকা', 'চট্টগ্রাম', 'রাজশাহী', 'খুলনা', 'বরিশাল', 'সিলেট', 'রংপুর', 'ময়মনসিংহ']
const districts = { ঢাকা: ['ঢাকা', 'গাজীপুর', 'নারায়ণগঞ্জ', 'মুন্সিগঞ্জ'], চট্টগ্রাম: ['চট্টগ্রাম', 'কক্সবাজার'], রাজশাহী: ['রাজশাহী', 'পাবনা'], খুলনা: ['খুলনা', 'যশোর'], বরিশাল: ['বরিশাল'], সিলেট: ['সিলেট'], রংপুর: ['রংপুর', 'পঞ্চগড়'], ময়মনসিংহ: ['ময়মনসিংহ', 'নেত্রকোনা'] }
const upazilas = { ঢাকা: ['সাভার', 'কেরানীগঞ্জ'], গাজীপুর: ['শ্রীপুর', 'কালিয়াকৈর'], পাবনা: ['ঈশ্বরদী', 'চাটমোহর'], কক্সবাজার: ['উখিয়া', 'টেকনাফ'], নেত্রকোনা: ['কেন্দুয়া', 'দুর্গাপুর'] }
const area = reactive({ division: '', district: '', upazila: '', query: '' })
const districtOptions = computed(() => districts[area.division] || [])
const upazilaOptions = computed(() => upazilas[area.district] || [])
const hasAreaFilter = computed(() => Boolean(area.division || area.district || area.upazila || area.query))
const filteredStories = computed(() => feedStories.value.filter((item) => {
  const text = `${item.title} ${item.summary} ${item.district || ''} ${item.upazila || ''}`.toLocaleLowerCase()
  const includesArea = (value) => !value || item.division === value || item.district === value || item.upazila === value || text.includes(value.toLocaleLowerCase())
  return includesArea(area.division)
    && includesArea(area.district)
    && includesArea(area.upazila)
    && (!area.query || text.includes(area.query.trim().toLocaleLowerCase()))
}))
const visibleCount = ref(5)
const visibleStories = computed(() => filteredStories.value.slice(0, visibleCount.value))
const applyAreaFilter = () => { visibleCount.value = 5 }
const clearAreaFilter = () => { Object.assign(area, { division: '', district: '', upazila: '', query: '' }); visibleCount.value = 5 }
const bn = (value) => String(value).replace(/\d/g, (digit) => '০১২৩৪৫৬৭৮৯'[digit])
const openNews = (item) => navigateTo({ path: '/news', query: { id: item.id, title: item.title, summary: item.summary, category: item.category, image: item.image, imageCaption: item.imageCaption, timeLabel: item.timeLabel } })

watch(() => props.categorySlug, () => { visibleCount.value = 5; clearAreaFilter() })
useHead(() => ({ title: `${category.value.label} সংবাদ${brandName.value ? ' | ' + brandName.value : ''}`, htmlAttrs: { lang: 'bn' } }))
</script>

<style scoped>
.bc-page { min-height: 100vh; padding: 24px 0 0; color: #111; background: #fff; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.bc-container { width: min(1024px, calc(100% - 36px)); margin: 0 auto; }
.bc-heading { margin-bottom: 16px; }
.bc-breadcrumb { display: inline-block; margin-bottom: 4px; color: #555; font-size: 13px; text-decoration: none; }
.bc-heading h1 { margin: 0 0 12px; color: #e21b23; font-size: 30px; font-weight: 700; line-height: 1.4; }
.bc-topics { display: flex; gap: 12px; align-items: center; font-size: 14px; }
.bc-topics a { color: #333; text-decoration: none; }
.bc-topics a + a::before { margin-right: 12px; color: #1685d1; content: '•'; }
.bc-topics a.is-active, .bc-topics a:hover { color: #d71920; }
.bc-layout { display: grid; grid-template-columns: minmax(0, 3fr) minmax(220px, .95fr); gap: 18px; align-items: start; }
.bc-main, .bc-sidebar { min-width: 0; }
.bc-lead-row { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, .9fr); gap: 12px; padding-bottom: 12px; border-bottom: 2px solid #aaa; }
.bc-lead__image { position: relative; display: block; width: 100%; aspect-ratio: 1.5; padding: 0; overflow: hidden; border: 0; background: #eee; color: #fff; text-align: left; cursor: pointer; }
.bc-lead__image img { display: block; width: 100%; height: 100%; object-fit: cover; }
.bc-lead__image > span { position: absolute; inset: 42% 0 0; background: linear-gradient(transparent, rgba(0,0,0,.9)); }
.bc-lead__image strong { position: absolute; right: 12px; bottom: 34px; left: 12px; font-size: 20px; line-height: 1.45; }
.bc-lead__image time { position: absolute; bottom: 10px; left: 12px; color: #ddd; font-size: 11px; }
.bc-feature__image, .bc-top-card__image, .bc-feed__image { display: block; width: 100%; padding: 0; overflow: hidden; border: 0; background: #eee; cursor: pointer; }
.bc-feature__image { aspect-ratio: 1.5; }
.bc-feature__image img, .bc-top-card__image img, .bc-feed__image img { display: block; width: 100%; height: 100%; object-fit: cover; }
.bc-feature h2 { margin: 6px 0; font-size: 15px; font-weight: 600; line-height: 1.5; }
.bc-feature p, .bc-top-card p { margin: 5px 0; color: #555; font-size: 12px; line-height: 1.6; }
.bc-page time { color: #888; font-size: 11px; }
.bc-top-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 12px; border-bottom: 2px solid #aaa; }
.bc-top-card { min-width: 0; padding: 0 10px 12px; border-right: 1px solid #ddd; }
.bc-top-card:first-child { padding-left: 0; }
.bc-top-card:last-child { padding-right: 0; border-right: 0; }
.bc-top-card__image { aspect-ratio: 1.5; }
.bc-top-card h2 { margin: 6px 0 4px; font-size: 15px; font-weight: 600; line-height: 1.5; }
.bc-link { display: block; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.bc-link:hover { color: #b5262d; }
.bc-tabs__head { display: flex; border-top: 2px solid #999; border-bottom: 2px solid #999; }
.bc-tabs__head button { position: relative; min-width: 72px; padding: 8px 10px; border: 0; background: transparent; color: #222; font: 15px Shurjo, 'Noto Sans Bengali', sans-serif; cursor: pointer; }
.bc-tabs__head button.is-active::after { position: absolute; right: 0; bottom: -2px; left: 0; height: 3px; background: #e21b23; content: ''; }
.bc-tabs ol { margin: 0; padding: 0; list-style: none; }
.bc-tabs li { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 8px; padding: 9px 0; border-bottom: 1px solid #ddd; }
.bc-tabs li > span { color: #999; font-size: 21px; }
.bc-tabs li .bc-link { font-size: 13px; font-weight: 600; line-height: 1.45; }
.bc-area { display: grid; gap: 9px; margin-top: 18px; padding-top: 12px; border-top: 2px solid #ddd; }
.bc-area h2 { margin: 0 0 2px; color: #0875ce; font-size: 16px; font-weight: 600; }
.bc-area select, .bc-area input { width: 100%; min-width: 0; min-height: 38px; padding: 7px 9px; border: 1px solid #d6d6d6; border-radius: 2px; background: white; color: #333; font: 13px Shurjo, 'Noto Sans Bengali', sans-serif; }
.bc-area select:disabled { color: #999; background: #f7f7f7; }
.bc-area > button[type='submit'], .bc-more { min-height: 38px; padding: 7px 14px; border: 0; border-radius: 3px; background: #0875e1; color: white; font: 15px Shurjo, 'Noto Sans Bengali', sans-serif; cursor: pointer; }
.bc-area .bc-area__clear { min-height: 28px; border: 0; background: transparent; color: #1674c8; font: 13px Shurjo, 'Noto Sans Bengali', sans-serif; cursor: pointer; }
.bc-feed { width: min(580px, 100%); margin: 22px auto 54px; }
.bc-feed > h2 { margin: 0; padding: 9px 0; border-top: 2px solid #aaa; color: #555; font-size: 17px; font-weight: 500; }
.bc-feed__item { display: grid; grid-template-columns: minmax(0, 1fr) 180px; gap: 14px; align-items: start; padding: 12px 0; border-top: 2px solid #ddd; }
.bc-feed__item h3 { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.5; }
.bc-feed__item p { margin: 7px 0; color: #555; font-size: 12px; line-height: 1.6; }
.bc-feed__image { aspect-ratio: 1.5; }
.bc-empty { padding: 20px 0; color: #777; }
.bc-more { display: block; min-width: 96px; margin: 16px auto 0; border-radius: 24px; }
.bc-footer { border-top: 2px solid #ddd; }
.bc-footer > div { width: min(1024px, calc(100% - 36px)); margin: 0 auto; padding: 26px 0 18px; }
.bc-footer__brand { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 22px; color: #222; font: 700 20px Arial, sans-serif; text-decoration: none; }
.bc-footer__brand span { width: 15px; height: 15px; border-radius: 50%; background: #ed1c24; }
.bc-footer p { margin: 0; padding-top: 12px; border-top: 2px solid #ddd; color: #777; font-size: 12px; text-align: center; }
@media (max-width: 760px) {
  .bc-layout { grid-template-columns: 1fr; }
  .bc-sidebar { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
  .bc-area { margin-top: 0; }
}
@media (max-width: 540px) {
  .bc-container, .bc-footer > div { width: calc(100% - 24px); }
  .bc-topics { flex-wrap: wrap; gap: 8px; }
  .bc-topics a + a::before { margin-right: 8px; }
  .bc-lead-row { grid-template-columns: 1fr; }
  .bc-feature { display: grid; grid-template-columns: 110px minmax(0, 1fr); gap: 4px 10px; }
  .bc-feature__image { grid-row: span 3; }
  .bc-feature h2 { margin-top: 0; }
  .bc-feature p { display: none; }
  .bc-top-cards { grid-template-columns: 1fr; }
  .bc-top-card { padding: 12px 0; border-right: 0; border-bottom: 1px solid #ddd; }
  .bc-top-card__image { width: min(100%, 330px); }
  .bc-sidebar { grid-template-columns: 1fr; }
  .bc-feed__item { grid-template-columns: minmax(0, 1fr) 112px; gap: 10px; }
}
</style>
