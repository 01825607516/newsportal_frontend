<template>
  <div class="mag">
    <!-- ===== ১ নং ছবির মতো প্রথম view ===== -->
    <section class="mag-front" aria-label="প্রধান খবর">
      <div class="mag-front__col mag-front__col--left">
        <div class="mag-date">
          <span class="mag-date__label">আজ</span>
          <span class="mag-date__day">{{ today.day }}</span>
          <span class="mag-date__month">{{ today.month }}</span>
          <span class="mag-date__year">{{ today.year }}</span>
        </div>
        <div class="mag-links">
          <span class="mag-links__label">সামাজিক মাধ্যম</span>
          <a v-for="s in socialLinks" :key="s.label" :href="s.href" target="_blank" rel="noopener">{{ s.label }}</a>
        </div>
        <NuxtLink v-if="slots.box" class="mag-box mag-box--left" :to="newsLink(slots.box)">
          <small>{{ slots.box.category }}</small>
          <strong>{{ slots.box.title }}</strong>
        </NuxtLink>
      </div>

      <div class="mag-front__col mag-front__col--mid">
        <NuxtLink v-if="slots.hero" class="mag-photo" :to="newsLink(slots.hero)">
          <small class="mag-tag">{{ slots.hero.category }}</small>
          <img v-if="slots.hero.image" v-backend-image :src="backendImageAtSize(slots.hero.image, 700)" :alt="slots.hero.imageCaption || slots.hero.title">
          <p class="mag-caption">{{ slots.hero.summary || slots.hero.title }}</p>
        </NuxtLink>
        <NuxtLink v-if="slots.second" class="mag-photo" :to="newsLink(slots.second)">
          <small class="mag-tag">{{ slots.second.category }}</small>
          <img v-if="slots.second.image" v-backend-image :src="backendImageAtSize(slots.second.image, 700)" :alt="slots.second.imageCaption || slots.second.title">
          <p class="mag-caption">{{ slots.second.summary || slots.second.title }}</p>
        </NuxtLink>
      </div>

      <div class="mag-front__col mag-front__col--right">
        <NuxtLink v-if="slots.rightBox" class="mag-box mag-box--right" :to="newsLink(slots.rightBox)">
          <small>{{ slots.rightBox.category }}</small>
          <strong>{{ slots.rightBox.title }}</strong>
        </NuxtLink>
        <NuxtLink v-if="slots.third" class="mag-photo" :to="newsLink(slots.third)">
          <small class="mag-tag">{{ slots.third.category }}</small>
          <img v-if="slots.third.image" v-backend-image :src="backendImageAtSize(slots.third.image, 600)" :alt="slots.third.imageCaption || slots.third.title">
          <p class="mag-caption">{{ slots.third.summary || slots.third.title }}</p>
        </NuxtLink>
      </div>
    </section>

    <!-- ===== নিচের বাটন ===== -->
    <nav class="mag-tabs" aria-label="বিভাগ">
      <button
        v-for="tab in tabs"
        :key="tab.slug"
        type="button"
        class="mag-tabs__btn"
        :class="{ 'is-active': active === tab.slug }"
        @click="active = active === tab.slug ? '' : tab.slug"
      >{{ tab.label }}</button>
    </nav>

    <!-- ===== ২ নং ছবির মতো টাইমলাইন ===== -->
    <section v-if="active" class="mag-timeline" :aria-label="activeLabel">
      <p v-if="!timelineStories.length" class="mag-timeline__empty">এই বিভাগে এখনো কোনো খবর পাওয়া যায়নি।</p>
      <article
        v-for="(story, i) in timelineStories"
        :key="story.id"
        class="mag-tl"
        :class="i % 2 === 0 ? 'mag-tl--img-left' : 'mag-tl--img-right'"
      >
        <NuxtLink class="mag-tl__img" :to="newsLink(story)">
          <img v-if="story.image" v-backend-image :src="backendImageAtSize(story.image, 600)" :alt="story.imageCaption || story.title">
        </NuxtLink>
        <span class="mag-tl__dot" aria-hidden="true"></span>
        <div class="mag-tl__text">
          <time v-if="story.timeLabel" class="mag-tl__date">{{ story.timeLabel }}</time>
          <em v-if="story.category">{{ story.category }}</em>
          <h3><NuxtLink :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
          <p v-if="story.summary">{{ story.summary }}</p>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup>
