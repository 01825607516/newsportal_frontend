<template>
  <SectionPage :slug="slug" />
</template>

<script setup>
const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
await navigateTo(
  slug.value === 'latest'
    ? { path: '/collection/latest', query: route.query }
    : { path: `/${slug.value}`, query: route.query },
  { redirectCode: 301 }
)
</script>
