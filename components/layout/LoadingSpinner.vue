<template>
  <span class="loading-spinner" :class="{ 'loading-spinner--small': props.size === 'small', 'loading-spinner--local': props.track }" role="status" :aria-label="props.label">
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 3v5" opacity="1" />
      <path d="m28.5 5.3-2.5 4.3" opacity=".92" />
      <path d="m34.7 11.5-4.3 2.5" opacity=".84" />
      <path d="M37 20h-5" opacity=".76" />
      <path d="m34.7 28.5-4.3-2.5" opacity=".68" />
      <path d="m28.5 34.7-2.5-4.3" opacity=".6" />
      <path d="M20 37v-5" opacity=".52" />
      <path d="m11.5 34.7 2.5-4.3" opacity=".44" />
      <path d="m5.3 28.5 4.3-2.5" opacity=".36" />
      <path d="M3 20h5" opacity=".28" />
      <path d="m5.3 11.5 4.3 2.5" opacity=".2" />
      <path d="m11.5 5.3 2.5 4.3" opacity=".12" />
    </svg>
    <span class="sr-only">{{ props.label }}</span>
  </span>
</template>

<script setup>
const props = defineProps({
  label: { type: String, default: 'লোড হচ্ছে' },
  size: { type: String, default: 'normal' },
  track: { type: Boolean, default: true }
})

const activeLoadingSpinners = useState('active-loading-spinners', () => 0)
onMounted(() => { if (props.track) activeLoadingSpinners.value += 1 })
onBeforeUnmount(() => { if (props.track) activeLoadingSpinners.value = Math.max(0, activeLoadingSpinners.value - 1) })
</script>
