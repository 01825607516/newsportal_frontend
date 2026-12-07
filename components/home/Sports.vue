<template>
  <section id="sports" class="pa-sports-block pa-anchor">
    <aside v-if="tabs.length" class="pa-tabs" aria-label="সর্বশেষ ছবি ভিডিও">
      <div class="pa-tabs__head" role="tablist">
        <button v-for="t in tabs" :key="t.key" type="button" role="tab" :aria-selected="activeTab === t.key" :class="{ 'is-active': activeTab === t.key }" @click="activeTab = t.key">{{ t.label }}</button>
      </div>
      <ol class="pa-tabs__list">
        <li v-for="(item, i) in currentTab.items" :key="activeTab + item.id">
          <span class="pa-tabs__num">{{ bnNum[i] }}</span>
          <NuxtLink class="story-link pa-tabs__title" :to="newsLink(item)"><em v-if="item.tag" class="pa-tag">{{ item.tag }} • </em>{{ item.title }}</NuxtLink>
        </li>
      </ol>
    </aside>

    <section class="pa-sports">
      <h2 class="pa-sec-title"><span class="pa-sec-dot"></span>খেলা</h2>
      <div class="pa-sports__grid">
        <div class="pa-sports__main">
          <NuxtLink class="story-link pa-sports__lead" :to="newsLink(sportsLead)">
            <img v-backend-image :src="backendImageAtSize(sportsLead.image, 500)" :alt="sportsLead.title">
            <span class="pa-sports__lead-text"><strong v-if="sportsLead.tag">{{ sportsLead.tag }} • </strong>{{ sportsLead.title }}<time>{{ sportsLead.timeLabel }}</time></span>
          </NuxtLink>
          <div class="pa-sports__pair">
            <article v-for="story in sportsPair" :key="story.id">
              <NuxtLink class="story-link pa-sports__pair-img" :to="newsLink(story)"><img v-backend-image :src="backendImageAtSize(story.image, 400)" :alt="story.title"></NuxtLink>
              <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
              <time>{{ story.timeLabel }}</time>
            </article>
          </div>
        </div>
        <div class="pa-sports__side">
          <!-- উপরের ফাঁকা জায়গা: বিজ্ঞাপন (composables/useAds.js -> sportsTop) -->
          <AdSlot name="sportsTop" />
          <article v-for="story in sportsSide" :key="story.id" class="pa-sports__small">
            <div>
              <h3><NuxtLink class="story-link pa-story-title" :to="newsLink(story)">{{ story.title }}</NuxtLink></h3>
              <time>{{ story.timeLabel }}</time>
            </div>
            <NuxtLink class="story-link pa-sports__small-img" :to="newsLink(story)"><img v-backend-image :src="backendImageAtSize(story.image, 200)" :alt="story.title"></NuxtLink>
          </article>
          <!-- নিচের বিজ্ঞাপন (composables/useAds.js -> sportsBottom) -->
          <AdSlot name="sportsBottom" />
        </div>
      </div>
    </section>
  </section>
</template>

<script setup>
const props = defineProps({
  tabs: { type: Array, default: () => [] },
  sportsLead: { type: Object, required: true },
  sportsPair: { type: Array, default: () => [] },
  sportsSide: { type: Array, default: () => [] }
})
const { backendImageAtSize } = useBackendImage()

// পঠিত / আলোচিত / সুখবর ট্যাব
const bnNum = ['১', '২', '৩', '৪', '৫']
const activeTab = ref('')
watch(() => props.tabs, (list) => { if (!list.some((tab) => tab.key === activeTab.value)) activeTab.value = list[0]?.key || '' }, { immediate: true })
const currentTab = computed(() => props.tabs.find((t) => t.key === activeTab.value) || props.tabs[0] || { items: [] })
</script>

