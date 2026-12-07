<template>
  <span class="save-wrap">
  <button
    class="save-btn"
    :class="{ 'is-saved': saved, 'save-btn--icon': variant === 'icon', 'is-busy': busy }"
    type="button"
    :aria-pressed="saved"
    :aria-label="saved ? 'সংরক্ষণ বাতিল করুন' : 'খবরটি সংরক্ষণ করুন'"
    :title="saved ? 'সংরক্ষণ বাতিল করুন' : 'খবরটি সংরক্ষণ করুন'"
    @click.prevent.stop="onClick"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z" />
    </svg>
    <span v-if="variant === 'label'">{{ saved ? 'সংরক্ষিত' : 'সংরক্ষণ করুন' }}</span>
  </button>
  <span v-if="failed" class="save-btn__error" role="alert">সংরক্ষণ করা যায়নি</span>
  </span>
</template>

<script setup>
// <SaveButton :news-id="story.id" />                (icon only, for cards)
// <SaveButton :news-id="article.id" variant="label" /> (icon + text, for the article page)
const props = defineProps({
  newsId: { type: [String, Number], required: true },
  variant: { type: String, default: 'icon' }
})

const route = useRoute()
const { isSaved, toggleSave } = useReader()
const saved = computed(() => isSaved(props.newsId))
const busy = ref(false)
const failed = ref(false)

async function onClick() {
  if (busy.value) return
  busy.value = true
  failed.value = false
  const result = await toggleSave(props.newsId)
  busy.value = false
  if (result === 'login') {
    await navigateTo({ path: '/login', query: { redirect: route.fullPath } })
  } else if (result === 'error') {
    failed.value = true
    setTimeout(() => { failed.value = false }, 3000)
  }
}
</script>

<style scoped>
.save-wrap { display: inline-flex; align-items: center; }
.save-btn { display: inline-flex; align-items: center; gap: .4rem; padding: .35rem .7rem; border: 1px solid #dedede; border-radius: 999px; background: #fff; color: #333; font: inherit; font-size: .88rem; line-height: 1; cursor: pointer; transition: border-color .2s ease, background .2s ease, color .2s ease; }
.save-btn svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
.save-btn:hover { border-color: #d71920; background: #fff7f7; color: #b9151b; }
.save-btn:focus-visible { outline: 2px solid #d71920; outline-offset: 2px; }
.save-btn.is-saved { border-color: #d71920; color: #d71920; }
.save-btn.is-saved svg { fill: currentColor; }
.save-btn.is-busy { opacity: .6; cursor: progress; }
.save-btn--icon { width: 34px; height: 34px; justify-content: center; padding: 0; background: rgba(255, 255, 255, .92); box-shadow: 0 1px 4px rgba(0, 0, 0, .25); }
.save-btn__error { margin-left: .5rem; color: #b9151b; font-size: .8rem; }
</style>
