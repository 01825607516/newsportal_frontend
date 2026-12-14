<script setup lang="ts">
import { LATEST_LIMIT } from '~/data/sections'

const router = useRouter()
const runtime = useRuntimeConfig()
const props = defineProps<{ identifier: string }>()
const newsId = computed(() => String(props.identifier || '').trim())
const { settings, loaded: settingsLoaded, error: settingsError } = useSiteSettings()
const articles = ref<any[]>([])
const activeId = ref('')
const loadingNext = ref(false)
const noMoreNews = ref(false)
const scrollSentinel = ref<HTMLElement | null>(null)
let articleObserver: IntersectionObserver | undefined

const article = computed(() => articles.value.find((item) => String(item.id) === activeId.value) || articles.value[0])
const articleMode = computed(() => settings.value.news_scroll_mode === 'category' ? 'category' : 'latest')
const categoryCursor = (item: any) => String(item?.categoryChild2Id || item?.categoryChild1Id || item?.categoryId || '')
const newsScrollLimit = computed(() => {
  const value = Number(settings.value.news_scroll_limit || 6)
  return Number.isInteger(value) && value >= 1 && value <= 50 ? value : 6
})
const scrollSettingsReady = computed(() => settingsLoaded.value || Boolean(settingsError.value) || Object.keys(settings.value).length > 0)

function addArticle(item: any) {
  const id = String(item?.id || '')
  if (!id) return
  const index = articles.value.findIndex((existing) => String(existing.id) === id)
  if (index >= 0) articles.value[index] = { ...articles.value[index], ...item }
  else articles.value.push(item)
}

function updateActiveArticle(id: string) {
  if (!id || id === activeId.value) return
  activeId.value = id
  const current = articles.value.find((item) => String(item.id) === id)
  if (!current) return
  const nextPath = newsLink(current)
  if (import.meta.client && nextPath && window.location.pathname !== nextPath) {
    window.history.replaceState(window.history.state, '', nextPath)
  }
}

function goBack() {
  const previousRoute = router.options.history.state.back
  if (typeof previousRoute === 'string' && previousRoute.startsWith('/')) {
    router.back()
    return
  }

  navigateTo('/')
}

const { data: response, pending, error, refresh } = useFetch(() => `/api/news/${encodeURIComponent(newsId.value || '0')}`, {
  key: computed(() => `news-article-${newsId.value}`),
  watch: false,
  immediate: Boolean(newsId.value)
})

watch(() => response.value?.data, async (item) => {
  if (!item) return
  if (!articles.value.length || !articles.value.some((loaded) => String(loaded.id) === String(item.id))) {
    articles.value = [item]
    activeId.value = String(item.id)
  } else addArticle(item)
  await nextTick()
  observeLoadedArticles()
}, { immediate: true })

