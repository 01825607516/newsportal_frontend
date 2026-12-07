<template>
  <aside v-if="client && slot" class="google-ad-slot" aria-label="Advertisement">
    <ins
      class="adsbygoogle"
      style="display:block"
      :data-ad-client="client"
      :data-ad-slot="slot"
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  </aside>
</template>

<script setup>
const config = useRuntimeConfig()
const client = String(config.public.adsenseClient || '')
const slot = String(config.public.adsenseRightColumnSlot || '')

onMounted(() => {
  if (!client || !slot) return

  let script = document.getElementById('google-adsense-script')
  if (!script) {
    script = document.createElement('script')
    script.id = 'google-adsense-script'
    script.async = true
    script.crossOrigin = 'anonymous'
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`
    document.head.appendChild(script)
  }

  const adsbygoogle = window.adsbygoogle || []
  adsbygoogle.push({})
  window.adsbygoogle = adsbygoogle
})
</script>

<style scoped>
.google-ad-slot { width: 100%; min-width: 0; margin: 18px 0; overflow: hidden; text-align: center; }
.adsbygoogle { display: block; width: 100%; min-height: 100px; }
</style>
