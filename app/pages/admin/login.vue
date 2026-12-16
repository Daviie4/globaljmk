<script setup lang="ts">
definePageMeta({ layout: false })

const route = useRoute()
const config = useRuntimeConfig()
const supabase = useNuxtApp().$supabase
const email = ref('')
const password = ref('')
const submitting = ref(false)
const errorMessage = ref(
  route.query.error === 'not-admin'
    ? 'This account does not have administrator access.'
    : '',
)
const isConfigured = computed(
  () => Boolean(config.public.supabaseUrl && config.public.supabaseAnonKey),
)

onMounted(async () => {
  if (!supabase) return
  const { data } = await supabase.auth.getUser()
  if (data.user?.app_metadata.role === 'admin') {
    await navigateTo('/admin')
  }
})

async function signIn() {
  errorMessage.value = ''
  if (!supabase) {
    errorMessage.value = 'Add the Supabase URL and anon key to your environment before signing in.'
    return
  }

  submitting.value = true
  const { error } = await supabase.auth.signInWithPassword({
    email: email.value.trim(),
    password: password.value,
  })

  if (error) {
    submitting.value = false
    errorMessage.value = error.message
    return
  }

  const { data, error: userError } = await supabase.auth.getUser()
  submitting.value = false

  if (userError || !data.user) {
    errorMessage.value = userError?.message || 'Could not verify the signed-in account.'
    return
  }

  if (data.user.app_metadata.role !== 'admin') {
    await supabase.auth.signOut()
    errorMessage.value = 'This account does not have administrator access.'
    return
  }

  const redirect = route.query.redirect
  const destination =
    typeof redirect === 'string' && redirect.startsWith('/admin') && !redirect.startsWith('//')
      ? redirect
      : '/admin'
  await navigateTo(destination)
}

useHead({
  title: 'Admin sign in | Global JMK Auto',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})
</script>

<template>
  <main class="admin-login-page">
    <section class="admin-login-card">
      <NuxtLink to="/" class="admin-login-logo">
        <img src="/images/global-jmk-logo.png" alt="Global JMK Auto" />
      </NuxtLink>
      <span class="admin-login-kicker">PRIVATE WORKSPACE</span>
      <h1>Welcome back.</h1>
      <p class="admin-login-subtitle">Sign in to manage your vehicle inventory.</p>

      <div v-if="!isConfigured" class="admin-config-notice" role="status">
        <strong>Supabase setup required</strong>
        <span>Configure the Supabase environment variables and run the database setup before signing in.</span>
      </div>

      <form class="admin-login-form" @submit.prevent="signIn">
        <label>
          <span>Email address</span>
          <input v-model.trim="email" type="email" autocomplete="username" required />
        </label>
        <label>
          <span>Password</span>
          <input v-model="password" type="password" autocomplete="current-password" required />
        </label>
        <p v-if="errorMessage" class="admin-form-error" role="alert">{{ errorMessage }}</p>
        <button class="admin-primary-button" type="submit" :disabled="submitting || !isConfigured">
          {{ submitting ? 'Signing in…' : 'Sign in securely' }}
        </button>
      </form>

      <NuxtLink class="admin-back-link" to="/">← Back to Global JMK Auto</NuxtLink>
    </section>
  </main>
</template>
