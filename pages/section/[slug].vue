<template>
  <SectionPage :slug="slug" />
</template>

<script setup>
const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
</script>
