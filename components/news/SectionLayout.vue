<template>
  <div class="lp" :class="{ 'lp--world': worldStyle }">
    <h1 class="lp__title">{{ title }}</h1>
    <!-- উপ-বিভাগ (backend-এর sub-category): রাজধানী • জেলা • ... -->
    <nav v-if="subLinks.length" class="lp__sub" aria-label="উপ-বিভাগ">
      <NuxtLink v-if="!worldStyle" :to="allLink" :class="{ 'is-on': !subLinks.some((link) => link.active) }">সব</NuxtLink>
      <template v-for="(link, index) in subLinks" :key="link.id">
        <span v-if="!worldStyle || index > 0" aria-hidden="true">•</span>
        <NuxtLink :to="link.to" :class="{ 'is-on': link.active }">{{ link.label }}</NuxtLink>
      </template>
    </nav>

    <p v-if="pending && !ready" class="lp__msg"><LoadingSpinner label="খবর লোড হচ্ছে" /></p>
    <section v-else-if="!props.stories.length" class="lp__empty" aria-live="polite">
      <div class="lp__empty-icon" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none">
          <path d="M11 8.5h20a3 3 0 0 1 3 3v27H14a5 5 0 0 1-5-5v-22a3 3 0 0 1 2-3Z" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M14 38.5a5 5 0 0 1-5-5m11-17h9m-9 7h9m-9 7h6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
          <path d="M36.5 8.5v9m0 5v.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        </svg>
      </div>
      <h2 class="lp__empty-title">এখনো কোনো খবর প্রকাশিত হয়নি</h2>
      <p class="lp__empty-copy">এই বিভাগে নতুন খবর প্রকাশিত হলে এখানে দেখতে পাবেন। এর মধ্যে সর্বশেষ খবরগুলো দেখে নিতে পারেন।</p>
      <NuxtLink to="/" class="lp__empty-link">সর্বশেষ খবর দেখুন <span aria-hidden="true">→</span></NuxtLink>
    </section>
    <template v-else>
      <!-- ===== উপরের অংশ: বড় খবর + কার্ড + ডানে সাইডবার ===== -->
      <div class="lp__top">
        <div class="lp__main">
          <p v-if="applied" class="lp__applied">
            <strong>{{ applied }}</strong> এলাকার খবর
            <button type="button" @click="clearArea">× মুছুন</button>
          </p>
          <p v-if="!shown.length" class="lp__msg">“{{ applied }}” এলাকার কোনো খবর এখনো পাওয়া যায়নি।</p>
          <div class="lp__row1">
            <NuxtLink v-if="hero" :to="newsLink(hero)" class="lp__hero">
              <img v-if="hero.image" v-backend-image :src="backendImageAtSize(hero.image, 900)" :alt="hero.imageCaption || hero.title">
              <span class="lp__hero-title">{{ hero.title }}</span>
              <time v-if="hero.timeLabel">{{ hero.timeLabel }}</time>
            </NuxtLink>

            <article v-if="second" class="lp__card lp__card--side">
              <NuxtLink v-if="second.image" :to="newsLink(second)" class="lp__card-img">
                <img v-backend-image :src="backendImageAtSize(second.image, 500)" :alt="second.imageCaption || second.title">
              </NuxtLink>
              <h2><NuxtLink :to="newsLink(second)">{{ second.title }}</NuxtLink></h2>
              <p v-if="second.summary">{{ second.summary }}</p>
              <time v-if="second.timeLabel">{{ second.timeLabel }}</time>
            </article>
          </div>

          <div v-if="trio.length" class="lp__row2">
            <article v-for="story in trio" :key="story.id" class="lp__card">
              <NuxtLink v-if="story.image" :to="newsLink(story)" class="lp__card-img">
                <img v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.imageCaption || story.title">
              </NuxtLink>
              <h2>
                <span v-if="story.category" class="lp__tag">{{ story.category }} •</span>
                <NuxtLink :to="newsLink(story)">{{ story.title }}</NuxtLink>
              </h2>
              <p v-if="story.summary">{{ story.summary }}</p>
              <time v-if="story.timeLabel">{{ story.timeLabel }}</time>
            </article>
          </div>
        </div>

        <!-- ডানের সাইডবার: নির্বাচিত / পঠিত -->
        <aside class="lp__side">
          <!-- বাংলাদেশ পেজ: আমার এলাকার খবর -->
          <form v-if="showArea" class="lp__area" @submit.prevent="searchArea">
            <h3>আমার এলাকার খবর</h3>
            <select v-model="area.division" aria-label="বিভাগ" @change="area.district = ''; area.upazila = ''">
              <option value="">বিভাগ</option>
              <option v-for="d in PLACEHOLDER_DIVISIONS" :key="d" :value="d">{{ d }}</option>
            </select>
            <select v-model="area.district" aria-label="জেলা" :disabled="!districts.length" @change="area.upazila = ''">
              <option value="">জেলা</option>
              <option v-for="d in districts" :key="d" :value="d">{{ d }}</option>
            </select>
            <select v-model="area.upazila" aria-label="উপজেলা" :disabled="!upazilas.length">
              <option value="">উপজেলা</option>
              <option v-for="u in upazilas" :key="u" :value="u">{{ u }}</option>
            </select>
            <button type="submit">খুঁজুন</button>
          </form>

          <!-- সব পেজে: সব category-র সর্বশেষ ৫টি খবর -->
          <section class="lp__latest" :class="{ 'lp__latest--gap': showArea }" aria-label="সর্বশেষ">
            <div class="lp__tabs"><span>সর্বশেষ</span></div>
            <ol v-if="latest.length" class="lp__rank">
              <li v-for="(story, i) in latest" :key="story.id">
                <span class="lp__rank-no">{{ bn(i + 1) }}</span>
                <NuxtLink :to="newsLink(story)">
                  <span v-if="story.category" class="lp__tag">{{ story.category }} •</span>{{ story.title }}
                </NuxtLink>
              </li>
            </ol>
          </section>
        </aside>
      </div>

      <!-- ===== নিচের লিস্ট: লেখা বামে, ছবি ডানে ===== -->
      <p v-if="moreHeading" class="lp__more-heading">{{ moreHeading }}</p>
      <div class="lp__listwrap">
        <div class="lp__list">
          <article v-for="story in listStories" :key="story.id" class="lp__item">
            <div class="lp__item-text">
              <h3>
                <span v-if="story.category" class="lp__tag">{{ story.category }} •</span>
                <NuxtLink :to="newsLink(story)">{{ story.title }}</NuxtLink>
              </h3>
              <p v-if="story.summary">{{ story.summary }}</p>
              <time v-if="story.timeLabel">{{ story.timeLabel }}</time>
            </div>
            <NuxtLink v-if="story.image" :to="newsLink(story)" class="lp__item-img" tabindex="-1" aria-hidden="true">
              <img v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.imageCaption || story.title">
            </NuxtLink>
          </article>

          <button v-if="visibleCount < restStories.length || props.canLoadMore" type="button" class="lp__more" @click="showMore" :disabled="props.loadingMore"><LoadingSpinner v-if="props.loadingMore" size="small" label="আরও খবর লোড হচ্ছে" /><template v-else>আরও</template></button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { PLACEHOLDER_DIVISIONS, PLACEHOLDER_DISTRICTS, PLACEHOLDER_UPAZILAS } from '~/data/areas'

