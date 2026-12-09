<script setup lang="ts">
import VideoDetailPage from '~/components/news/VideoDetailPage.vue'

const route = useRoute()
const identifier = computed(() => String(route.params.videoSlug || '').trim())
</script>

<template>
  <VideoDetailPage :identifier="identifier" />
</template>
