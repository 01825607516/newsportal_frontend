<script setup lang="ts">
import NewsDetailPage from '~/components/news/NewsDetailPage.vue'

definePageMeta({ key: 'news-detail' })

const route = useRoute()
const identifier = computed(() => String(route.params.newsSlug || '').trim())
</script>

<template>
  <NewsDetailPage :identifier="identifier" />
</template>
