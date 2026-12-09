<script setup lang="ts">
import NewsDetailPage from '~/components/news/NewsDetailPage.vue'

const route = useRoute()
const identifier = computed(() => String(route.params.newsSlug || '').trim())
</script>

<template>
  <NewsDetailPage :identifier="identifier" />
</template>