// সব মেনু পেজের UI (প্রথম আলোর latest / bangladesh পেজের মতো)।
// stories = ওই পেজের খবর (নতুন আগে), বাকি সব এই component নিজে সাজায়।
//   title       = লাল শিরোনাম
//   subLinks    = শিরোনামের নিচের উপ-বিভাগের লিংক [{ id, label, to, active }]
//   showArea    = true হলে ডানে "আমার এলাকার খবর" (বাংলাদেশ পেজ), নইলে নির্বাচিত/পঠিত
//   moreHeading = নিচের তালিকার ওপরের লেখা, যেমন "আরও - বাংলাদেশ"
const props = defineProps({
  title: { type: String, default: 'সর্বশেষ' },
  subLinks: { type: Array, default: () => [] },
  worldStyle: { type: Boolean, default: false },
  showArea: { type: Boolean, default: false },
  moreHeading: { type: String, default: '' },
  stories: { type: Array, default: () => [] },
  latest: { type: Array, default: () => [] }, // সব category-র সর্বশেষ খবর (সাইডবার)
  pending: { type: Boolean, default: false },
  ready: { type: Boolean, default: false },
  moreStep: { type: Number, default: 10 },
  canLoadMore: { type: Boolean, default: false },
  loadingMore: { type: Boolean, default: false },
})

