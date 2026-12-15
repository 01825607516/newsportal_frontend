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

const props = defineProps({
  slug: { type: String, required: true },
  subSlug: { type: String, default: '' }
})
const route = useRoute()
const { stories, categories, categoryMatches, pending, ready, latestStories } = useNewsFeed()
// সাইডবারে সব category-র সর্বশেষ ৫টি খবর
const sideLatest = computed(() => latestStories(LATEST_LIMIT))
const menu = useMenu(categories)
const { settings: site, brandName } = useSiteSettings({ immediate: false })

const slug = computed(() => props.slug)
const isLatest = computed(() => slug.value === 'latest')
const current = computed(() => menu.value.find((item) => item.slug === slug.value) || menu.value[0])
const isKnown = computed(() => slug.value in SECTIONS || Boolean(current.value.categoryId))
const section = computed(() => SECTIONS[slug.value] || { label: current.value.label, pattern: null })
const sectionPath = computed(() => slug.value === 'latest' ? '/collection/latest' : `/${slug.value}`)

const activeSub = computed(() => props.subSlug
  ? current.value.children.find((child) => child.slug === props.subSlug)
  : current.value.children.find((child) => child.id === String(route.query.sub || '')))
const findCategory = (items, id) => {
  for (const item of items) {
    if (String(item.id) === String(id)) return item
    const child = findCategory(item.children || [], id)
    if (child) return child
  }
  return null
}
const activeCategory = computed(() => findCategory(
  categories.value,
  activeSub.value?.id || current.value.categoryId
))
usePageSeo(() => {
  const label = activeSub.value?.label || section.value.label
  const portalTitle = site.value.web_title || brandName.value
  return {
    title: activeCategory.value?.meta_title
      || `${label}${portalTitle ? ` | ${portalTitle}` : ''}`,
    description: activeCategory.value?.meta_description || activeCategory.value?.description,
    keywords: activeCategory.value?.meta_keywords || activeCategory.value?.keywords,
    image: activeCategory.value?.metaImageUrl || activeCategory.value?.imageUrl
  }
})
const subLinks = computed(() => current.value.children.map((child) => ({
  id: child.id,
  label: child.label,
  active: activeSub.value?.id === child.id,
  to: activeSub.value?.id === child.id
    ? { path: sectionPath.value }
   : `${sectionPath.value}/${child.slug}`
})))

watch(activeSub, (child) => {
  if (!props.subSlug && route.query.sub && child?.slug) {
    navigateTo(`${sectionPath.value}/${child.slug}`, { replace: true })
  }
}, { immediate: true })

// Backend-e ei section-er category thakle tar nijer khobor-o ane (feed-er 100 ta-r baire-o),
// jate "আরও" chapleo ei section-er related khobor-i ase.
const extra = ref([])
const extraPage = ref(1)
const loadingMore = ref(false)
const hasMoreExtra = ref(false)
const normalize = (item) => ({ ...item, summary: item.excerpt || '', timeLabel: item.publishedAt || '' })
watch(() => [slug.value, current.value.categoryId, activeSub.value?.id, stories.value.length], async ([routeSlug, categoryId, subId]) => {
  extra.value = []
  const id = subId || categoryId
  const categoryLevel = activeSub.value ? String(activeSub.value.depth + 1) : '1'
  const globalPage = routeSlug === 'latest' || routeSlug === 'video' || !id
  extraPage.value = globalPage ? 1 : 0
  hasMoreExtra.value = globalPage
    ? stories.value.length > 0
    : Boolean(id)
  if (globalPage || !id) return
  try {
    const result = await $fetch('/api/news', { query: { category_id: String(id), category_level: categoryLevel } })
    if (slug.value !== routeSlug || current.value.categoryId !== categoryId || activeSub.value?.id !== subId) return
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
  const categoryId = current.value.categoryId
  const subId = activeSub.value?.id
  const id = subId || categoryId
  const categoryLevel = activeSub.value ? String(activeSub.value.depth + 1) : '1'
  const globalPage = routeSlug === 'latest' || routeSlug === 'video' || !id
  if ((!id && !globalPage) || loadingMore.value || !hasMoreExtra.value) return
  const nextPage = extraPage.value + 1
  loadingMore.value = true
  try {
    const query = globalPage
      ? { page: String(nextPage) }
      : { category_id: String(id), category_level: categoryLevel, page: String(nextPage) }
    const result = await $fetch('/api/news', { query })
    if (slug.value !== routeSlug || current.value.categoryId !== categoryId || activeSub.value?.id !== subId) return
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
    } else if (activeSub.value) {
      const ids = new Set(activeSub.value.ids)
      videos = videos.filter((story) => [story.categoryId, story.categoryChild1Id, story.categoryChild2Id]
        .some((id) => ids.has(String(id))))
    }
    return videos
  }
  const pattern = section.value.pattern
  const categoryIds = new Set(current.value.categoryIds)
  let list = pattern ? stories.value.filter((story) => categoryMatches(story, pattern)
    || (slug.value === 'world' && current.value.children.some((child) => child.pattern && categoryMatches(story, child.pattern)))) : stories.value
  if (!pattern && current.value.categoryId) {
    list = stories.value.filter((story) => [story.categoryId, story.categoryChild1Id, story.categoryChild2Id]
      .some((id) => categoryIds.has(String(id))))
  }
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

</script>

<style scoped>
.section-page { width: min(1240px, calc(100% - 32px)); min-height: 60vh; margin: 0 auto; padding: 22px 0 60px; color: #171717; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.section-page--world { padding-top: 34px; }
.section-missing { padding: 60px 0; text-align: center; color: #555; }
.section-missing a { display: inline-block; margin-top: 10px; padding: 7px 28px; border-radius: 20px; background: #1a73e8; color: #fff; text-decoration: none; }
.section-missing a:hover { background: #155ab6; }
</style>
