<template>
  <div class="legacy-page">
    <main class="main oh" id="main">
      <section class="pa-homepage" aria-label="সংবাদ">
        <HomeTopGrid
          :top-stories="topStories"
          :lead-stories="leadStories"
          :secondary-lead-stories="secondaryLeadStories"
          :selected-stories="selectedStories"
          :latest-stories="latestStories"
        />
        <HomeTopics :topics="topics" />
        <HomeVideos :videos="videos" />
        <HomeStrip :strip-stories="stripStories" />
        <HomeSports :tabs="tabs" :sports-lead="sportsLead" :sports-pair="sportsPair" :sports-side="sportsSide" />
        <HomeBangladesh :bd-lead="bdLead" :bd-mid="bdMid" :bd-right="bdRight" :bd-stories="bdStories" />
        <HomeWorld :world-lead="worldLead" :world-cards="worldCards" />
        <HomeExtraSection v-for="sec in extraSections" :key="sec.id" :sec="sec" />
      </section>
    </main>
  </div>
</template>

<script setup>
// Ei file-e shudhu "ki ki section ache" ta joda hoy.
//   data / hisab  -> composables/useHomeFeed.js
//   UI + style    -> components/home/*.vue  (ar section layout: components/home/section/*.vue)
const {
  topStories, leadStories, secondaryLeadStories, selectedStories, latestStories,
  topics, videos, tabs, stripStories,
  sportsLead, sportsPair, sportsSide,
  bdLead, bdMid, bdRight, bdStories,
  worldLead, worldCards,
  extraSections
} = useHomeFeed()
const { settings: site, brandName } = useSiteSettings()

useLegacyPage({ title: 'News Home', font: 'https://fonts.googleapis.com/css?family=Roboto:400,700', color: null, body_class: 'style-default style-rounded', gmap: false })
useHead(() => ({
  title: site.value.web_title || brandName.value || 'News Home',
  htmlAttrs: { lang: 'bn' },
  meta: [
    { name: 'description', content: site.value.web_description || '' },
    { name: 'keywords', content: site.value.web_keyword || '' }
  ]
}))
</script>

<style scoped>
.legacy-page { --pa-w: min(1240px, calc(100% - clamp(24px, 4vw, 48px))); background: #fff; }
</style>