const emit = defineEmits(['load-more'])
const route = useRoute()
const allLink = computed(() => props.subLinks.find((link) => link.active)?.to || { path: route.path })
const { backendImageAtSize } = useBackendImage()
const visibleCount = ref(props.moreStep)
watch(() => props.moreStep, (value) => { visibleCount.value = value })

// "খুঁজুন" চাপলে শুধু ওই এলাকার খবর (সবচেয়ে নির্দিষ্ট এলাকা ধরে: উপজেলা > জেলা > বিভাগ)
const applied = ref('')
const shown = computed(() => {
  const term = applied.value.toLocaleLowerCase()
  if (!term) return props.stories
  return props.stories.filter((story) => {
    const text = [story.title, story.summary, story.category, story.division, story.district, story.upazila]
      .join(' ').toLocaleLowerCase()
    return text.includes(term)
  })
})
const searchArea = () => {
  applied.value = area.upazila || area.district || area.division
  visibleCount.value = props.moreStep
}
const clearArea = () => {
  Object.assign(area, { division: '', district: '', upazila: '' })
  applied.value = ''
  visibleCount.value = props.moreStep
}

const hero = computed(() => shown.value[0])
const second = computed(() => shown.value[1])
const trio = computed(() => shown.value.slice(2, 5))
// নিচের লিস্ট: বাকি সব খবর, "আরও" চাপলে ১০টা করে বাড়বে
const restStories = computed(() => shown.value.slice(5))
const listStories = computed(() => restStories.value.slice(0, visibleCount.value))
const showMore = () => {
  if (visibleCount.value < restStories.value.length) {
    visibleCount.value = Math.min(visibleCount.value + props.moreStep, restStories.value.length)
    return
  }
  if (props.canLoadMore && !props.loadingMore) {
    visibleCount.value += props.moreStep
    emit('load-more')
  }
}

// আমার এলাকার খবর (বিভাগ -> জেলা -> উপজেলা), এখন শুধু UI
const area = reactive({ division: '', district: '', upazila: '' })
const districts = computed(() => PLACEHOLDER_DISTRICTS[area.division] || [])
const upazilas = computed(() => PLACEHOLDER_UPAZILAS[area.district] || [])

const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])
</script>

