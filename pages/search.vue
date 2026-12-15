<script setup lang="ts">
type SearchStory = {
  id: string
  title: string
  summary: string
  category: string
  categorySlug: string
  slug: string
  type: number
  image: string
  imageCaption: string
  publishedAt: string
  typeName: string
  reporter: string
}
type CategoryOption = { id: string | number; name?: string; title?: string; en_name?: string; children?: CategoryOption[] }

const route = useRoute()
const router = useRouter()
const { brandName } = useSiteSettings()
const { backendImageAtSize } = useBackendImage()
const queryText = ref(typeof route.query.q === 'string' ? route.query.q : '')
const date = ref(typeof route.query.date === 'string' ? route.query.date : '')
const datePicker = ref<HTMLInputElement | null>(null)
const reporterId = ref(typeof route.query.reporter_id === 'string' ? route.query.reporter_id : '')
const categoryId = ref(typeof route.query.category_id === 'string' ? route.query.category_id : '')
const typeId = ref(typeof route.query.type === 'string' ? route.query.type : '')
const sort = ref(typeof route.query.sort === 'string' ? route.query.sort : 'relevance')
const reporterSearch = ref('')
const reporterDropdownOpen = ref(false)
const options = ref<{ categories: CategoryOption[]; reporters: { id: string; name: string }[]; types: { id: string; name: string }[] }>({ categories: [], reporters: [], types: [] })
const stories = ref<SearchStory[]>([])
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const loading = ref(false)
const loadingMore = ref(false)
const failed = ref(false)
let activeRequest = 0

const categoryOptions = computed(() => {
  const flat: { id: string; label: string }[] = []
  const visit = (items: CategoryOption[], depth = 0) => {
    for (const item of items) {
      flat.push({ id: String(item.id), label: `${'— '.repeat(depth)}${item.name || item.title || item.en_name || 'বিভাগ'}` })
      if (item.children?.length) visit(item.children, depth + 1)
    }
  }
  visit(options.value.categories)
  return flat
})
const filteredReporters = computed(() => {
  const term = reporterSearch.value.trim().toLocaleLowerCase()
  return term
    ? options.value.reporters.filter((reporter) => reporter.name.toLocaleLowerCase().includes(term))
    : options.value.reporters
})
const selectedReporterName = computed(() => options.value.reporters.find((reporter) => reporter.id === reporterId.value)?.name || '')
const searchStoryLink = (story: SearchStory) => newsLink(story)
const localizedTypeName = (name: string) => ({
  video: 'ভিডিও',
  photo: 'ছবি',
  normal: 'সাধারণ'
}[name.trim().toLocaleLowerCase()] || name)

function queryParams(nextPage = 1) {
  return {
    q: queryText.value.trim(),
    date: date.value,
    reporter_id: reporterId.value,
    category_id: categoryId.value,
    type: typeId.value,
    sort: sort.value,
    page: String(nextPage)
  }
}

async function search(reset = true) {
  const requestId = ++activeRequest
  if (reset) {
    page.value = 1
    stories.value = []
    loading.value = true
  } else {
    loadingMore.value = true
  }
  failed.value = false

  const params = queryParams(reset ? 1 : page.value)
  const routeQuery = Object.fromEntries(Object.entries(params).filter(([key, value]) => key !== 'page' && value))
  await router.replace({ path: '/search', query: routeQuery })

  try {
    const response = await $fetch<{ data: SearchStory[]; meta: { total: number; lastPage: number } }>('/api/search', { query: params })
    if (requestId !== activeRequest) return
    stories.value = reset ? response.data : [...stories.value, ...response.data]
    total.value = response.meta.total
    lastPage.value = response.meta.lastPage
    page.value = reset ? 1 : page.value
  } catch {
    if (requestId === activeRequest) failed.value = true
  } finally {
    if (requestId === activeRequest) {
      loading.value = false
      loadingMore.value = false
    }
  }
}

function onSearch() {
  void search(true)
}

function onFilterChange() {
  void search(true)
}

function openDatePicker() {
  const input = datePicker.value
  if (!input) return
  try {
    if ('showPicker' in input && typeof input.showPicker === 'function') input.showPicker()
    else input.click()
  } catch {
    input.click()
  }
}

function clearDate() {
  date.value = ''
  onFilterChange()
}

function selectReporter(reporter?: { id: string; name: string }) {
  reporterId.value = reporter?.id || ''
  reporterSearch.value = reporter?.name || ''
  reporterDropdownOpen.value = false
  onFilterChange()
}

