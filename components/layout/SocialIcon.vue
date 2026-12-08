<script setup lang="ts">
type SocialPlatform = 'facebook' | 'twitter' | 'instagram' | 'youtube' | 'linkedin' | 'tiktok'

defineProps<{ platform: SocialPlatform }>()
</script>

<template>
  <svg class="social-icon" :class="`social-icon--${platform}`" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path v-if="platform === 'facebook'" d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" />
    <path v-else-if="platform === 'twitter'" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.4 5.4 22H2.2l7.3-8.3L1.8 2h6.4l4.4 7L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.4L17.8 20Z" />
    <template v-else-if="platform === 'instagram'">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2" />
      <circle cx="17.5" cy="6.8" r="1" />
    </template>
    <template v-else-if="platform === 'youtube'">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.7 31.7 0 0 0 0 12s0 3.8.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-2 .5-5.8.5-5.8s0-3.8-.5-5.8Z" />
      <path d="m9.6 15.9 6.3-3.9-6.3-3.9v7.8Z" fill="#f00000" />
    </template>
    <path v-else-if="platform === 'linkedin'" d="M5.2 3.6a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2ZM3.3 9h3.8v12H3.3Zm6.2 0h3.6v1.6h.1c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.5V21h-3.8v-6c0-1.4 0-3.2-1.9-3.2s-2.2 1.5-2.2 3.1V21H9.5V9Z" />
    <path v-else d="M19.6 5.8a5.6 5.6 0 0 1-3.4-3.6V2h-3.7v13.6a2.5 2.5 0 1 1-2.5-2.5c.4 0 .8.1 1.1.2V9.5a6.8 6.8 0 1 0 5.1 6.6V9.2a9.2 9.2 0 0 0 5.2 1.6V7.1c-.7 0-1.3-.4-1.8-1.3Z" />
  </svg>
</template>

<style scoped>
.social-icon { display: block; width: 1em; height: 1em; fill: currentColor; }
</style>
