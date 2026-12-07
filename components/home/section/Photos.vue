<template>
  <div class="pa-photos">
    <div class="pa-photos__main">
      <div class="pa-photos__stage">
        <span :key="photoIndex" class="pa-photos__bar" :class="{ 'is-paused': photoPaused }" @animationend="photoNext(1)"></span>
        <NuxtLink class="story-link pa-img-btn" :to="newsLink(sec.slides[photoIndex])"><img v-backend-image :src="backendImageAtSize(sec.slides[photoIndex].image, 100)" :alt="sec.slides[photoIndex].title"></NuxtLink>
        <span class="pa-photos__count">{{ bnDigits(photoIndex + 1) }}/{{ bnDigits(sec.slides.length) }}</span>
        <span class="pa-photos__ctrl">
          <button type="button" aria-label="আগের ছবি" @click="photoNext(-1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
          <button type="button" :aria-label="photoPaused ? 'চালু করুন' : 'থামান'" @click="photoPaused = !photoPaused">
            <svg v-if="!photoPaused" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>
          </button>
          <button type="button" aria-label="পরের ছবি" @click="photoNext(1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
        </span>
        <span class="pa-photos__cap">{{ sec.slides[photoIndex].caption }}</span>
      </div>
      <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(sec.slides[photoIndex])">{{ sec.slides[photoIndex].title }}</NuxtLink></h3>
      <time>{{ sec.slides[photoIndex].timeLabel }}</time>
    </div>
    <div class="pa-photos__grid">
      <article v-for="story in sec.items" :key="story.id" class="pa-photos__card">
        <NuxtLink class="story-link pa-img-btn pa-photos__thumb" :to="newsLink(story)">
          <img v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.title">
          <span class="pa-photos__cam" aria-hidden="true"><i></i></span>
        </NuxtLink>
        <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
        <time>{{ story.timeLabel }}</time>
      </article>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  sec: { type: Object, required: true }
})
const { backendImageAtSize } = useBackendImage()

// ছবি স্লাইডার (লাল বার শেষ হলে নিজে থেকে পরের ছবি; থামালে বারও থামে)
const photoIndex = ref(0)
const photoPaused = ref(false)
const photoTotal = computed(() => Math.min(props.sec.slides.length, 5) || 1)
const photoNext = (d = 1) => { photoIndex.value = (photoIndex.value + d + photoTotal.value) % photoTotal.value }
watch(photoTotal, () => { photoIndex.value = 0 })
</script>

<style>
.pa-homepage .pa-photos { display: grid; grid-template-columns: minmax(0, 61fr) minmax(0, 39fr); column-gap: 20px; margin-top: 16px; }
.pa-homepage .pa-photos__main, .pa-homepage .pa-photos__grid { min-width: 0; }
.pa-homepage .pa-photos__stage { position: relative; overflow: hidden; background: #111; }
.pa-homepage .pa-photos__stage .pa-img-btn { aspect-ratio: 1.5; overflow: hidden; }
.pa-homepage .pa-photos__stage .pa-img-btn img { height: 100%; }
.pa-homepage .pa-photos__bar { position: absolute; top: 0; left: 0; z-index: 2; height: 3px; background: #e2231a; animation: pa-photo-bar 5s linear forwards; }
.pa-homepage .pa-photos__bar.is-paused { animation-play-state: paused; }
@keyframes pa-photo-bar { from { width: 0; } to { width: 100%; } }
.pa-homepage .pa-photos__count { position: absolute; top: 14px; left: 12px; z-index: 2; padding: 2px 10px; border-radius: 12px; background: rgba(0, 0, 0, .55); color: #fff; font-size: 11px; }
.pa-homepage .pa-photos__ctrl { position: absolute; top: 12px; right: 12px; z-index: 2; display: flex; gap: 8px; }
.pa-homepage .pa-photos__ctrl button { display: grid; width: 24px; height: 24px; place-items: center; padding: 0; border: 0; border-radius: 50%; background: rgba(0, 0, 0, .55); cursor: pointer; }
.pa-homepage .pa-photos__ctrl svg { width: 13px; height: 13px; fill: none; stroke: #fff; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.pa-homepage .pa-photos__cap { position: absolute; right: 0; bottom: 0; left: 0; z-index: 2; padding: 14px 10px 8px; background: linear-gradient(transparent, rgba(0, 0, 0, .8)); color: #fff; font-size: 11px; pointer-events: none; }
.pa-homepage .pa-photos__main h3 { margin-top: 8px; font-size: 18px; font-weight: 500; line-height: 1.5; }
.pa-homepage .pa-photos__main time, .pa-homepage .pa-photos__card time { display: block; margin-top: 6px; }
.pa-homepage .pa-photos__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 18px; align-content: start; }
.pa-homepage .pa-photos__card { min-width: 0; padding-bottom: 14px; }
.pa-homepage .pa-photos__thumb { position: relative; aspect-ratio: 1; overflow: hidden; }
.pa-homepage .pa-photos__thumb img { height: 100%; }
.pa-homepage .pa-photos__cam { position: absolute; top: 8px; left: 8px; display: grid; width: 18px; height: 18px; place-items: center; border-radius: 4px; background: #e2231a; }
.pa-homepage .pa-photos__cam i { width: 8px; height: 8px; border: 2px solid #fff; border-radius: 50%; }
.pa-homepage .pa-photos__card h3 { margin-top: 8px; font-size: 13px; font-weight: 500; line-height: 1.5; }
@media (min-width: 861px) {
  .pa-homepage .pa-photos { column-gap: 28px; }
  .pa-homepage .pa-photos__count { top: 16px; left: 16px; padding: 3px 14px; font-size: 14px; }
  .pa-homepage .pa-photos__ctrl { top: 14px; right: 16px; gap: 10px; }
  .pa-homepage .pa-photos__ctrl button { width: 34px; height: 34px; }
  .pa-homepage .pa-photos__ctrl svg { width: 18px; height: 18px; }
  .pa-homepage .pa-photos__cap { padding: 22px 16px 12px; font-size: 15px; }
  .pa-homepage .pa-photos__bar { height: 4px; }
  .pa-homepage .pa-photos__main h3 { margin-top: 12px; font-size: 26px; }
  .pa-homepage .pa-photos__grid { gap: 0 26px; }
  .pa-homepage .pa-photos__card { padding-bottom: 20px; }
  .pa-homepage .pa-photos__card h3 { font-size: 19px; }
  .pa-homepage .pa-photos__cam { top: 12px; left: 12px; width: 28px; height: 28px; border-radius: 6px; }
  .pa-homepage .pa-photos__cam i { width: 12px; height: 12px; }
}
@media (max-width: 860px) {
  .pa-homepage .pa-photos { display: block; }
  .pa-homepage .pa-photos__grid { margin-top: 14px; }
}
</style>
