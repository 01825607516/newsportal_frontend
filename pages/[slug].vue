<script setup>
const route = useRoute()
const slug = computed(() => String(route.params.slug))
if (slug.value === 'latest') {
  await navigateTo('/collection/latest', { redirectCode: 301 })
}
</script>

<template>
  <SectionPage :slug="slug" />
</template>
