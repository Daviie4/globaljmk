<script setup lang="ts">
const menuOpen = ref(false)
const whatsappHref = useWhatsAppUrl(
  'Hello Global JMK Auto, I would like to know more about your available vehicles.',
)

const links = [
  { label: 'Home', to: '/' },
  { label: 'Our cars', to: '/inventory' },
  { label: 'About us', to: '/about' },
  { label: 'Financing', to: '/financing' },
  { label: 'Sell your car', to: '/sell' },
  { label: 'Contact', to: '/contact' },
]
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <NuxtLink class="brand" to="/" aria-label="Global JMK Auto home" @click="menuOpen = false">
        <img class="brand-logo" src="/images/global-jmk-logo.png" alt="" />
      </NuxtLink>

      <button
        class="menu-toggle"
        type="button"
        :aria-expanded="menuOpen"
        aria-label="Toggle navigation"
        @click="menuOpen = !menuOpen"
      >
        <span></span><span></span>
      </button>

      <nav class="main-nav" :class="{ 'is-open': menuOpen }" aria-label="Main navigation">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          @click="menuOpen = false"
        >
          {{ link.label }}
        </NuxtLink>
        <a
          class="nav-cta"
          :href="whatsappHref"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="wa-dot"></span> Chat with us
        </a>
      </nav>
    </div>
  </header>
</template>
