<template>
  <div>
    <SiteHeader />
    <main>
      <slot />
    </main>
    <SiteFooter />
    <a
      class="mobile-whatsapp"
      href="https://wa.me/254737579415?text=Hello%20Global%20JMK%20Auto%2C%20I%20would%20like%20to%20know%20more%20about%20your%20available%20vehicles."
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
    >
      <span aria-hidden="true">◉</span> Chat with us
    </a>
  </div>
</template>
