// Home page-er shob khobor-er hisab (kon section e kon khobor jabe) ekhane.
// Template/CSS ekhane nei -- shudhu data. Section-er UI ache components/home/ e.
import { SECTIONS, LATEST_LIMIT } from '~/data/sections'

export const useHomeFeed = () => {
  const { stories: apiNewsStories, categories, categoryMatches } = useNewsFeed()

  // ---- API theke ja ashe tar helper (layout/template-er sathe kono songjog nei) ----
  // Kon section kon category theke khobor nibe: category-r nam/en_name/key_name match kore.
  const SECTION_PATTERNS = {
    bangladesh: SECTIONS.bangladesh.pattern,
    world: SECTIONS.world.pattern,
    sports: SECTIONS.sports.pattern,
    entertainment: SECTIONS.entertainment.pattern,
    lifestyle: SECTIONS.lifestyle.pattern,
    business: SECTIONS.business.pattern
  }
  const NO_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="620" height="400"><rect width="100%" height="100%" fill="#e5e5e5"/></svg>')}`
  const blankStory = { id: 'blank', title: '', summary: '', category: '', timeLabel: '', image: NO_IMAGE, imageCaption: '', mediaType: 'image', caption: '' }
  const nowTick = ref(Date.now())
  const timeAgo = (value) => {
    const digits = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])
    if (!value) return ''
    const date = new Date(String(value).replace(' ', 'T'))
    if (Number.isNaN(date.getTime())) return ''
    const minutes = Math.max(0, Math.floor((nowTick.value - date.getTime()) / 60000))
    if (minutes < 1) return 'এইমাত্র'
    if (minutes < 60) return `${digits(minutes)} মিনিট আগে`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${digits(hours)} ঘণ্টা আগে`
    const days = Math.floor(hours / 24)
    if (days < 30) return `${digits(days)} দিন আগে`
    return date.toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })
  }
  // backend news_type: 1 = সাধারণ, 2 = ছবি, 3 = ভিডিও
  const stories = computed(() => apiNewsStories.value.map((story) => ({
    ...story,
    image: story.image || NO_IMAGE,
    mediaType: Number(story.type) === 3 ? 'video' : 'image',
    timeLabel: timeAgo(story.publishedAt)
  })))
  const inSection = (key) => stories.value.filter((story) => categoryMatches(story, SECTION_PATTERNS[key]))

  // The general homepage feed is capped at 100 rows. Load the sports category
  // separately so older sports stories can fill the existing right-hand column.
  const findCategory = (items, pattern) => {
    for (const category of items || []) {
      const names = [category.title, category.name, category.en_name, category.key_name]
      if (names.some((name) => pattern.test(String(name || '')))) return category
      const child = findCategory(category.children, pattern)
      if (child) return child
    }
    return null
  }
  const fetchSectionStories = (key) => {
    const categoryId = computed(() => String(findCategory(categories.value, SECTION_PATTERNS[key])?.id || ''))
    const { data: sectionData, refresh } = useFetch('/api/news', {
      key: `home-${key}-category-feed`,
      query: computed(() => ({ category_id: categoryId.value, category_level: '1' })),
      server: false,
      immediate: false,
      watch: false,
      default: () => ({ data: [] })
    })
    watch(categoryId, (id) => {
      if (id) void refresh()
    }, { immediate: true })
    return computed(() => (sectionData.value?.data || []).map((story) => ({
      ...story,
      summary: story.excerpt || '',
      image: story.image || NO_IMAGE,
      mediaType: Number(story.type) === 3 ? 'video' : 'image',
      timeLabel: timeAgo(story.publishedAt)
    })))
  }
  const categorySportsStories = fetchSectionStories('sports')
  const categoryBangladeshStories = fetchSectionStories('bangladesh')
  const categoryWorldStories = fetchSectionStories('world')
  const categoryEntertainmentStories = fetchSectionStories('entertainment')
  const categoryLifestyleStories = fetchSectionStories('lifestyle')
  const categoryBusinessStories = fetchSectionStories('business')
  const mergeStoriesById = (primary, fallback) => {
    const seen = new Set()
    return [...primary, ...fallback].filter((story) => {
      if (seen.has(story.id)) return false
      seen.add(story.id)
      return true
    })
  }
  let clockTimer
  onMounted(() => { clockTimer = setInterval(() => { nowTick.value = Date.now() }, 60000) })
  onBeforeUnmount(() => clearInterval(clockTimer))

  const storiesByStatus = (status) => stories.value.filter((story) => Number(story.newsStatus) === status)
  const topStories = computed(() => storiesByStatus(2).slice(0, 8))
  const leadStories = computed(() => storiesByStatus(1).slice(0, 3))
  const selectedStories = computed(() => storiesByStatus(6).slice(0, 6))
  const secondaryLeadStories = computed(() => {
    const explicit = leadStories.value.slice(1, 3)
    const missing = 2 - explicit.length
    if (missing <= 0) return explicit

    // The current feed may have fewer than three status-1 leads. Fill only the
    // missing visual slots from image-backed status-5 stories that are not already
    // shown in the top, breaking, latest, lead, or selected groups.
    const alreadyShown = new Set([
      ...leadStories.value,
      ...topStories.value,
      ...storiesByStatus(3),
      ...stories.value.slice(0, LATEST_LIMIT),
      ...selectedStories.value
    ].map((story) => story.id))
    return [
      ...explicit,
      ...storiesByStatus(5)
        .filter((story) => !alreadyShown.has(story.id) && story.image && story.image !== NO_IMAGE)
        .slice(0, missing)
    ]
  })
  const latestStories = computed(() => stories.value.slice(0, LATEST_LIMIT))

  // আলোচিত বিষয়: শুধু trending/top news (newsStatus 2) থেকে category chip তৈরি হয়।
  const topics = computed(() => {
    const source = storiesByStatus(2).slice(0, 20)
    const categoryRows = []
    const visit = (category) => { categoryRows.push(category); category.children?.forEach(visit) }
    categories.value.forEach(visit)
    const items = source.map((story) => {
      const name = String(story.category || '').trim()
      const id = [story.categoryChild2Id, story.categoryChild1Id, story.categoryId]
        .map((value) => String(value || ''))
        .find((value) => /^\d+$/.test(value) && Number(value) > 0)
        || String(categoryRows.find((category) => categoryTitle(category) === name)?.id || '')
      return { id, name }
    }).filter((item) => /^\d+$/.test(item.id) && Number(item.id) > 0 && item.name)
    const unique = new Map(items.map((item) => [item.id, item]))
    return [...unique.values()].slice(0, 20)
  })

  // ভিডিও: news_type 3 (ভিডিও) khobor gulo. YouTube link backend-e na thakle card click korle kichu khulbe na.
  const videos = computed(() => stories.value
    .filter((story) => Number(story.type) === 3)
    .slice(0, 6)
    .map((story) => ({ ...story, youtubeId: story.youtubeId || story.videoUrl || '' })))

  // ট্যাব: real khobor theke (সর্বশেষ / ছবি / ভিডিও). Khali ta bad.
  const tabs = computed(() => [
    { key: 'latest', label: 'সর্বশেষ', items: stories.value.slice(0, LATEST_LIMIT) },
    { key: 'photo', label: 'ছবি', items: stories.value.filter((story) => Number(story.type) === 2).slice(0, 5) },
    { key: 'video', label: 'ভিডিও', items: stories.value.filter((story) => Number(story.type) === 3).slice(0, 5) }
  ].filter((tab) => tab.items.length))

  // ---- পঠিত / আলোচিত / সুখবর (প্রতিটিতে ৫টি) ----
  // গোলাপি strip-এ শুধু breaking news (newsStatus 3) দেখানো হয়।
  const stripStories = computed(() => storiesByStatus(3).slice(0, 4))

  // ---- খেলা ----
  const sportsStories = computed(() => mergeStoriesById(categorySportsStories.value, inSection('sports')))
  const sportsLead = computed(() => sportsStories.value[0] || blankStory)
  const sportsPair = computed(() => sportsStories.value.slice(1, 3))
  const sportsSide = computed(() => sportsStories.value.slice(3, 6))

  // ---- বাংলাদেশ ----
  const bdStories = computed(() => mergeStoriesById(categoryBangladeshStories.value, inSection('bangladesh')))
  const bdLead = computed(() => bdStories.value[0] || blankStory)
  const bdMid = computed(() => bdStories.value.slice(1, 4))
  const bdRight = computed(() => bdStories.value.slice(4, 6))

  // ---- বিশ্ব ----
  const worldStories = computed(() => mergeStoriesById(categoryWorldStories.value, inSection('world')))
  const worldLead = computed(() => worldStories.value[0] || blankStory)
  const worldCards = computed(() => worldStories.value.slice(1, 5))

  // ---- বাকি সেকশন (বিনোদন, জীবনযাপন, বাণিজ্য, আপনার জন্য, ছবি, বিভাগসমূহ) — সব API থেকে ----
  const entertainmentStories = computed(() => mergeStoriesById(categoryEntertainmentStories.value, inSection('entertainment')))
  const lifestyleStories = computed(() => mergeStoriesById(categoryLifestyleStories.value, inSection('lifestyle')))
  const businessStories = computed(() => mergeStoriesById(categoryBusinessStories.value, inSection('business')))
  // ছবি = news_type 2
  const photoSlides = computed(() => stories.value
    .filter((story) => Number(story.type) === 2)
    .map((story) => ({ ...story, caption: story.imageCaption })))

  // বিভাগসমূহ: ক্যাটাগরি ট্রি-র প্রতিটি মূল ক্যাটাগরির সর্বশেষ ১টি খবর + ২টি শিরোনাম
  // (ওপরের নামকরা সেকশনগুলোর ক্যাটাগরি এখানে বাদ)
  const categoryTitle = (category) => category.name || category.title || category.en_name || ''
  const directoryCards = computed(() => {
    const named = Object.values(SECTION_PATTERNS)
    return categories.value
      .filter((category) => !named.some((pattern) => [category.title, category.name, category.en_name, category.key_name].some((value) => pattern.test(String(value || '')))))
      .map((category) => {
        const list = stories.value.filter((story) => String(story.categoryId) === String(category.id))
        return list.length ? { id: `category-${category.id}`, title: categoryTitle(category), lead: list[0], items: list.slice(1, 3) } : null
      })
      .filter(Boolean)
      .slice(0, 8)
  })
  // আপনার জন্য: ওপরের কোনো সেকশনে যে খবর আসেনি সেগুলো থেকে সর্বশেষ ৪টি
  const forYouStories = computed(() => {
    const used = new Set([
      ...stories.value.slice(0, 18),
      ...bdStories.value, ...worldStories.value, ...sportsStories.value,
      ...entertainmentStories.value, ...lifestyleStories.value, ...businessStories.value,
      ...directoryCards.value.flatMap((card) => [card.lead, ...card.items]),
      ...photoSlides.value
    ].map((story) => story.id))
    return stories.value.filter((story) => !used.has(story.id)).slice(0, 4)
  })

  const extraSections = computed(() => {
    const ent = entertainmentStories.value
    const biz = businessStories.value
    const slides = photoSlides.value.slice(0, 5)
    return [
      { id: 'entertainment', title: 'বিনোদন', layout: 'trio', left: ent.slice(1, 4), lead: ent[0] || blankStory, right: ent.slice(4, 7) },
      { id: 'lifestyle', title: 'জীবনযাপন', layout: 'cards', items: lifestyleStories.value.slice(0, 4) },
      { id: 'business', title: 'বাণিজ্য', layout: 'business', lead: biz[0] || blankStory, items: biz.slice(1, 5) },
      { id: 'foryou', title: 'আপনার জন্য', layout: 'cards', items: forYouStories.value },
      { id: 'photos', title: 'ছবি', layout: 'photos', slides: slides.length ? slides : [blankStory], items: photoSlides.value.slice(5, 9) },
      { id: 'category-directory', title: 'বিভাগসমূহ', layout: 'categoryDirectory', categories: directoryCards.value }
    ]
  })

  return {
    topStories, leadStories, secondaryLeadStories, selectedStories, latestStories,
    topics, videos, tabs, stripStories,
    sportsLead, sportsPair, sportsSide,
    bdLead, bdMid, bdRight, bdStories,
    worldLead, worldCards,
    extraSections
  }
}