<style scoped>
.lp { font-family: 'Noto Serif Bengali', sans-serif; color: #111; }
.lp__title { margin: 6px 0 14px; padding: 0; border: 0 !important; color: #d71920; font-size: 22px; font-weight: 700; }
.lp__sub { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; margin: -6px 0 14px; color: #888; font-size: 11px; }
.lp__sub a { color: #333; }
.lp__sub a:hover, .lp__sub a.is-on { color: #d71920; }
.lp__sub a.is-on { font-weight: 700; }
.lp--world .lp__sub { color: #0874df; }
.lp--world .lp__sub a { color: #171717; }
.lp--world .lp__sub a:hover, .lp--world .lp__sub a.is-on { color: #d71920; }
.lp--world .lp__sub > span { color: #0874df; }
.lp__more-heading { margin: 22px 0 0; padding-top: 6px; border-top: 2px solid #555; color: #333; font-size: 12px; }
.lp__area { display: grid; gap: 10px; }
.lp__area h3 { padding-bottom: 6px; border-bottom: 2px solid #1a73e8; color: #1a73e8; font-size: 13px; font-weight: 700; }
.lp__area select { width: 100%; height: 34px; margin: 0; padding: 4px 28px 4px 8px; border: 1px solid #cfd6dd; border-radius: 3px; background: #fff url(/img/dropdown.png) no-repeat 100% 50%; color: #444; font: 13px 'Noto Serif Bengali', sans-serif; }
.lp__area select:disabled { background: #f6f8fa; color: #999; }
.lp__area button { height: 34px; border: 0; border-radius: 3px; background: #1a73e8; color: #fff; font: 13px 'Noto Serif Bengali', sans-serif; cursor: pointer; }
.lp__area button:hover { background: #155ab6; }
.lp__applied { margin: 0 0 12px; padding: 8px 12px; background: #e5f2fd; font-size: 13px; }
.lp__applied button { margin-left: 10px; border: 0; background: none; color: #1a73e8; font: inherit; cursor: pointer; }
.lp__msg { padding: 28px 0; color: #555; }
.lp__empty { display: flex; min-height: 290px; margin: 30px 0 42px; padding: 38px 24px; flex-direction: column; align-items: center; justify-content: center; border: 1px solid #eee2e2; border-radius: 8px; background: linear-gradient(145deg, #fff 20%, #fff8f8 100%); text-align: center; }
.lp__empty-icon { display: grid; width: 64px; height: 64px; margin-bottom: 16px; place-items: center; border-radius: 50%; background: #fdebec; color: #d71920; }
.lp__empty-icon svg { width: 34px; height: 34px; }
.lp__empty-title { color: #262626; font-size: 19px; font-weight: 700; }
.lp__empty-copy { max-width: 440px; margin: 8px 0 20px; color: #686868; font-size: 14px; line-height: 1.8; }
.lp__empty-link { display: inline-flex; min-height: 40px; padding: 8px 18px; align-items: center; gap: 8px; border-radius: 4px; background: #d71920; color: #fff !important; font-size: 13px; font-weight: 700; transition: background .2s ease; }
.lp__empty-link:hover { background: #b9151b; }
.lp a { color: inherit; text-decoration: none; }
.lp h2, .lp h3 { margin: 0; }
.lp time { display: block; margin-top: 6px; color: #888; font-size: 11px; }
.lp__tag { margin-right: 4px; color: #d71920; font-weight: 700; }

/* উপরের অংশ */
.lp__top { display: grid; grid-template-columns: minmax(0, 1fr) 250px; gap: 0; padding-bottom: 22px; border-bottom: 1px solid #ddd; }
.lp__main { min-width: 0; padding-right: 20px; border-right: 1px solid #ddd; }
.lp__row1 { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 20px; }
.lp__row2 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 20px; padding-top: 18px; border-top: 1px solid #ddd; }
.lp__row2 .lp__card { padding: 0 14px; border-left: 1px solid #ddd; }
.lp__row2 .lp__card:first-child { padding-left: 0; border-left: 0; }
.lp__row2 .lp__card:last-child { padding-right: 0; }

.lp__hero { position: relative; display: block; overflow: hidden; min-height: 280px; background: #222; }
.lp__hero img { display: block; width: 100%; height: 100%; min-height: 280px; object-fit: cover; }
.lp__hero::after { position: absolute; inset: 35% 0 0; background: linear-gradient(transparent, rgba(0, 0, 0, .85)); content: ''; }
.lp__hero-title { position: absolute; right: 0; bottom: 26px; left: 0; z-index: 1; padding: 0 14px; color: #fff; font-size: 19px; font-weight: 600; line-height: 1.4; }
.lp__hero time { position: absolute; bottom: 8px; left: 14px; z-index: 1; margin: 0; color: #ddd; }

.lp__card h2 { margin-top: 8px; font-size: 14.5px; font-weight: 600; line-height: 1.45; }
.lp__card h2 a:hover, .lp__item h3 a:hover, .lp__rank a:hover { color: #d71920; }
.lp__card p { display: -webkit-box; margin: 6px 0 0; overflow: hidden; color: #555; font-size: 12.5px; line-height: 1.55; -webkit-line-clamp: 4; -webkit-box-orient: vertical; }
.lp__card-img { display: block; overflow: hidden; aspect-ratio: 1.5; background: #eee; }
.lp__card-img img { display: block; width: 100%; height: 100%; object-fit: cover; }

/* সাইডবার */
.lp__side { padding-left: 20px; }
.lp__tabs { display: flex; gap: 22px; border-bottom: 1px solid #ddd; }
.lp__tabs button { margin-bottom: -1px; padding: 6px 0; border: 0; border-bottom: 2px solid transparent; background: none; color: #555; font: inherit; font-size: 13px; cursor: pointer; }
.lp__tabs button.is-on { border-bottom-color: #111; color: #111; font-weight: 700; }
.lp__tabs span { margin-bottom: -1px; padding: 6px 0; border-bottom: 2px solid #111; color: #111; font-size: 13px; font-weight: 700; }
.lp__latest--gap { margin-top: 24px; }
.lp__rank { margin: 0; padding: 0; list-style: none; }
.lp__rank li { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 6px; padding: 12px 0; border-bottom: 1px solid #e6e6e6; font-size: 13px; line-height: 1.5; }
.lp__rank-no { color: #888; font-size: 16px; font-weight: 700; }

/* নিচের লিস্ট */
.lp__listwrap { padding-top: 6px; }
.lp__list { width: min(700px, 100%); margin: 0 auto; }
.lp__item { display: grid; grid-template-columns: minmax(0, 1fr) 210px; gap: 16px; padding: 16px 0; border-bottom: 1px solid #ddd; }
.lp__item h3 { font-size: 16px; font-weight: 600; line-height: 1.45; }
.lp__item p { display: -webkit-box; margin: 6px 0 0; overflow: hidden; color: #555; font-size: 13px; line-height: 1.55; -webkit-line-clamp: 3; -webkit-box-orient: vertical; }
.lp__item-img { display: block; overflow: hidden; align-self: start; aspect-ratio: 1.5; background: #eee; }
.lp__item-img img { display: block; width: 100%; height: 100%; object-fit: cover; }
.lp__more { display: block; margin: 22px auto 0; padding: 7px 34px; border: 0; border-radius: 20px; background: #1a73e8; color: #fff; font: inherit; font-size: 13px; cursor: pointer; }
.lp__more:hover { background: #155ab6; }
.lp__more:disabled { opacity: .65; cursor: progress; }
.lp a:focus-visible, .lp button:focus-visible, .lp select:focus-visible { outline: 2px solid #1a73e8; outline-offset: 2px; }

@media (max-width: 900px) {
  .lp__top { grid-template-columns: 1fr; }
  .lp__main { padding-right: 0; border-right: 0; }
  .lp__side { margin-top: 20px; padding-left: 0; }
}
@media (max-width: 640px) {
  .lp__row1, .lp__row2 { grid-template-columns: 1fr; gap: 18px; }
  .lp__row2 .lp__card, .lp__row2 .lp__card:first-child, .lp__row2 .lp__card:last-child { padding: 0 0 16px; border-left: 0; border-bottom: 1px solid #ddd; }
  .lp__item { grid-template-columns: minmax(0, 1fr) 110px; gap: 10px; }
  .lp__item h3 { font-size: 15px; }
}
</style>
