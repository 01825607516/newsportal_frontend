<template>
  <section :id="sec.id" class="pa-sec pa-anchor" :class="{ 'pa-sec--category-directory': sec.layout === 'categoryDirectory' }" :aria-label="sec.title">
    <h2 v-if="sec.layout !== 'categoryDirectory'" class="pa-bd__title"><span>{{ sec.title }} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg></span></h2>
    <HomeSectionCategoryDirectory v-if="sec.layout === 'categoryDirectory'" :sec="sec" />
    <HomeSectionTrio v-else-if="sec.layout === 'trio'" :sec="sec" />
    <HomeSectionOpinion v-else-if="sec.layout === 'opinion'" :sec="sec" />
    <HomeSectionBusiness v-else-if="sec.layout === 'business'" :sec="sec" />
    <HomeSectionPhotos v-else-if="sec.layout === 'photos'" :sec="sec" />
    <HomeSectionOtherCards v-else-if="sec.layout === 'otherCards'" :sec="sec" />
    <HomeSectionCards v-else :sec="sec" />
  </section>
</template>

<script setup>
defineProps({
  sec: { type: Object, required: true }
})
</script>
