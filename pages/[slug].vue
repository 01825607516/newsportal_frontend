<script setup>
const route = useRoute()
</script>

<template>
  <SectionPage :slug="String(route.params.slug)" />
</template>
