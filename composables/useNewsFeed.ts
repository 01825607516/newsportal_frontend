type NewsItem = {
  id: string
  title: string
  summary: string
  category: string
  categoryId: string
  categoryChild1Id: string
  categoryChild2Id: string
  image: string
  imageCaption: string
  timeLabel: string
  publishedAt: string
  slug: string
  mediaType: string
  topic: string
  division: string
  district: string
  upazila: string
}

type NewsCategory = {
  id: string | number
  parent_id?: string | number | null
  title?: string
  name?: string
  en_name?: string
  key_name?: string
  children?: NewsCategory[]
}

import { LATEST_LIMIT, RELATED_LIMIT } from '~/data/sections'

const NEWS_CACHE_KEY = 'news-feed-cache-v2'

export function useNewsFeed(options: { immediate?: boolean } = {}) {
  // Real data only. The last real backend response is cached in the browser so a reload
  // paints real stories at once, then refreshes in the background (no mock data anywhere).
  const { data, pending, error, refresh } = useFetch<{ data?: any[]; categories?: NewsCategory[] }>('/api/news', {
    key: 'news-feed',
    server: false,
    immediate: options.immediate ?? true,
    default: () => readCache<{ data?: any[]; categories?: NewsCategory[] }>(NEWS_CACHE_KEY) as any
  })

  watch(data, (value) => { if (value?.data) writeCache(NEWS_CACHE_KEY, value) })

  // true once real data (fresh or cached) is available; false only on a first-ever visit while loading
  const ready = computed(() => Boolean(data.value?.data))

  const categories = computed(() => data.value?.categories || [])
  const stories = computed<NewsItem[]>(() => (data.value?.data || []).map((item) => ({
    ...item,
    summary: item.excerpt || '',
    timeLabel: item.publishedAt || '',
    mediaType: Number(item.type) === 2 ? 'video' : 'image',
    topic: item.category || '',
    division: '',
    district: '',
    upazila: ''
  })))

  const categoryMatches = (story: NewsItem, pattern: RegExp) => {
    const storyCategoryIds = new Set([
      story.categoryId,
      story.categoryChild1Id,
      story.categoryChild2Id
    ].filter(Boolean).map(String))
    const names = [story.category]
    const visit = (category: NewsCategory) => {
      if (storyCategoryIds.has(String(category.id))) {
        names.push(category.title, category.name, category.en_name, category.key_name)
      }
      category.children?.forEach(visit)
    }
    categories.value.forEach(visit)
    return names.some((name) => pattern.test(String(name || '')))
  }

  // shob category-r shorboshesh khobor (feed already notun-theke-purano sajano). excludeId = ei khobor-ta bad.
  const latestStories = (limit = LATEST_LIMIT, excludeId: string | number = '') =>
    stories.value.filter((story) => String(story.id) !== String(excludeId)).slice(0, limit)

  // Ekta khobor-er related khobor: ager same sub-category > same category > same category-nam.
  // Kom hole baki jayga shorboshesh khobor diye bhore (jate 'আরও দেখুন' kokhono khali na thake).
  const relatedStories = (
    base: Partial<Pick<NewsItem, 'id' | 'category' | 'categoryId' | 'categoryChild1Id' | 'categoryChild2Id'>>,
    limit = RELATED_LIMIT
  ) => {
    const same = (a?: string, b?: string) => Boolean(a) && Boolean(b) && String(a) === String(b)
    const score = (story: NewsItem) =>
      (same(story.categoryChild2Id, base.categoryChild2Id) ? 4 : 0) +
      (same(story.categoryChild1Id, base.categoryChild1Id) ? 3 : 0) +
      (same(story.categoryId, base.categoryId) ? 2 : 0) +
      (same(story.category, base.category) ? 1 : 0)
    const others = stories.value.filter((story) => String(story.id) !== String(base.id ?? ''))
    const ranked = others
      .map((story, index) => ({ story, index, points: score(story) }))
      .filter((row) => row.points > 0)
      .sort((a, b) => b.points - a.points || a.index - b.index)
      .map((row) => row.story)
    const picked = new Set(ranked.map((story) => story.id))
    return [...ranked, ...others.filter((story) => !picked.has(story.id))].slice(0, limit)
  }

  return { stories, categories, pending, error, ready, refresh, categoryMatches, latestStories, relatedStories }
}
