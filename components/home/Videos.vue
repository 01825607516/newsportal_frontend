<template>
  <section v-if="videos.length" id="videos" class="pa-videos pa-anchor" aria-label="ভিডিও">
    <h2 class="pa-videos__title"><span>ভিডিও <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg></span></h2>
    <div class="pa-vid-wrap">
      <div ref="videoTrack" class="pa-vid-track" @scroll.passive="onVideoScroll">
        <a v-for="video in videos" :key="video.id" class="pa-vid-card" :class="{ 'is-disabled': !videoLink(video) }" :href="videoLink(video) || undefined" @click.prevent="openVideo(video)">
          <div class="pa-vid-card__media">
            <img v-backend-image :src="backendImageAtSize(video.image, 400)" :alt="video.title">
            <span class="pa-vid-play" aria-hidden="true"></span>
            <span v-if="video.badge" class="pa-vid-card__badge"><small>{{ video.badge.date }}</small><b>{{ video.badge.label }}</b></span>
          </div>
          <div class="pa-vid-card__body">
            <h3>{{ video.title }}</h3>
            <p>{{ video.summary }}</p>
            <time>{{ video.timeLabel }}</time>
          </div>
        </a>
      </div>
      <button type="button" class="pa-vid-arrow pa-vid-arrow--prev" aria-label="আগের ভিডিও" @click="slideVideo(-1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" class="pa-vid-arrow pa-vid-arrow--next" aria-label="পরের ভিডিও" @click="slideVideo(1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
    <div class="pa-vid-dots">
      <button v-for="i in dotCount" :key="i" type="button" :class="{ 'is-active': i - 1 === activeVideo }" :aria-label="`ভিডিও পাতা ${i}`" @click="goVideo(i - 1)"></button>
    </div>
  </section>
</template>

<script setup>
const props = defineProps({
  videos: { type: Array, default: () => [] }
})
const { backendImageAtSize } = useBackendImage()

