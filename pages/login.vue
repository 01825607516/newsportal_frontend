<script setup lang="ts">
const route = useRoute()
const { user, init, login, register } = useReader()
const { brandName } = useSiteSettings()

const mode = ref<'login' | 'register'>(route.query.mode === 'register' ? 'register' : 'login')
const busy = ref(false)
const formError = ref('')
const fieldErrors = ref<Record<string, string>>({})

const loginForm = reactive({ identifier: '', password: '' })
const registerForm = reactive({ name: '', email: '', mobile: '', password: '', password_confirmation: '' })

const target = computed(() => safeRedirect(route.query.redirect))

function switchMode(next: 'login' | 'register') {
  mode.value = next
  formError.value = ''
  fieldErrors.value = {}
}

onMounted(async () => {
  await init()
  if (user.value) await navigateTo(target.value, { replace: true })
})

async function submit() {
  if (busy.value) return
  formError.value = ''
  fieldErrors.value = {}

  if (mode.value === 'register') {
    if (!registerForm.email.trim() && !registerForm.mobile.trim()) {
      fieldErrors.value = { email: 'ইমেইল অথবা মোবাইল — যেকোনো একটি দিন।' }
      return
    }
    if (registerForm.password !== registerForm.password_confirmation) {
      fieldErrors.value = { password_confirmation: 'পাসওয়ার্ড দুটি মিলছে না।' }
      return
    }
  }

  busy.value = true
  try {
    if (mode.value === 'login') await login(loginForm.identifier, loginForm.password)
    else await register({ ...registerForm })
    await navigateTo(target.value, { replace: true })
  } catch (error: any) {
    const info = readerError(error)
    formError.value = info.message
    fieldErrors.value = info.fields
    loginForm.password = ''
  } finally {
    busy.value = false
  }
}

useHead(() => ({
  title: `${mode.value === 'login' ? 'লগইন' : 'নতুন অ্যাকাউন্ট'}${brandName.value ? ` | ${brandName.value}` : ''}`,
  htmlAttrs: { lang: 'bn' }
}))
</script>

<template>
  <main class="auth-page">
    <div class="auth-card">
      <div class="auth-tabs" role="tablist">
        <button type="button" role="tab" :aria-selected="mode === 'login'" :class="{ 'is-active': mode === 'login' }" @click="switchMode('login')">লগইন</button>
        <button type="button" role="tab" :aria-selected="mode === 'register'" :class="{ 'is-active': mode === 'register' }" @click="switchMode('register')">নতুন অ্যাকাউন্ট</button>
      </div>

      <p class="auth-lead">{{ mode === 'login' ? 'খবর সংরক্ষণ করতে লগইন করুন।' : 'বিনামূল্যে অ্যাকাউন্ট খুলে পছন্দের খবর সংরক্ষণ করুন।' }}</p>

      <form class="auth-form" novalidate @submit.prevent="submit">
        <p v-if="formError" class="auth-error" role="alert">{{ formError }}</p>

        <template v-if="mode === 'login'">
          <label class="auth-field">
            <span>ইমেইল অথবা মোবাইল</span>
            <input v-model="loginForm.identifier" type="text" autocomplete="username" required :disabled="busy">
          </label>
          <label class="auth-field">
            <span>পাসওয়ার্ড</span>
            <input v-model="loginForm.password" type="password" autocomplete="current-password" required :disabled="busy">
          </label>
        </template>

        <template v-else>
          <label class="auth-field">
            <span>নাম</span>
            <input v-model="registerForm.name" type="text" autocomplete="name" maxlength="150" required :disabled="busy">
            <em v-if="fieldErrors.name">{{ fieldErrors.name }}</em>
          </label>
          <label class="auth-field">
            <span>ইমেইল</span>
            <input v-model="registerForm.email" type="email" autocomplete="email" :disabled="busy">
            <em v-if="fieldErrors.email">{{ fieldErrors.email }}</em>
          </label>
          <label class="auth-field">
            <span>মোবাইল</span>
            <input v-model="registerForm.mobile" type="tel" autocomplete="tel" placeholder="01XXXXXXXXX" :disabled="busy">
            <small>ইমেইল অথবা মোবাইল — যেকোনো একটি দিলেই হবে।</small>
            <em v-if="fieldErrors.mobile">{{ fieldErrors.mobile }}</em>
          </label>
          <label class="auth-field">
            <span>পাসওয়ার্ড</span>
            <input v-model="registerForm.password" type="password" autocomplete="new-password" minlength="8" required :disabled="busy">
            <small>কমপক্ষে ৮ অক্ষর।</small>
            <em v-if="fieldErrors.password">{{ fieldErrors.password }}</em>
          </label>
          <label class="auth-field">
            <span>পাসওয়ার্ড আবার দিন</span>
            <input v-model="registerForm.password_confirmation" type="password" autocomplete="new-password" required :disabled="busy">
            <em v-if="fieldErrors.password_confirmation">{{ fieldErrors.password_confirmation }}</em>
          </label>
        </template>

        <button class="auth-submit" type="submit" :disabled="busy">
          {{ busy ? 'অপেক্ষা করুন…' : mode === 'login' ? 'লগইন করুন' : 'অ্যাকাউন্ট খুলুন' }}
        </button>
      </form>

      <p class="auth-switch">
        <template v-if="mode === 'login'">অ্যাকাউন্ট নেই? <button type="button" @click="switchMode('register')">নতুন অ্যাকাউন্ট খুলুন</button></template>
        <template v-else>আগেই অ্যাকাউন্ট আছে? <button type="button" @click="switchMode('login')">লগইন করুন</button></template>
      </p>
    </div>
  </main>