watch(newsId, async (identifier) => {
  if (!identifier) return
  const loaded = articles.value.find((item) => String(item.id) === identifier || String(item.slug) === identifier)
  if (loaded) {
    updateActiveArticle(String(loaded.id))
    document.querySelector(`[data-scroll-article="${CSS.escape(String(loaded.id))}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  try {
    const result = await $fetch<{ data?: any }>(`/api/news/${encodeURIComponent(identifier)}`)
    if (result.data) {
      articles.value = [result.data]
      activeId.value = String(result.data.id)
      noMoreNews.value = false
      window.scrollTo({ top: 0 })
      await nextTick()
      observeLoadedArticles()
    }
  } catch { /* the normal error state handles an unavailable article */ }
})

const pageTitle = computed(() => article.value?.title || 'সংবাদ')

async function loadNextBatch() {
  if (loadingNext.value || noMoreNews.value || !articles.value.length || !scrollSettingsReady.value) return
  const remaining = newsScrollLimit.value - articles.value.length
  if (remaining <= 0) { noMoreNews.value = true; return }
  loadingNext.value = true
  const limit = Math.min(1, remaining)
  try {
    const last = articles.value[articles.value.length - 1]
    const query = new URLSearchParams({ after_id: String(last.id), limit: String(limit) })
    if (articleMode.value === 'category' && categoryCursor(last)) query.set('category_id', categoryCursor(last))
    const batch = await $fetch<{ data?: any[]; hasMore?: boolean }>(`/api/news/scroll?${query}`)
    const nextArticles = Array.isArray(batch.data) ? batch.data : []
    if (!nextArticles.length) { noMoreNews.value = true; return }
    nextArticles.forEach(addArticle)
    noMoreNews.value = !batch.hasMore || articles.value.length >= newsScrollLimit.value
    await nextTick()
    observeLoadedArticles()
  } catch (loadError) {
    console.error('Could not load the next news batch:', loadError)
  } finally {
    loadingNext.value = false
  }
}
function checkScrollBoundary() {
  if (!import.meta.client || !scrollSentinel.value || loadingNext.value || noMoreNews.value || articles.value.length >= newsScrollLimit.value) return
  if (scrollSentinel.value.getBoundingClientRect().top <= window.innerHeight + 300) void loadNextBatch()
}
let lastScrollY = 0
let hasScrolledDown = false
function onScrollDown() {
  const currentScrollY = window.scrollY
  const scrollingDown = currentScrollY > lastScrollY
  lastScrollY = currentScrollY
  if (scrollingDown) {
    hasScrolledDown = true
    checkScrollBoundary()
  }
}
watch(scrollSettingsReady, (ready) => {
  if (ready && hasScrolledDown) checkScrollBoundary()
})

function observeLoadedArticles() {
  if (!import.meta.client) return
  if (articleObserver) {
    document.querySelectorAll<HTMLElement>('[data-scroll-article]').forEach((element) => articleObserver?.observe(element))
  }
}
onMounted(() => {
  lastScrollY = window.scrollY
  articleObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting)
      .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0]
    const id = visible?.target.getAttribute('data-scroll-article')
    if (id) updateActiveArticle(id)
  }, { rootMargin: '-18% 0px -62% 0px', threshold: 0 })
  // Fetch one more story when the reader scrolls near the end of the loaded story.
  window.addEventListener('scroll', onScrollDown, { passive: true })
  observeLoadedArticles()
})

onBeforeUnmount(() => {
  articleObserver?.disconnect()
  window.removeEventListener('scroll', onScrollDown)
})


// ---- শেয়ার (Facebook / WhatsApp / লিংক কপি) ----
const copied = ref(false)
const copyMessage = ref('')
let copyFeedbackTimer: ReturnType<typeof setTimeout> | undefined
const pageUrl = (story: any = article.value) => (import.meta.client && story ? new URL(newsLink(story), window.location.origin).href : '')
const shareLinksFor = (story: any) => {
  const url = encodeURIComponent(pageUrl(story))
  const title = encodeURIComponent(story?.title || '')
  return [
    { key: 'fb', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
    { key: 'x', label: 'X', href: `https://x.com/intent/tweet?url=${url}&text=${title}` },
    { key: 'wa', label: 'WhatsApp', href: `https://wa.me/?text=${title}%20${url}` }
  ]
}
async function copyLink(story: any = article.value) {
  const url = pageUrl(story)
  if (!url) return

  let success = false
  try {
    await navigator.clipboard.writeText(url)
    success = true
  } catch {
    const input = document.createElement('textarea')
    input.value = url
    input.setAttribute('readonly', '')
    input.style.position = 'fixed'
    input.style.opacity = '0'
    document.body.appendChild(input)
    try {
      input.select()
      success = document.execCommand('copy')
    } catch { /* show the copy error below */ }
    input.remove()
  }

  copied.value = success
  copyMessage.value = success ? 'লিংক কপি হয়েছে' : 'লিংক কপি করা যায়নি'
  if (copyFeedbackTimer) clearTimeout(copyFeedbackTimer)
  copyFeedbackTimer = window.setTimeout(() => {
    copied.value = false
    copyMessage.value = ''
  }, 2400)
}

// ---- সাইডবারের "সর্বশেষ" (৫টি) আর নিচের "আরও দেখুন" (এই খবরের related) ----
const { stories, latestStories: pickLatest } = useNewsFeed()
const currentArticleId = computed(() => String(article.value?.id || newsId.value))
const latestStories = computed(() => pickLatest(LATEST_LIMIT, currentArticleId.value))

useHead(() => ({
  title: pageTitle.value,
  bodyAttrs: { class: 'page-sticky' },
  meta: [{ name: 'description', content: article.value?.excerpt || '' }],
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@500;700&display=swap' }]
}))

function sanitizeArticleHtml(html: string): string {
  if (!import.meta.client || !html) return ''

  const parsed = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html')
  const root = parsed.body.firstElementChild
  const allowed = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'UL', 'OL', 'LI', 'A', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'SPAN', 'FIGURE', 'FIGCAPTION', 'IMG', 'IFRAME'])
  const imageBase = String(runtime.public.imageBase || '').replace(/\/+$/, '')

  const clean = (parent: Element) => {
    for (const child of [...parent.children]) {
      const tag = child.tagName
      if (!allowed.has(tag)) {
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'OBJECT' || tag === 'EMBED') child.remove()
        else {
          clean(child)
          child.replaceWith(...child.childNodes)
        }
        continue
      }

      const originalHref = child.getAttribute('href') || ''
      const originalSrc = child.getAttribute('src') || ''
      const originalAlt = child.getAttribute('alt') || ''
      for (const attribute of [...child.attributes]) child.removeAttribute(attribute.name)

      if (tag === 'A') {
        try {
          const link = new URL(originalHref, window.location.origin)
          if (['http:', 'https:', 'mailto:'].includes(link.protocol)) {
            child.setAttribute('href', link.href)
            child.setAttribute('rel', 'noopener noreferrer')
            if (link.protocol !== 'mailto:') child.setAttribute('target', '_blank')
          }
        } catch { /* discard malformed links */ }
      } else if (tag === 'IMG') {
        try {
          const source = new URL(originalSrc, window.location.origin)
          const newsPath = source.pathname.match(/(?:^|\/)images\/news\/(.+)$/)
          if (newsPath && imageBase) {
            const backendImage = new URL(`${imageBase}/image/images/news/${newsPath[1]}`)
            backendImage.searchParams.set('size', '500')
            if (runtime.public.imageAd || source.searchParams.get('ad') === '1') backendImage.searchParams.set('ad', '1')
            source.href = backendImage.href
          }
          if (['http:', 'https:'].includes(source.protocol)) child.setAttribute('src', source.href)
          child.setAttribute('alt', originalAlt)
          child.setAttribute('loading', 'lazy')
        } catch { child.remove() }
      } else if (tag === 'IFRAME') {
        try {
          const video = new URL(originalSrc)
          if (!['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'].includes(video.hostname) || !video.pathname.startsWith('/embed/')) {
            child.remove()
            continue
          }
          child.setAttribute('src', video.href)
          child.setAttribute('title', 'News video')
          child.setAttribute('loading', 'lazy')
          child.setAttribute('allowfullscreen', '')
          child.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
        } catch { child.remove(); continue }
      }

      clean(child)
    }
  }

  if (root) clean(root)
  return root?.innerHTML || ''
}
</script>

