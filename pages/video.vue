<script setup lang="ts">
import VideoDetailPage from '~/components/news/VideoDetailPage.vue'

const route = useRoute()
const identifier = computed(() => String(route.query.id || '').trim())
const hasNestedVideoRoute = computed(() => Boolean(route.params.videoSlug))
</script>

<template>
  <NuxtPage v-if="hasNestedVideoRoute" />
  <VideoDetailPage v-if="identifier" :identifier="identifier" />
  <SectionPage v-else-if="!hasNestedVideoRoute" slug="video" />
</template>
