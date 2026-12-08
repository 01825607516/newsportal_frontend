<template>
  <div class="lp">
    <h1 class="lp__title">সর্বশেষ</h1>

    <p v-if="pending && !ready" class="lp__msg"><LoadingSpinner label="খবর লোড হচ্ছে" /></p>
    <p v-else-if="!stories.length" class="lp__msg">এই বিভাগে এখনো কোনো খবর পাওয়া যায়নি।</p>

    <template v-else>
      <!-- ===== উপরের অংশ: বড় খবর + কার্ড + ডানে সাইডবার ===== -->
      <div class="lp__top">
        <div class="lp__main">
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
          <div class="lp__tabs" role="tablist">
            <button type="button" role="tab" :class="{ 'is-on': tab === 'picked' }" :aria-selected="tab === 'picked'" @click="tab = 'picked'">নির্বাচিত</button>
            <button type="button" role="tab" :class="{ 'is-on': tab === 'read' }" :aria-selected="tab === 'read'" @click="tab = 'read'">পঠিত</button>
          </div>
          <ol class="lp__rank">
            <li v-for="(story, i) in sideStories" :key="story.id">
              <span class="lp__rank-no">{{ bn(i + 1) }}</span>
              <NuxtLink :to="newsLink(story)">
                <span v-if="story.category" class="lp__tag">{{ story.category }} •</span>{{ story.title }}
              </NuxtLink>
            </li>
          </ol>
        </aside>
      </div>

      <!-- ===== নিচের লিস্ট: লেখা বামে, ছবি ডানে ===== -->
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
            <NuxtLink v-if="story.image" :to="newsLink(story)" class="lp__item-img">
              <img v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.imageCaption || story.title">
            </NuxtLink>
          </article>

          <button v-if="visibleCount < restStories.length" type="button" class="lp__more" @click="visibleCount += 10">আরও</button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { LATEST_LIMIT } from '~/data/sections'

// "সর্বশেষ" পেজের UI (প্রথম আলোর collection/latest-এর মতো)।
// stories = সব খবর (নতুন আগে), বাকি সব এই component নিজে সাজায়।
const props = defineProps({
  stories: { type: Array, default: () => [] },
  pending: { type: Boolean, default: false },
  ready: { type: Boolean, default: false }
})

const { backendImageAtSize } = useBackendImage()
const tab = ref('picked')
const visibleCount = ref(10)

const hero = computed(() => props.stories[0])
const second = computed(() => props.stories[1])
const trio = computed(() => props.stories.slice(2, 5))
// সাইডবার: "নির্বাচিত" = পরের ৫টা, "পঠিত" = তার পরের ৫টা (সর্বশেষ list সবসময় ৫টা)
const sideStories = computed(() => tab.value === 'picked'
  ? props.stories.slice(5, 5 + LATEST_LIMIT)
  : props.stories.slice(5 + LATEST_LIMIT, 5 + LATEST_LIMIT * 2))
// নিচের লিস্ট: বাকি সব খবর, "আরও" চাপলে ১০টা করে বাড়বে
const restStories = computed(() => props.stories.slice(5))
const listStories = computed(() => restStories.value.slice(0, visibleCount.value))

const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])
</script>

<style scoped>
.lp { font-family: Shurjo, 'Noto Sans Bengali', sans-serif; color: #111; }
.lp__title { margin: 6px 0 14px; padding: 0; border: 0 !important; color: #d71920; font-size: 22px; font-weight: 700; }
.lp__msg { padding: 28px 0; color: #555; }
.lp a { color: inherit; text-decoration: none; }
.lp h1, .lp h2, .lp h3 { margin: 0; }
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