import { SECTIONS } from '~/data/sections'

// Menu-r shesh page (/section/video)-e boshe. ১ম view = ম্যাগাজিন লেআউট, নিচের বাটন = টাইমলাইন।
const props = defineProps({
  stories: { type: Array, default: () => [] }   // ei page-er khobor (khali hole shob khobor dekhabe)
})

const { stories: allStories, categoryMatches } = useNewsFeed()
const { backendImageAtSize } = useBackendImage()
const { socials } = useSiteSettings()

// Front page-er khobor: ei page-er khobor, kom hole shob khobor diye bhore
const pool = computed(() => {
  const own = props.stories.filter((s) => s.image)
  if (own.length >= 5) return own
  const rest = allStories.value.filter((s) => s.image && !own.some((o) => o.id === s.id))
  return [...own, ...rest]
})
const slots = computed(() => {
  const p = pool.value
  return { box: p[0], hero: p[1], second: p[2], rightBox: p[3], third: p[4] }
})

// আজকের তারিখ (বড় করে বাঁ দিকে)
const today = computed(() => {
  const d = new Date()
  const f = (opt) => d.toLocaleDateString('bn-BD', opt)
  return { day: f({ day: 'numeric' }), month: f({ month: 'long' }), year: f({ year: 'numeric' }) }
})

const socialLinks = computed(() => [
  { label: 'ফেসবুক', href: socials.value?.facebook },
  { label: 'এক্স', href: socials.value?.twitter },
  { label: 'ইউটিউব', href: socials.value?.youtube }
].filter((s) => s.href))

// নিচের বাটন: প্রতিটি বিভাগ (সর্বশেষ আর ভিডিও বাদে)
const tabs = Object.entries(SECTIONS)
  .filter(([slug]) => !['latest', 'video'].includes(slug))
  .map(([slug, v]) => ({ slug, label: v.label }))

const active = ref('')
const activeLabel = computed(() => SECTIONS[active.value]?.label || '')
const timelineStories = computed(() => {
  const section = SECTIONS[active.value]
  if (!section?.pattern) return []
  return allStories.value.filter((s) => categoryMatches(s, section.pattern)).slice(0, 12)
})
</script>

