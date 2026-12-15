<script setup lang="ts">
import NewsDetailPage from '~/components/news/NewsDetailPage.vue'

definePageMeta({ key: 'news-detail' })

const route = useRoute()
const identifier = computed(() => String(route.params.newsSlug || '').trim())
const categorySlug = computed(() => String(route.params.category || '').trim())
const { categories } = useNewsFeed()
const menuItems = useMenu(categories)
const activeCategory = computed(() => menuItems.value.find((item) => item.slug === categorySlug.value))
const activeSubcategory = computed(() => activeCategory.value?.children.find((child) =>
  child.slug === identifier.value
))
</script>

<template>
  <SectionPage
    v-if="activeSubcategory"
    :slug="categorySlug"
    :sub-slug="activeSubcategory.slug"
  />
  <NewsDetailPage v-else :identifier="identifier" />
</template>
