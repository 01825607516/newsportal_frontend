<script setup lang="ts">
import NewsDetailPage from '~/components/news/NewsDetailPage.vue'

const route = useRoute()
const identifier = computed(() => String(route.query.id || '').trim())
</script>

<template>
  <NewsDetailPage :identifier="identifier" />
</template>
