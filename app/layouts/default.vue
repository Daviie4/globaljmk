<script setup lang="ts">
const whatsappHref = useWhatsAppUrl(
  'Hello Global JMK Auto, I would like to know more about your available vehicles.',
)
</script>

<template>
  <div>
    <SiteHeader />
    <main>
      <slot />
    </main>
    <SiteFooter />
    <a
      class="mobile-whatsapp"
      :href="whatsappHref"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
    >
      <span aria-hidden="true">◉</span> Chat with us
    </a>
  </div>
</template>