function closeReporterDropdown(event: FocusEvent) {
  const container = event.currentTarget as HTMLElement
  const next = event.relatedTarget as Node | null
  if (next && container.contains(next)) return
  reporterDropdownOpen.value = false
  reporterSearch.value = selectedReporterName.value
}

function selectFirstReporter() {
  const first = filteredReporters.value[0]
  if (first) selectReporter(first)
}

function onReporterFocus(event: FocusEvent) {
  reporterDropdownOpen.value = true
  ;(event.target as HTMLInputElement).select()
}

function cancelReporterSearch() {
  reporterDropdownOpen.value = false
  reporterSearch.value = selectedReporterName.value
}

function loadMore() {
  if (loadingMore.value || page.value >= lastPage.value) return
  page.value += 1
  void search(false)
}

onMounted(async () => {
  try {
    options.value = await $fetch('/api/search/options')
  } catch { /* Search itself remains usable if filter options cannot load. */ }
  await search(true)
})

useHead(() => ({
  title: `অনুসন্ধান${brandName.value ? ` | ${brandName.value}` : ''}`,
  htmlAttrs: { lang: 'bn' }
}))
</script>

<template>
  <main class="search-page">
    <h1>অনুসন্ধান</h1>

    <form class="search-form" role="search" @submit.prevent="onSearch">
      <label class="sr-only" for="news-search-query">যা খুঁজতে চান</label>
      <input id="news-search-query" v-model="queryText" type="search" maxlength="150" placeholder="যা খুঁজতে চান">
      <button type="submit" aria-label="খবর খুঁজুন" :disabled="loading">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16 16 5 5"/></svg>
      </button>
    </form>

    <div class="search-filters" aria-label="অনুসন্ধানের ফিল্টার">
      <div class="search-filter search-filter--date" :class="{ 'has-value': date }">
        <span class="sr-only">প্রকাশের তারিখ</span>
        <input ref="datePicker" v-model="date" class="search-date__input" type="date" aria-label="প্রকাশের তারিখ বাছাই করুন" @change="onFilterChange">
        <span class="search-filter__label">তারিখ</span>
        <span v-if="date" class="search-filter__value">{{ bnDigits(date) }}</span>
        <button class="search-date__button" type="button" aria-label="তারিখ দিয়ে খবর খুঁজুন" title="তারিখ বাছাই করুন" @click="openDatePicker">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
        </button>
        <button v-if="date" class="search-date__clear" type="button" aria-label="তারিখের filter সরান" title="তারিখ মুছুন" @click="clearDate">×</button>
      </div>
      <div class="search-filter search-filter--author" :class="{ 'has-value': reporterId }" @focusout="closeReporterDropdown">
        <span class="search-filter__label">লেখক</span>
        <div class="search-author">
          <input
            v-model="reporterSearch"
            type="search"
            role="combobox"
            aria-label="লেখক খুঁজুন"
            aria-autocomplete="list"
            aria-controls="search-author-options"
            :aria-expanded="reporterDropdownOpen"
            :placeholder="selectedReporterName || 'সব লেখক'"
            @focus="onReporterFocus"
            @keydown.enter.prevent="selectFirstReporter"
            @keydown.esc.prevent="cancelReporterSearch"
          >
          <button type="button" aria-label="লেখকের তালিকা খুলুন" :aria-expanded="reporterDropdownOpen" @mousedown.prevent @click="reporterDropdownOpen = !reporterDropdownOpen">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20.5v-1.2c0-2.6 2.2-4.3 7-4.3s7 1.7 7 4.3v1.2z"/></svg>
          </button>
          <div v-if="reporterDropdownOpen" id="search-author-options" class="search-author__options" role="listbox" aria-label="লেখক">
            <button type="button" role="option" :aria-selected="!reporterId" @mousedown.prevent="selectReporter()">সব লেখক</button>
            <button v-for="reporter in filteredReporters" :key="reporter.id" type="button" role="option" :aria-selected="reporterId === reporter.id" @mousedown.prevent="selectReporter(reporter)">{{ reporter.name }}</button>
            <p v-if="!filteredReporters.length" class="search-author__empty">এই নামে কোনো লেখক নেই</p>
          </div>
        </div>
      </div>
      <label class="search-filter search-filter--select" :class="{ 'has-value': categoryId }">
        <span class="search-filter__label">সেকশন</span>
        <select v-model="categoryId" aria-label="সেকশন বাছাই করুন" @change="onFilterChange">
          <option value="">সব সেকশন</option>
          <option v-for="category in categoryOptions" :key="category.id" :value="category.id">{{ category.label }}</option>
        </select>
      </label>
      <label class="search-filter search-filter--select" :class="{ 'has-value': typeId }">
        <span class="search-filter__label">ধরন</span>
        <select v-model="typeId" aria-label="খবরের ধরন বাছাই করুন" @change="onFilterChange">
          <option value="">সব ধরন</option>
          <option v-for="type in options.types" :key="type.id" :value="type.id">{{ localizedTypeName(type.name) }}</option>
        </select>
      </label>
    </div>

    <div class="search-results-head">
      <p>প্রাপ্ত ফলাফল : <strong>{{ bnDigits(total) }}</strong></p>
      <label class="search-sort">সাজানো
        <select v-model="sort" aria-label="ফলাফল সাজান" @change="onFilterChange">
          <option value="relevance">প্রাসঙ্গিক</option>
          <option value="newest">নতুন থেকে পুরোনো</option>
          <option value="oldest">পুরোনো থেকে নতুন</option>
        </select>
      </label>
    </div>

    <div class="search-content">
      <section class="search-list" aria-label="অনুসন্ধানের ফলাফল" aria-live="polite">
        <div v-if="loading && !stories.length" class="search-message" role="status" aria-label="খবর খোঁজা হচ্ছে">
          <LoadingSpinner label="খবর খোঁজা হচ্ছে" />
        </div>
        <div v-else-if="failed" class="search-message" role="alert">
          <span class="search-message__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 8v5m0 4h.01M10.3 3.9 1.9 18.5A1.7 1.7 0 0 0 3.4 21h17.2a1.7 1.7 0 0 0 1.5-2.5L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg></span>
          <h2>খবর খোঁজা যাচ্ছে না</h2>
          <p>সংযোগে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>
          <button type="button" @click="onSearch">আবার চেষ্টা করুন</button>
        </div>
        <div v-else-if="!stories.length" class="search-message">
          <span class="search-message__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16 16 5 5"/></svg></span>
          <h2>কোনো খবর পাওয়া যায়নি</h2>
          <p>অন্য শব্দ বা ফিল্টার দিয়ে আবার খুঁজে দেখুন।</p>
        </div>

        <div v-if="stories.length" class="search-story-list">
          <div v-for="story in stories" :key="story.id" class="search-story">
            <NuxtLink v-if="story.image" class="search-story__image" :to="searchStoryLink(story)">
              <img v-backend-image :src="backendImageAtSize(story.image, 500)" :alt="story.imageCaption || story.title" loading="lazy">
            </NuxtLink>
            <div class="search-story__body">
              <p v-if="story.category" class="search-story__category">{{ story.category }}</p>
              <h2><NuxtLink :to="searchStoryLink(story)">{{ story.title }}</NuxtLink></h2>
              <p v-if="story.summary" class="search-story__summary">{{ story.summary }}</p>
              <div class="search-story__meta">
                <span v-if="story.reporter">{{ story.reporter }}</span>
                <time v-if="story.publishedAt">{{ story.publishedAt }}</time>
              </div>
            </div>
          </div>
        </div>

        <button v-if="stories.length && page < lastPage" class="search-more" type="button" :disabled="loadingMore" @click="loadMore">
          <LoadingSpinner v-if="loadingMore" size="small" label="আরও খবর লোড হচ্ছে" />
          <template v-else>আরও খবর দেখুন</template>
        </button>
      </section>
    </div>
  </main>
