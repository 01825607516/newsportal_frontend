<template>
  <section v-if="stories.length" class="news-grid" :style="{ '--cols': cols }" :aria-label="title">
    <h2 class="news-grid__title">{{ title }}</h2>
    <div class="news-grid__list">
      <div v-for="story in visibleStories" :key="story.id" class="news-card-wrap">
        <NuxtLink class="news-card" :to="newsLink(story)">
          <span class="news-card__img">
            <img v-if="story.image" v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.imageCaption || story.title">
          </span>
          <span class="news-card__title">{{ story.title }}</span>
          <time v-if="story.timeLabel">{{ story.timeLabel }}</time>
        </NuxtLink>
        <SaveButton class="news-card__save" :news-id="story.id" />
      </div>
    </div>
    <button v-if="visibleStories.length < stories.length" type="button" class="news-grid__more" @click="visibleCount += moreStep">আরও</button>
  </section>
</template>

<script setup>
// Khobor-er card grid. News page-er "আরও দেখুন" related stories-er jonno use hoy.
//   <NewsCardGrid title="আরও দেখুন" :stories="list" :cols="3" />
const props = defineProps({
  title: { type: String, required: true },
  stories: { type: Array, default: () => [] },
  cols: { type: Number, default: 3 },
  moreStep: { type: Number, default: 6 }
})
const visibleCount = ref(props.moreStep)
const visibleStories = computed(() => props.stories.slice(0, visibleCount.value))
watch(() => props.stories, () => { visibleCount.value = props.moreStep })
const { backendImageAtSize } = useBackendImage()
</script>

<style scoped>
.news-grid { margin-top: 2.5rem; font-family: Shurjo, 'Noto Sans Bengali', sans-serif; }
.news-grid__title { margin: 0 0 1rem; padding-top: .6rem; border-top: 3px solid #999; font-size: 1.1rem; font-weight: 700; }
.news-grid__list { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 1.25rem; }
.news-card-wrap { position: relative; min-width: 0; }
.news-card__save { position: absolute; top: .5rem; right: .5rem; }
.news-card { display: block; color: inherit; text-decoration: none; }
.news-card__img { display: block; overflow: hidden; aspect-ratio: 1.5; background: #eee; }
.news-card__img img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .35s ease; }
.news-card:hover .news-card__img img { transform: scale(1.06); }
.news-card__title { display: block; margin-top: .55rem; font-weight: 600; line-height: 1.5; }
.news-card:hover .news-card__title { color: #bd3131; }
.news-card time { display: block; margin-top: .25rem; color: #888; font-size: .8rem; }
.news-grid__more { display: block; margin: 20px auto 0; padding: 7px 34px; border: 0; border-radius: 20px; background: #1a73e8; color: #fff; font: inherit; font-size: 13px; cursor: pointer; }
.news-grid__more:hover { background: #155ab6; }
@media (max-width: 900px) { .news-grid__list { grid-template-columns: repeat(min(var(--cols), 3), minmax(0, 1fr)); } }
@media (max-width: 575px) { .news-grid__list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem .8rem; } .news-card__title { font-size: .92rem; } }
</style>