<style>
.pa-homepage .pa-sports-block { display: grid; grid-template-columns: minmax(0, 24fr) minmax(0, 76fr); margin-top: 28px; }
.pa-homepage .pa-tabs { min-width: 0; padding-right: 12px; border-top: 3px solid #999; border-right: 1px solid #d5d5d5; }
.pa-homepage .pa-tabs__head { display: flex; gap: 6px; border-bottom: 1px solid #d5d5d5; }
.pa-homepage .pa-tabs__head button { padding: 12px 10px 10px; border: 0; border-bottom: 2px solid transparent; background: transparent; color: #111; font: 600 13px/1.3 Shurjo, 'Noto Sans Bengali', sans-serif; cursor: pointer; }
.pa-homepage .pa-tabs__head button.is-active { border-bottom-color: #d71920; }
.pa-homepage .pa-tabs__head button:hover { color: #bd3131; }
.pa-homepage .pa-tabs__list { margin: 0; padding: 0; list-style: none; }
.pa-homepage .pa-tabs__list li { display: block; padding: 12px 0 14px; border-bottom: 1px solid #e2e2e2; }
.pa-homepage .pa-tabs__list li:last-child { border-bottom: 0; }
.pa-homepage .pa-tabs__num { display: block; margin-bottom: 8px; color: #8a8a8a; font-size: 30px; font-weight: 300; line-height: 1; }
.pa-homepage .pa-tabs__title { display: block; padding: 0; border: 0; background: transparent; color: #111; font: 500 13px/1.55 Shurjo, 'Noto Sans Bengali', sans-serif; text-align: left; cursor: pointer; }
.pa-homepage .pa-tabs__title:hover { color: #bd3131; }
.pa-homepage .pa-sports { min-width: 0; padding-left: 12px; border-top: 3px solid #999; }
.pa-homepage .pa-sec-title { display: flex; align-items: center; gap: 10px; margin: 10px 0 14px; font-size: 17px; font-weight: 600; }
.pa-homepage .pa-sec-dot { width: 14px; height: 14px; border-radius: 50%; background: #0b6fe0; }
.pa-homepage .pa-sports__grid { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr); gap: 0; }
.pa-homepage .pa-sports__main { min-width: 0; padding-right: 14px; border-right: 1px solid #d5d5d5; }
.pa-homepage .pa-sports__lead { position: relative; display: block; width: 100%; padding: 0; overflow: hidden; border: 0; background: #111; color: #fff; text-align: left; cursor: pointer; }
.pa-homepage .pa-sports__lead img { display: block; width: 100%; aspect-ratio: 1.5; object-fit: cover; }
.pa-homepage .pa-sports__lead-text { position: absolute; right: 0; bottom: 0; left: 0; padding: 60px 12px 10px; background: linear-gradient(transparent, rgba(0, 0, 0, .88)); font-size: 20px; font-weight: 600; line-height: 1.45; }
.pa-homepage .pa-sports__lead-text strong { color: #ffb400; }
.pa-homepage .pa-sports__lead-text time { display: block; margin-top: 2px; color: #ccc; font-size: 11px; font-weight: 400; }
.pa-homepage .pa-sports__pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 10px; padding-top: 14px; border-top: 2px solid #ccc; }
.pa-homepage .pa-sports__pair article { padding-right: 12px; }
.pa-homepage .pa-sports__pair article + article { padding-right: 0; padding-left: 12px; border-left: 1px solid #d5d5d5; }
.pa-homepage .pa-sports__pair-img, .pa-homepage .pa-sports__small-img { display: block; width: 100%; padding: 0; border: 0; background: transparent; cursor: pointer; }
.pa-homepage .pa-sports__pair-img img { display: block; width: 100%; aspect-ratio: 1.5; object-fit: cover; }
.pa-homepage .pa-sports__pair h3 { margin-top: 8px; font-size: 15px; font-weight: 600; line-height: 1.45; }
.pa-homepage .pa-sports__pair time { display: block; margin-top: 4px; }
.pa-homepage .pa-sports__side { min-width: 0; padding-left: 14px; }
.pa-homepage .pa-sports__space { width: 100%; aspect-ratio: 1.35; margin-bottom: 8px; }
.pa-homepage .pa-sports__small { display: grid; grid-template-columns: minmax(0, 1fr) 74px; gap: 10px; padding: 12px 0; border-bottom: 1px solid #e2e2e2; }
.pa-homepage .pa-sports__small:last-child { border-bottom: 0; }
.pa-homepage .pa-sports__small h3 { font-size: 14px; font-weight: 600; line-height: 1.45; }
.pa-homepage .pa-sports__small time { display: block; margin-top: 4px; }
.pa-homepage .pa-sports__small-img { width: 74px; }
.pa-homepage .pa-sports__small-img img { display: block; width: 74px; height: 50px; object-fit: cover; }
@media (max-width: 860px) {
  .pa-homepage .pa-sports-block { display: block; }
  .pa-homepage .pa-tabs { padding-right: 0; border-right: 0; }
  .pa-homepage .pa-sports { padding-left: 0; margin-top: 24px; }
  .pa-homepage .pa-sports__grid { display: block; }
  .pa-homepage .pa-sports__main { padding-right: 0; border-right: 0; }
  .pa-homepage .pa-sports__side { padding-left: 0; margin-top: 14px; }
}
</style>
