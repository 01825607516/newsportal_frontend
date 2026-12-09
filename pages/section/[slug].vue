<template>
  <main class="section-page" :class="{ 'section-page--world': slug === 'world' }">
    <!-- সব মেনুর পেজ একই লেআউট (components/news/SectionLayout.vue), প্রথম আলোর মতো -->
    <SectionLayout
      v-if="isKnown"
      :key="`${slug}-${activeSub?.id || ''}`"
      :title="section.label"
      :sub-links="subLinks"
      :world-style="slug === 'world'"
      :show-area="slug === 'bangladesh'"
      :more-heading="isLatest ? '' : `আরও - ${activeSub?.label || section.label}`"
      :stories="sectionStories"
      :latest="sideLatest"
      :pending="pending"
      :ready="ready"
      :more-step="slug === 'bangladesh' ? 5 : 10"
      :can-load-more="hasMoreExtra"
      :loading-more="loadingMore"
      @load-more="loadMoreStories"
    />
    <div v-else class="section-missing">
      <p>এই বিভাগটি খুঁজে পাওয়া যায়নি।</p>
      <NuxtLink to="/">প্রথম পাতায় ফিরে যান</NuxtLink>
    </div>

  </main>
</template>

<script setup>
import { SECTIONS, LATEST_LIMIT } from '~/data/sections'

const route = useRoute()
const { stories, categories, categoryMatches, pending, ready, latestStories } = useNewsFeed()
// সাইডবারে সব category-র সর্বশেষ ৫টি খবর
const sideLatest = computed(() => latestStories(LATEST_LIMIT))
const menu = useMenu(categories)

const slug = computed(() => String(route.params.slug))
const isLatest = computed(() => slug.value === 'latest')
const emptyMenuItem = { slug: '', label: '', categoryId: null, categoryIds: [], children: [] }
const current = computed(() => menu.value.find((item) => item.slug === slug.value) || emptyMenuItem)
const isKnown = computed(() => slug.value === 'latest' || slug.value === 'video' || Boolean(current.value.categoryId))
const section = computed(() => SECTIONS[slug.value] || { label: current.value.label, pattern: null })

// URL-e ?sub=<id> thakle oi sub-category-r khobor
const activeSub = computed(() => current.value.children.find((child) => child.id === String(route.query.sub || '')))
const subLinks = computed(() => current.value.children.map((child) => ({
  id: child.id,
  label: child.label,
  active: activeSub.value?.id === child.id,
  // active-e abar click korle sub-filter bondho hoy
  to: activeSub.value?.id === child.id
    ? { path: `/section/${slug.value}` }
    : { path: `/section/${slug.value}`, query: { sub: child.id } }
})))

// Backend-e ei section-er category thakle tar nijer khobor-o ane (feed-er 100 ta-r baire-o),
// jate "আরও" chapleo ei section-er related khobor-i ase.
const extra = ref([])
const extraPage = ref(1)
const loadingMore = ref(false)
const hasMoreExtra = ref(false)
const normalize = (item) => ({ ...item, summary: item.excerpt || '', timeLabel: item.publishedAt || '' })
watch(() => [slug.value, current.value.categoryId, stories.value.length], async ([routeSlug, id]) => {
  extra.value = []
  const globalPage = routeSlug === 'latest' || routeSlug === 'video' || !id
  extraPage.value = globalPage ? 1 : 0
  hasMoreExtra.value = globalPage
    ? stories.value.length > 0
    : Boolean(id)
  if (globalPage || !id) return
  try {
    const result = await $fetch('/api/news', { query: { category_id: String(id), category_level: '1' } })
    if (slug.value !== routeSlug || current.value.categoryId !== id) return
    extra.value = (result.data || []).map(normalize)
    extraPage.value = 1
    hasMoreExtra.value = (result.data || []).length > 0
  } catch {
    extra.value = []
    hasMoreExtra.value = Boolean(id)
  }
}, { immediate: true })

const loadMoreStories = async () => {
  const routeSlug = slug.value
  const id = current.value.categoryId
  const globalPage = routeSlug === 'latest' || routeSlug === 'video' || !id
  if ((!id && !globalPage) || loadingMore.value || !hasMoreExtra.value) return
  const nextPage = extraPage.value + 1
  loadingMore.value = true
  try {
    const query = globalPage ? { page: String(nextPage) } : { category_id: String(id), category_level: '1', page: String(nextPage) }
    const result = await $fetch('/api/news', { query })
    if (slug.value !== routeSlug || (!globalPage && current.value.categoryId !== id)) return
    const items = (result.data || []).map(normalize)
    if (!items.length) {
      hasMoreExtra.value = false
      return
    }
    const seen = new Set(extra.value.map((story) => String(story.id)))
    extra.value = [...extra.value, ...items.filter((story) => !seen.has(String(story.id)))]
    extraPage.value = nextPage
    hasMoreExtra.value = items.length > 0
  } catch {
    // Keep the button available so the reader can retry.
  } finally {
    loadingMore.value = false
  }
}
const sectionStories = computed(() => {
  if (isLatest.value) return [...stories.value, ...extra.value] // সব category-র সর্বশেষ
  if (slug.value === 'video') {
    let videos = [...stories.value, ...extra.value].filter((story) => Number(story.type) === 3)
    if (activeSub.value?.pattern) {
      videos = videos.filter((story) => categoryMatches(story, activeSub.value.pattern))
    }
    return videos
  }
  const pattern = section.value.pattern
  let list = current.value.categoryId
    ? stories.value.filter((story) => [story.categoryId, story.categoryChild1Id, story.categoryChild2Id]
      .some((id) => current.value.categoryIds.includes(String(id))))
    : pattern ? stories.value.filter((story) => categoryMatches(story, pattern)) : stories.value
  if (extra.value.length) {
    const seen = new Set(list.map((story) => String(story.id)))
    list = [...list, ...extra.value.filter((story) => !seen.has(String(story.id)))]
      .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)) || Number(b.id) - Number(a.id))
  }
  if (activeSub.value?.pattern) {
    // fixed (fallback) sub-category: category-r nam diye milai
    const subPattern = activeSub.value.pattern
    list = list.filter((story) => categoryMatches(story, subPattern))
  } else if (activeSub.value) {
    const ids = new Set(activeSub.value.ids)
    list = list.filter((story) => [story.categoryId, story.categoryChild1Id, story.categoryChild2Id].some((id) => ids.has(String(id))))
  }
  return list
})

const { brandName } = useSiteSettings()
useHead(() => ({
  title: `${activeSub.value?.label ? `${activeSub.value.label} - ` : ''}${section.value.label}${brandName.value ? ` | ${brandName.value}` : ''}`,
  htmlAttrs: { lang: 'bn' }
}))
</script>

<style scoped>
.section-page { width: min(1240px, calc(100% - 32px)); min-height: 60vh; margin: 0 auto; padding: 22px 0 60px; color: #171717; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.section-page--world { padding-top: 34px; }
.section-missing { padding: 60px 0; text-align: center; color: #555; }
.section-missing a { display: inline-block; margin-top: 10px; padding: 7px 28px; border-radius: 20px; background: #1a73e8; color: #fff; text-decoration: none; }
.section-missing a:hover { background: #155ab6; }
</style>