<style scoped>
.mag { --ink: #111; --line: #111; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; color: var(--ink); }

/* ---------- ১ নং ছবি: ম্যাগাজিন front ---------- */
.mag-front { display: grid; grid-template-columns: 24% 1fr 30%; gap: 22px; padding: 18px 0 8px; border-top: 3px solid var(--line); }
.mag-front__col { display: flex; flex-direction: column; gap: 22px; min-width: 0; }
.mag-date { display: flex; flex-direction: column; align-items: flex-end; gap: 0; padding: 10px 12px 14px; border-top: 3px solid var(--line); border-bottom: 3px solid var(--line); text-align: right; }
.mag-date__label { font-size: 15px; letter-spacing: .08em; }
.mag-date__day { font-size: 64px; font-weight: 300; line-height: 1.05; }
.mag-date__month { font-size: 30px; font-weight: 300; line-height: 1.15; }
.mag-date__year { font-size: 22px; font-weight: 300; }
.mag-links { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; padding-right: 12px; font-size: 14px; letter-spacing: .08em; }
.mag-links__label { margin-bottom: 4px; color: #777; font-size: 10px; }
.mag-links a { color: var(--ink); text-decoration: none; }
.mag-links a:hover { color: #bd3131; }
.mag-box { display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; min-height: 200px; padding: 18px 16px; border: 2px solid var(--line); color: var(--ink); text-align: right; text-decoration: none; text-transform: uppercase; transition: background .2s, color .2s; }
.mag-box small { font-size: 11px; letter-spacing: .12em; }
.mag-box strong { display: -webkit-box; overflow: hidden; font-size: 28px; font-weight: 400; line-height: 1.3; -webkit-line-clamp: 5; -webkit-box-orient: vertical; }
.mag-box:hover { background: var(--ink); color: #fff; }
.mag-box--right { min-height: 190px; }
.mag-photo { display: block; color: var(--ink); text-decoration: none; }
.mag-tag { display: block; margin-bottom: 6px; font-size: 10px; letter-spacing: .12em; text-align: right; text-transform: uppercase; }
.mag-photo img { display: block; width: 100%; max-height: 420px; object-fit: cover; filter: grayscale(1); transition: filter .35s; }
.mag-photo:hover img { filter: grayscale(0); }
.mag-caption { display: -webkit-box; overflow: hidden; margin: 8px 0 0; padding-top: 6px; border-top: 1px solid var(--line); font-family: Georgia, 'Noto Serif Bengali', serif; font-size: 13px; line-height: 1.6; -webkit-line-clamp: 4; -webkit-box-orient: vertical; }

/* ---------- নিচের বাটন ---------- */
.mag-tabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; padding: 28px 0 10px; }
.mag-tabs__btn { padding: 10px 26px; border: 2px solid var(--line); background: #fff; color: var(--ink); font: inherit; font-size: 15px; letter-spacing: .06em; cursor: pointer; transition: background .2s, color .2s; }
.mag-tabs__btn:hover, .mag-tabs__btn.is-active { background: var(--ink); color: #fff; }

/* ---------- ২ নং ছবি: টাইমলাইন ---------- */
.mag-timeline { position: relative; max-width: 900px; margin: 30px auto 0; padding: 10px 0 30px; }
.mag-timeline::before { position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: #b5b5b5; content: ''; }
.mag-timeline__empty { padding: 20px 0; color: #666; text-align: center; }
.mag-tl { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 0 56px; align-items: center; margin-bottom: 70px; }
.mag-tl__img { display: block; overflow: hidden; background: #f0efec; }
.mag-tl__img img { display: block; width: 100%; aspect-ratio: 1.1; object-fit: cover; }
.mag-tl__dot { position: absolute; top: 18px; left: 50%; width: 7px; height: 7px; margin-left: -3px; border-radius: 50%; background: #555; }
.mag-tl__text { position: relative; padding: 0 6px; }
.mag-tl--img-left .mag-tl__img { grid-column: 1; grid-row: 1; }
.mag-tl--img-left .mag-tl__text { grid-column: 2; grid-row: 1; }
.mag-tl--img-right .mag-tl__img { grid-column: 2; grid-row: 1; }
.mag-tl--img-right .mag-tl__text { grid-column: 1; grid-row: 1; text-align: left; }
.mag-tl__date { display: block; margin-bottom: 18px; color: #777; font-family: Georgia, serif; font-size: 13px; letter-spacing: .08em; }
.mag-tl__text em { display: block; color: #c9a36a; font-family: Georgia, serif; font-size: 12px; }
.mag-tl__text h3 { margin: 4px 0 10px; font-family: Georgia, 'Noto Serif Bengali', serif; font-size: 24px; font-weight: 400; letter-spacing: .1em; line-height: 1.4; text-transform: uppercase; }
.mag-tl__text h3 a { color: var(--ink); text-decoration: none; }
.mag-tl__text h3 a:hover { color: #8d2929; }
.mag-tl__text p { display: -webkit-box; overflow: hidden; margin: 0; color: #666; font-size: 12.5px; line-height: 1.8; -webkit-line-clamp: 6; -webkit-box-orient: vertical; }

@media (max-width: 900px) {
  .mag-front { grid-template-columns: 1fr 1fr; }
  .mag-front__col--left { grid-column: 1 / -1; flex-direction: row; flex-wrap: wrap; align-items: stretch; }
  .mag-front__col--left > * { flex: 1 1 200px; }
}
@media (max-width: 640px) {
  .mag-front { grid-template-columns: 1fr; }
  .mag-timeline::before { left: 10px; }
  .mag-tl { grid-template-columns: 1fr; gap: 14px; padding-left: 30px; margin-bottom: 44px; }
  .mag-tl__dot { left: 10px; }
  .mag-tl .mag-tl__img, .mag-tl .mag-tl__text { grid-column: 1; grid-row: auto; }
  .mag-tl .mag-tl__text { order: -1; }
}
</style>
