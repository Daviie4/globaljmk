<script setup lang="ts">
useHead({
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})

const { site } = useAppConfig()
const supabase = useNuxtApp().$supabase
const signingOut = ref(false)
const errorMessage = ref('')

async function signOut() {
  if (!supabase) {
    errorMessage.value = 'Supabase is not configured.'
    return
  }

  signingOut.value = true
  const { error } = await supabase.auth.signOut()
  signingOut.value = false

  if (error) {
    errorMessage.value = error.message
    return
  }

  await navigateTo('/admin/login')
}
</script>

<template>
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <div class="admin-brand-row">
        <NuxtLink class="admin-brand" to="/admin">
          <img src="/images/global-jmk-logo.png" :alt="site.name" />
          <span>ADMIN PORTAL</span>
        </NuxtLink>
        <button
          class="admin-mobile-signout"
          type="button"
          :disabled="signingOut"
          @click="signOut"
        >
          {{ signingOut ? 'Signing out…' : 'Sign out' }}
        </button>
      </div>
      <div class="admin-nav-label">WORKSPACE</div>
      <nav class="admin-nav" aria-label="Admin navigation">
        <NuxtLink to="/admin" exact-active-class="active"><span>▦</span> Overview</NuxtLink>
        <NuxtLink to="/admin/vehicles/new"><span>＋</span> Add a vehicle</NuxtLink>
        <NuxtLink to="/inventory" target="_blank"><span>↗</span> View public site</NuxtLink>
      </nav>
      <div class="admin-sidebar-bottom">
        <a :href="`mailto:${site.email}`"><span>?</span> Need help?</a>
        <button type="button" :disabled="signingOut" @click="signOut">
          <span>↪</span>{{ signingOut ? 'Signing out…' : 'Sign out' }}
        </button>
        <p v-if="errorMessage" class="admin-inline-error">{{ errorMessage }}</p>
      </div>
    </aside>
    <div class="admin-main">
      <header class="admin-topbar">
        <span>Global JMK Auto <span aria-hidden="true">/</span> Admin</span>
        <span class="admin-secure"><i></i> Secure workspace</span>
      </header>
      <main class="admin-content">
        <slot />
      </main>
    </div>
  </div>
</template>