<template>
  <div class="public-news-page">
    <div v-if="copyMessage" class="copy-toast" role="status" aria-live="polite">{{ copyMessage }}</div>
    <main class="article-main">
      <button class="article-back" type="button" @click="goBack">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <path d="M19 12H5m0 0 7 7m-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span>পেছনে ফিরুন</span>
      </button>
      <div v-if="pending && !articles.length" class="article-state" role="status"><LoadingSpinner :track="false" label="সংবাদটি লোড হচ্ছে" /></div>
      <section v-else-if="!newsId" class="article-state" role="alert">এই সংবাদটি খুঁজে পাওয়া যায়নি।</section>
      <section v-else-if="error || !article" class="article-state" role="alert">
        <p>সংবাদটি এখন দেখা যাচ্ছে না। এটি প্রকাশিত কি না যাচাই করুন।</p>
        <div class="article-state__actions">
          <button class="article-back" type="button" @click="refresh()">আবার চেষ্টা করুন</button>
          <NuxtLink class="article-back" to="/">প্রথম পাতা</NuxtLink>
        </div>
      </section>

      <div v-else class="article-layout">
        <div class="article-scroll-column">
          <TransitionGroup name="news-scroll" tag="div" class="article-scroll-items">
          <article v-for="entry in articles" :key="entry.id" class="article" :data-scroll-article="entry.id">
            <header class="article-head">
              <p class="article-category">{{ entry.category }}</p>
              <h1>{{ entry.title }}</h1>
              <p v-if="entry.excerpt" class="article-excerpt">{{ entry.excerpt }}</p>
              <div v-if="entry.reporters?.length || entry.reporter" class="article-byline-row">
                <span v-if="entry.reporters?.length" class="article-byline">Reporter:
                  <template v-for="(reporter, i) in entry.reporters" :key="reporter.id || `${entry.id}-${i}`"><template v-if="i">, </template><NuxtLink v-if="reporter.id" class="article-byline__link" :to="reporterLink(reporter)"><b>{{ reporter.name }}</b></NuxtLink><b v-else>{{ reporter.name }}</b></template>
                </span>
                <span v-else-if="entry.reporter" class="article-byline">Reporter: <b>{{ entry.reporter }}</b></span>
              </div>
              <div class="article-meta">
                <time v-if="entry.publishedAt">Published: {{ String(entry.publishedAt).replace(/(\b\d{1,2}:\d{2}):\d{2}\b/, '$1') }}</time>
                <div class="article-meta__actions" role="group" aria-label="Share and save">
                  <div class="article-meta__social">
                    <a v-for="item in shareLinksFor(entry)" :key="item.key" :class="['article-meta__social-link', `article-meta__social-link--${item.key}`]" :href="item.href" :aria-label="`Share on ${item.label}`" :title="`Share on ${item.label}`" target="_blank" rel="noopener noreferrer">{{ item.key === 'fb' ? 'f' : item.key === 'x' ? 'X' : 'WA' }}</a>
                    <button class="article-meta__social-link article-meta__copy" type="button" aria-label="Copy link" title="Copy link" @click="copyLink(entry)">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M10 13a5 5 0 0 0 7.07 0l2-2A5 5 0 0 0 12 3.93l-1.15 1.15M14 11a5 5 0 0 0-7.07 0l-2 2A5 5 0 0 0 12 20.07l1.15-1.15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                    </button>
                  </div>
                  <SaveButton :news-id="entry.id" variant="icon" />
                </div>
              </div>
            </header>
            <figure v-if="entry.image" class="article-cover">
              <img :src="entry.image" :alt="entry.imageCaption || entry.title" loading="lazy">
              <figcaption v-if="entry.imageCaption">{{ entry.imageCaption }}</figcaption>
            </figure>
            <div v-if="entry.details" class="article-body" v-html="sanitizeArticleHtml(entry.details)"></div>
            <hr class="article-scroll-divider">
          </article>
          </TransitionGroup>
          <div ref="scrollSentinel" class="article-scroll-sentinel" aria-live="polite">
            <LoadingSpinner v-if="loadingNext" :track="false" label="Loading more news" />
            <span v-else-if="noMoreNews">No more news in this feed.</span>
          </div>
        </div>
        <aside class="article-side">
          <section v-if="latestStories.length" class="side-box">
            <h2 class="side-title">সর্বশেষ</h2>
            <ol class="side-list">
              <li v-for="(story, i) in latestStories" :key="story.id">
                <span class="side-list__num">{{ bnDigits(i + 1) }}</span>
                <NuxtLink :to="newsLink(story)">{{ story.title }}</NuxtLink>
              </li>
            </ol>
          </section>
          <AdSlot name="newsSidebar" />
        </aside>
      </div>
    </main>
  </div>
