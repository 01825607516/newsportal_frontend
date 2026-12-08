<template>
  <section v-if="topics.length" class="pa-topics" aria-label="আলোচিত বিষয়">
    <strong class="pa-topics__label">আলোচিত বিষয়:</strong>
    <ul ref="topicsRef" class="pa-topics__list">
      <li v-for="topic in topics" :key="topic.id">
        <NuxtLink class="pa-topics__chip" :to="topicLink(topic)">{{ topic.name }}</NuxtLink>
      </li>
    </ul>
    <div class="pa-topics__nav">
      <button type="button" aria-label="আগের বিষয়" @click="scrollTopics(-1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" aria-label="পরের বিষয়" @click="scrollTopics(1)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
  </section>
</template>

<script setup>
defineProps({
  topics: { type: Array, default: () => [] }
})

const topicsRef = ref(null)
const scrollTopics = (dir) => topicsRef.value?.scrollBy({ left: dir * 360, behavior: 'smooth' })
const topicLink = (topic) => `/topic/${encodeURIComponent(topic.name)}`
</script>

<style>
.pa-homepage .pa-topics { display: flex; align-items: center; gap: 12px; margin-top: 44px; padding-bottom: 30px; }
.pa-homepage .pa-topics__label { flex: 0 0 auto; font-size: 15px; font-weight: 700; }
.pa-homepage .pa-topics__list { display: flex; flex: 1 1 auto; min-width: 0; gap: 9px; margin: 0; padding: 0; overflow-x: auto; list-style: none; scrollbar-width: none; }
.pa-homepage .pa-topics__list::-webkit-scrollbar { display: none; }
.pa-homepage .pa-topics__chip { display: block; padding: 7px 14px; border: 1px solid #dcdcdc; border-radius: 999px; background: #f3f3f3; color: #222; font-size: 14px; line-height: 1.4; text-decoration: none; white-space: nowrap; }
.pa-homepage .pa-topics__chip:hover { border-color: #bd3131; color: #bd3131; }
.pa-homepage .pa-topics__nav { display: flex; flex: 0 0 auto; gap: 10px; }
.pa-homepage .pa-topics__nav button { display: grid; width: 30px; height: 30px; place-items: center; padding: 0; border: 1.5px solid #111; border-radius: 50%; background: #fff; cursor: pointer; }
.pa-homepage .pa-topics__nav svg { width: 16px; height: 16px; fill: none; stroke: #111; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
@media (max-width: 680px) {
  .pa-homepage .pa-topics { margin-top: 28px; padding-bottom: 20px; }
  .pa-homepage .pa-topics__label { display: none; }
  .pa-homepage .pa-topics__nav { display: none; }
}
</style>