</template>

<style scoped>
.search-page { width: min(1240px, calc(100% - 32px)); min-height: 65vh; margin: 0 auto; padding: 32px 0 64px; color: #202124; font-family: 'Noto Serif Bengali', sans-serif; }
.search-page h1 { margin: 0 0 22px; font-size: clamp(28px, 2.8vw, 36px); font-weight: 700; line-height: 1.3; }
.search-form { position: relative; display: flex; width: calc(100% - 308px); min-height: 54px; margin: 0 0 18px; }
.search-form input { box-sizing: border-box; width: 100%; min-width: 0; padding: 0 72px 0 18px; border: 2px solid #9b9b9b; border-radius: 8px; background: #fff; color: #222; font: inherit; font-size: 18px; transition: border-color .18s, box-shadow .18s; }
.search-form input::placeholder { color: #666; }
.search-form input:focus { border-color: #0b6fe8; outline: 0; box-shadow: 0 0 0 3px #0b6fe826; }
.search-form button { position: absolute; top: 5px; right: 5px; display: grid; width: 44px; height: 44px; place-items: center; border: 0; border-radius: 5px; background: #0b6fe8; color: #fff; cursor: pointer; transition: background .18s; }
.search-form button:hover { background: #0958c2; }
.search-form button:disabled { opacity: .65; cursor: wait; }
.search-form button svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2.3; stroke-linecap: round; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; clip-path: inset(50%); }
.search-filters { display: grid; width: calc(100% - 308px); grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 20px; }
.search-filter { position: relative; box-sizing: border-box; display: block; min-width: 0; height: 48px; border-bottom: 2px solid #555; border-radius: 4px 4px 0 0; background: #f5f5f5; transition: background .18s, border-color .18s, box-shadow .18s; }
.search-filter:focus-within { border-bottom-color: #0b6fe8; background: #e5f1fd; box-shadow: inset 0 -1px 0 #0b6fe8; }
.search-filter--author { z-index: 1; }
.search-filter--author:focus-within { z-index: 5; }
.search-filter__label { position: absolute; top: 50%; left: 12px; right: 36px; overflow: hidden; color: #555; font-size: 13px; line-height: 1.3; text-overflow: ellipsis; white-space: nowrap; transform: translateY(-50%); transition: top .15s, font-size .15s, transform .15s, color .15s; pointer-events: none; }
.search-filter.has-value .search-filter__label, .search-filter:focus-within .search-filter__label { top: 8px; font-size: 12px; transform: none; }
.search-filter:focus-within .search-filter__label { color: #0b6fe8; }
.search-filter select, .search-filter input { box-sizing: border-box; width: 100%; min-width: 0; height: 100%; padding: 18px 36px 0 12px; border: 0; outline: 0; background: transparent; color: #292929; font: inherit; font-size: 13px; font-weight: 400; }
.search-filter option { color: #222; }
.search-filter--select select { position: absolute; inset: 0; appearance: none; cursor: pointer; }
.search-filter--select::after { position: absolute; top: 50%; right: 18px; width: 0; height: 0; border-top: 5px solid #555; border-right: 5px solid transparent; border-left: 5px solid transparent; content: ''; pointer-events: none; transform: translateY(-50%); }
.search-filter--select:not(.has-value):not(:focus-within) select { color: transparent; }
.search-filter--author:not(.has-value):not(:focus-within) input::placeholder { color: transparent; }
.search-filter--author input::-webkit-search-cancel-button { display: none; }
.search-filter--date .search-filter__value { position: absolute; bottom: 7px; left: 12px; right: 36px; overflow: hidden; color: #292929; font-size: 13px; line-height: 1.3; text-overflow: ellipsis; white-space: nowrap; pointer-events: none; }
.search-date__input { position: absolute; bottom: 0; left: 0; width: 1px !important; height: 1px !important; overflow: hidden; padding: 0 !important; opacity: 0; pointer-events: none; }
.search-date__button { position: absolute; inset: 0; display: flex; align-items: center; justify-content: flex-end; padding: 0 16px 0 0; border: 0; border-radius: 4px 4px 0 0; background: transparent; color: #555; cursor: pointer; }
.search-date__button svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.search-date__clear { position: absolute; z-index: 2; top: 50%; right: 46px; display: grid; width: 26px; height: 26px; place-items: center; padding: 0; transform: translateY(-50%); border: 0; border-radius: 50%; background: transparent; color: #666; font: 20px/1 Arial, sans-serif; cursor: pointer; }
.search-date__clear:hover { background: #0000000f; }
.search-author { position: absolute; inset: 0; }
.search-author > button { position: absolute; top: 50%; right: 10px; display: grid; width: 34px; height: 34px; place-items: center; padding: 0; transform: translateY(-50%); border: 0; border-radius: 50%; background: transparent; color: #555; cursor: pointer; }
.search-author > button svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.search-author__options { position: absolute; z-index: 20; top: calc(100% + 6px); right: 0; left: 0; max-height: 260px; overflow-y: auto; padding: 5px; border: 1px solid #e1e1e1; border-radius: 6px; background: #fff; box-shadow: 0 8px 24px #00000020; }
.search-author__options button { display: block; width: 100%; padding: 9px 10px; border: 0; border-radius: 4px; background: transparent; color: #333; font: inherit; font-size: 14px; text-align: left; cursor: pointer; }
.search-author__options button:hover, .search-author__options button[aria-selected="true"] { background: #e5f1fd; color: #0958c2; }
.search-author__empty { margin: 0; padding: 10px; color: #777; font-size: 13px; }
.search-results-head { display: grid; width: calc(100% - 308px); min-height: 56px; grid-template-columns: repeat(4, minmax(0, 1fr)); align-items: center; gap: 14px; margin-top: 7px; padding: 9px 0; border-bottom: 1px solid #d8d8d8; }
.search-results-head p { margin: 0; color: #111; font-size: 15px; font-weight: 700; }
.search-results-head strong { color: inherit; font-size: inherit; }
.search-sort { display: flex; grid-column: 4; align-items: center; gap: 8px; color: #111; font-size: 15px; font-weight: 700; }
.search-sort select { flex: 1; min-width: 0; padding: 9px 30px 9px 10px; border: 1px solid #d0d0d0; border-radius: 6px; background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='5'%3E%3Cpath d='M0 0h10L5 5z' fill='%23555'/%3E%3C/svg%3E") no-repeat right 10px center; color: #222; font: inherit; font-size: 14px; font-weight: 400; appearance: none; cursor: pointer; }
.search-sort select:focus { border-color: #0b6fe8; outline: 2px solid #0b6fe826; }
.search-content { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 28px; align-items: start; }
.search-list { min-width: 0; }
.search-story-list { display: flex; flex-direction: column; }
.search-story { display: grid; grid-template-columns: minmax(220px, 36%) minmax(0, 1fr); gap: 19px; padding: 21px 0; border-bottom: 1px solid #e4e4e4; }
.search-story__image { display: block; overflow: hidden; aspect-ratio: 1.55; border-radius: 4px; background: #eee; }
.search-story__image img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .25s; }
.search-story__image:hover img { transform: scale(1.035); }
.search-story__body { min-width: 0; }
.search-story__category { margin: 0 0 5px; color: #bd3131; font-size: 13px; }
.search-story h2 { margin: 0; font-size: clamp(18px, 1.7vw, 22px); line-height: 1.45; }
.search-story h2 a { color: inherit; text-decoration: none; }
.search-story h2 a:hover { color: #bd3131; }
.search-story__summary { margin: 7px 0; color: #626262; font-size: 14px; line-height: 1.6; }
.search-story__meta { display: flex; flex-wrap: wrap; gap: 5px 13px; color: #888; font-size: 12px; }
.search-message { display: flex; min-height: 230px; flex-direction: column; align-items: center; justify-content: center; margin-top: 20px; padding: 28px 18px; border: 1px solid #eee; border-radius: 8px; background: #fcfcfc; color: #626262; text-align: center; }
.search-message__icon { display: grid; width: 52px; height: 52px; place-items: center; margin-bottom: 12px; border-radius: 50%; background: #f8eded; color: #bd3131; }
.search-message__icon svg { width: 25px; height: 25px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.search-message h2 { margin: 0 0 5px; color: #292929; font-size: 19px; }
.search-message p { margin: 0; font-size: 14px; }
.search-message button { margin-top: 15px; padding: 8px 15px; border: 1px solid #bd3131; border-radius: 4px; background: #fff; color: #bd3131; font: inherit; cursor: pointer; }
.search-message button:hover { background: #bd3131; color: #fff; }
.search-more { display: block; margin: 24px auto 0; padding: 9px 24px; border: 1px solid #bd3131; border-radius: 4px; background: #bd3131; color: #fff; font: inherit; cursor: pointer; transition: background .18s; }
.search-more:hover { background: #a52626; }
.search-more:disabled { opacity: .65; cursor: wait; }
@media (max-width: 900px) { .search-form, .search-filters, .search-results-head { width: 100%; } .search-content { grid-template-columns: 1fr; } }
@media (max-width: 650px) { .search-page { width: calc(100% - 30px); padding-top: 24px; } .search-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-bottom: 19px; } .search-filter { height: 48px; } .search-filter__label, .search-filter--date .search-filter__value { left: 12px; right: 38px; } .search-filter select, .search-filter input { padding: 18px 38px 0 12px; } .search-story { grid-template-columns: 38% minmax(0, 1fr); gap: 12px; padding: 15px 0; } .search-story h2 { font-size: 17px; } .search-story__summary { display: -webkit-box; overflow: hidden; -webkit-line-clamp: 3; -webkit-box-orient: vertical; font-size: 13px; } .search-results-head { align-items: flex-start; flex-direction: column; gap: 9px; padding: 11px 0; } .search-sort { width: 100%; justify-content: space-between; } .search-sort select { flex: 1; min-width: 0; } .search-message { min-height: 190px; } }
@media (max-width: 400px) { .search-form { min-height: 54px; } .search-form input { padding-left: 12px; font-size: 16px; } .search-form button { top: 5px; right: 5px; width: 48px; height: 40px; } .search-story { grid-template-columns: 1fr; } .search-story__image { aspect-ratio: 1.7; } }
</style>