</template>

<style scoped>
.public-news-page { min-height: 60vh; background: #fff; color: #1d1d1f; font-family: 'Noto Serif Bengali', sans-serif; }
.copy-toast { position: fixed; z-index: 40; right: 1rem; bottom: 1rem; padding: .7rem 1rem; border-radius: .5rem; background: #202124; color: #fff; box-shadow: 0 3px 14px #0003; font-size: .95rem; }
.article-main { width: min(100% - 2rem, 1240px); margin: 1.5rem auto 3rem; }
.article-back { display: inline-flex; min-height: 40px; align-items: center; gap: .5rem; margin: 0 0 1rem; padding: .45rem .8rem; border: 1px solid #dedede; border-radius: 999px; background: #fff; color: #333; font: inherit; font-size: .95rem; cursor: pointer; transition: border-color .2s ease, background .2s ease, color .2s ease; }
.article-back svg { width: 18px; height: 18px; }
.article-back:hover { border-color: #d71920; background: #fff7f7; color: #b9151b; }
.article-back:focus-visible { outline: 2px solid #d71920; outline-offset: 3px; }
.article-layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 0 2.5rem; align-items: start; animation: news-in .6s ease-out both; }
@keyframes news-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.article { min-width: 0; }
.article-scroll-column { min-width: 0; }
.news-scroll-enter-active { transition: opacity .4s ease, transform .4s ease; }
.news-scroll-enter-from { opacity: 0; transform: translateY(24px); }
.article-scroll-divider { margin: 2.5rem 0; border: 0; border-top: 1px solid #ddd; }
.article-scroll-sentinel { min-height: 4rem; display: flex; align-items: center; justify-content: center; color: #777; }
.article-meta__social-link { display: inline-flex; width: 32px; height: 32px; flex: 0 0 auto; align-items: center; justify-content: center; border: 0; border-radius: 50%; color: #fff; font: 700 1rem/1 Arial, sans-serif; text-decoration: none; cursor: pointer; }
.article-meta__social-link:hover { filter: brightness(.88); }
.article-meta__social-link--fb { background: #1877f2; font-size: 1.25rem; }
.article-meta__social-link--x { background: #111; }
.article-meta__social-link--wa { background: #25a95a; font-size: .85rem; }
.article-byline-row { margin: .2rem 0 .55rem; color: #555; font-size: .9rem; }
.article-byline-row .article-byline b { color: #111; }
.article-meta { justify-content: space-between; }
.article-meta__actions, .article-meta__social { display: flex; align-items: center; gap: .45rem; }
.article-meta__social-link { width: 28px; height: 28px; }
.article-meta__social-link--wa { font-size: .75rem; }
.article-meta__copy { background: #777; }
.article-meta__copy svg { width: 16px; height: 16px; }
.article-meta__actions :deep(.save-btn--icon) { width: 34px; height: 34px; border-color: #dedede; background: #fff; box-shadow: none; }

/* ---- শিরোনাম অংশ ---- */
.article-category { display: flex; align-items: center; gap: .6rem; margin: 0 0 .8rem; color: #d71920; font-size: .95rem; font-weight: 700; }
.article-category::before { content: ''; width: 28px; height: 4px; background: #d71920; }
.article-head h1 { margin: 0 0 .8rem; font-family: 'Noto Serif Bengali', serif; font-size: clamp(1.9rem, 4.6vw, 3rem); font-weight: 700; line-height: 1.35; }
.article-excerpt { margin: 0 0 1.1rem; color: #444; font-family: 'Noto Serif Bengali', serif; font-size: clamp(1.1rem, 2.2vw, 1.35rem); line-height: 1.7; }
.article-meta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .4rem 1.25rem; margin-bottom: 1.4rem; padding: .7rem 0; border-top: 2px solid #111; border-bottom: 1px solid #ddd; color: #666; font-size: .88rem; }
.article-byline b { color: #111; }
.article-byline__link { color: inherit; text-decoration: none; }
.article-byline__link:hover b, .article-byline__link:focus-visible b { color: #d71920; text-decoration: underline; text-underline-offset: 3px; }

/* ---- ছবি ---- */
.article-cover { margin: 0 0 1.6rem; }
.article-cover img { display: block; width: 100%; max-height: 560px; object-fit: cover; background: #eee; }
.article-cover figcaption { margin-top: .6rem; padding-left: .7rem; border-left: 3px solid #d71920; color: #555; font-size: .88rem; line-height: 1.55; }

/* ---- লেখা ---- */
.article-body { color: #222; font-size: 1.12rem; line-height: 1.95; overflow-wrap: anywhere; }
.article-body :deep(p) { margin: 0 0 1.25rem; }
/* প্রথম অক্ষর বড় (ছাপা পত্রিকার মতো). বন্ধ করতে নিচের ৫ লাইন মুছুন */
.article-body > :deep(p:first-of-type) { display: flow-root; }
.article-body > :deep(p:first-of-type)::first-letter { float: left; margin: .08em .12em 0 0; color: #d71920; font-family: 'Noto Serif Bengali', serif; font-size: 3.4em; font-weight: 700; line-height: .85; }
.article-body :deep(h2), .article-body :deep(h3), .article-body :deep(h4) { margin: 2rem 0 .8rem; font-family: 'Noto Serif Bengali', serif; line-height: 1.45; }
.article-body :deep(a) { color: #bd3131; text-decoration: underline; text-underline-offset: 3px; }
.article-body :deep(img) { max-width: 100%; height: auto; }
.article-body :deep(iframe) { width: 100%; aspect-ratio: 16 / 9; min-height: 220px; border: 0; }
/* উদ্ধৃতি বক্স: ছাপা পত্রিকার "ARE WE ALONE?" বক্সের মতো কোণ-বন্ধনী */
.article-body :deep(blockquote) { position: relative; margin: 2rem 0; padding: 1.4rem 2rem; color: #111; font-family: 'Noto Serif Bengali', serif; font-size: 1.35rem; line-height: 1.7; text-align: center; }
.article-body :deep(blockquote)::before, .article-body :deep(blockquote)::after { content: ''; position: absolute; width: 22px; height: 100%; top: 0; border: 5px solid #bbb; }
.article-body :deep(blockquote)::before { left: 0; border-right: 0; }
.article-body :deep(blockquote)::after { right: 0; border-left: 0; }
.article-body :deep(blockquote p) { margin: 0; }

/* ---- আরও দেখুন: components/news/NewsCardGrid.vue ---- */
.side-title { margin: 0 0 1rem; padding-top: .6rem; border-top: 3px solid #999; font-size: 1.1rem; font-weight: 700; }

/* ---- ডানের সাইডবার ---- */
.article-side { position: sticky; top: 1rem; padding-left: 1.5rem; border-left: 1px solid #ddd; }
.side-box { margin-bottom: 1.5rem; }
.side-list { margin: 0; padding: 0; list-style: none; }
.side-list li { display: grid; grid-template-columns: 1.8rem minmax(0, 1fr); gap: .4rem; padding: .75rem 0; border-bottom: 1px solid #e5e5e5; }
.side-list__num { color: #bbb; font-size: 1.5rem; font-weight: 700; line-height: 1.2; }
.side-list a { color: #111; font-weight: 500; line-height: 1.55; text-decoration: none; }
.side-list a:hover { color: #bd3131; }

.article-state__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; margin-top: 1rem; }
.article-state__actions .article-back { margin: 0; text-decoration: none; }
.article-state { padding: 3rem 1rem; background: #f4f5f7; border-radius: .6rem; text-align: center; }

@media (max-width: 900px) {
  .article-layout { grid-template-columns: minmax(0, 1fr); }
  .article-side { position: static; margin-top: 2rem; padding-left: 0; border-left: 0; }
}
@media (max-width: 575px) {
  .article-main { width: min(100% - 1.5rem, 1240px); margin-top: .75rem; }
  .article-body :deep(blockquote) { padding: 1.1rem 1.6rem; font-size: 1.15rem; }
  .article-meta { align-items: flex-start; }
  .article-meta__actions { flex-wrap: wrap; justify-content: flex-end; }
}
@media (prefers-reduced-motion: reduce) { .article-layout { animation: none; } }
</style>