// Valid YouTube video card nijer site-er player page-e jay.
const youtubeId = (v) => {
  const raw = String(v.youtubeId || '').trim()
  if (!raw) return ''
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw

  try {
    const url = new URL(raw)
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || ''
    if (!['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) return ''
    const pathId = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/)
    const id = pathId?.[1] || url.searchParams.get('v') || ''
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : ''
  } catch {
    return ''
  }
}
const videoLink = (v) => /^\d+$/.test(String(v.id || '')) && youtubeId(v)
  ? `/video?id=${encodeURIComponent(v.id)}`
  : undefined
const openVideo = (video) => {
  const to = videoLink(video)
  if (to) void navigateTo(to)
}

const videoTrack = ref(null)
const activeVideo = ref(0)
const dotCount = ref(3) // dot ekhon video-r songkha na, kotogulo "page" scroll kora jay tar upor depend kore
const videoStep = () => {
  const el = videoTrack.value
  const card = el && el.querySelector('.pa-vid-card')
  if (!card) return 0
  return card.getBoundingClientRect().width + (parseFloat(getComputedStyle(el).columnGap) || 0)
}
const videoMax = () => {
  const el = videoTrack.value
  return el ? Math.max(0, el.scrollWidth - el.clientWidth) : 0
}
const updateDots = () => {
  const step = videoStep()
  dotCount.value = step ? Math.max(1, Math.ceil(videoMax() / step - 0.05) + 1) : 1
  onVideoScroll()
}
const slideVideo = (dir) => videoTrack.value?.scrollBy({ left: dir * videoStep(), behavior: 'smooth' })
const goVideo = (i) => videoTrack.value?.scrollTo({ left: Math.min(i * videoStep(), videoMax()), behavior: 'smooth' })
const onVideoScroll = () => {
  const el = videoTrack.value
  if (!el) return
  const atEnd = el.scrollLeft >= videoMax() - 4
  activeVideo.value = atEnd ? dotCount.value - 1 : Math.min(dotCount.value - 1, Math.round(el.scrollLeft / (videoStep() || 1)))
}
onMounted(() => { updateDots(); window.addEventListener('resize', updateDots) })
watch(() => props.videos, () => nextTick(updateDots))
onBeforeUnmount(() => window.removeEventListener('resize', updateDots))
</script>

<style>
.pa-homepage .pa-videos { border-top: 2px solid #111; }
.pa-homepage .pa-videos__title { margin: 18px 0 26px; font-size: 24px; font-weight: 700; line-height: 1.3; }
.pa-homepage .pa-videos__title span { display: inline-flex; align-items: center; gap: 8px; color: #111; }
.pa-homepage .pa-videos__title svg { width: 18px; height: 18px; fill: none; stroke: #d71920; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.pa-homepage .pa-vid-wrap { position: relative; }
.pa-homepage .pa-vid-track { display: flex; gap: 30px; overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: none; }
.pa-homepage .pa-vid-track::-webkit-scrollbar { display: none; }
.pa-homepage .pa-vid-card { display: flex; flex: 0 0 calc((100% - 120px) / 4.35); min-width: 0; flex-direction: column; background: #e6f1fb; color: inherit; text-decoration: none; scroll-snap-align: start; }
.pa-homepage .pa-vid-card__media { position: relative; aspect-ratio: 1.5; overflow: hidden; background: #ddd; }
.pa-homepage .pa-vid-card__media img { display: block; width: 100%; height: 100%; object-fit: cover; }
.pa-homepage .pa-vid-play { position: absolute; top: 8px; left: 8px; width: 34px; height: 34px; border-radius: 50%; background: #e2231a; }
.pa-homepage .pa-vid-play::before { position: absolute; top: 9px; left: 13px; border-top: 8px solid transparent; border-bottom: 8px solid transparent; border-left: 13px solid #fff; content: ''; }
.pa-homepage .pa-vid-card__badge { position: absolute; right: 0; bottom: 0; left: 0; display: flex; flex-direction: column; align-items: center; padding: 6px 0 8px; background: rgba(196, 22, 28, .94); color: #fff; line-height: 1.2; }
.pa-homepage .pa-vid-card__badge small { font-size: 12px; font-weight: 600; }
.pa-homepage .pa-vid-card__badge b { font-size: 24px; font-weight: 700; }
.pa-homepage .pa-vid-card__body { flex: 1 1 auto; min-height: 240px; padding: 14px 18px 20px; text-align: center; }
.pa-homepage .pa-videos .pa-vid-card__body h3 { margin: 0; font-size: 17px; font-weight: 600; line-height: 1.5; }
.pa-homepage .pa-videos .pa-vid-card__body p { margin: 14px 0 10px; color: #666; font-size: 14px; line-height: 1.75; }
.pa-homepage .pa-videos .pa-vid-card__body time { display: block; color: #888; font-size: 12px; }
.pa-homepage .pa-vid-card:hover h3 { color: #bd3131; }
.pa-homepage .pa-vid-card.is-disabled { cursor: default; }
.pa-homepage .pa-vid-card.is-disabled:hover h3 { color: inherit; }
.pa-homepage .pa-vid-arrow { position: absolute; top: 50%; display: grid; width: 46px; height: 46px; place-items: center; padding: 0; border: 0; background: rgba(20, 20, 20, .88); cursor: pointer; transform: translateY(-50%); }
.pa-homepage .pa-vid-arrow--prev { left: 0; }
.pa-homepage .pa-vid-arrow--next { right: 0; }
.pa-homepage .pa-vid-arrow svg { width: 22px; height: 22px; fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.pa-homepage .pa-vid-dots { display: flex; justify-content: center; gap: 14px; margin-top: 28px; }
.pa-homepage .pa-vid-dots button { width: 11px; height: 11px; padding: 0; border: 0; border-radius: 50%; background: #b5b5b5; cursor: pointer; }
.pa-homepage .pa-vid-dots button.is-active { background: #111; }
@media (max-width: 680px) {
  .pa-homepage .pa-vid-track { gap: 14px; }
  .pa-homepage .pa-vid-card { flex-basis: 72%; }
  .pa-homepage .pa-vid-arrow { width: 38px; height: 38px; }
}
</style>