</template>

<style scoped>
.auth-page { min-height: 60vh; padding: 2.5rem 1rem 4rem; background: #fff; color: #1d1d1f; font-family: 'Noto Sans Bengali', Shurjo, sans-serif; }
.auth-card { width: min(100%, 440px); margin: 0 auto; padding: 1.6rem 1.6rem 1.4rem; border: 1px solid #e3e3e3; border-top: 3px solid #d71920; background: #fff; }
.auth-tabs { display: flex; gap: 1.4rem; margin-bottom: 1rem; border-bottom: 1px solid #ddd; }
.auth-tabs button { margin-bottom: -1px; padding: .5rem 0; border: 0; border-bottom: 3px solid transparent; background: none; color: #666; font: inherit; font-size: 1.05rem; font-weight: 700; cursor: pointer; }
.auth-tabs button.is-active { border-bottom-color: #d71920; color: #111; }
.auth-lead { margin: 0 0 1.1rem; color: #555; font-size: .95rem; }
.auth-form { display: grid; gap: .9rem; }
.auth-field { display: grid; gap: .3rem; font-size: .92rem; font-weight: 500; }
.auth-field input { width: 100%; height: auto; margin: 0; padding: .6rem .7rem; border: 1px solid #cfcfcf; border-radius: 3px; background: #fff; color: #111; font: inherit; font-size: 1rem; }
.auth-field input:focus { border-color: #d71920; outline: 2px solid rgba(215, 25, 32, .18); }
.auth-field small { color: #777; font-weight: 400; font-size: .8rem; }
.auth-field em { color: #b9151b; font-style: normal; font-size: .84rem; }
.auth-error { margin: 0; padding: .6rem .8rem; border-left: 3px solid #d71920; background: #fff3f3; color: #8f1217; font-size: .92rem; }
.auth-submit { padding: .7rem 1rem; border: 1px solid #d71920; border-radius: 3px; background: #d71920; color: #fff; font: inherit; font-size: 1rem; font-weight: 700; cursor: pointer; }
.auth-submit:hover:not(:disabled) { background: #b9151b; }
.auth-submit:disabled { opacity: .65; cursor: progress; }
.auth-switch { margin: 1.1rem 0 0; color: #555; font-size: .92rem; text-align: center; }
.auth-switch button { padding: 0; border: 0; background: none; color: #bd3131; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
</style>
