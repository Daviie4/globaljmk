<template>
  <footer class="site-footer">
    <NuxtLink class="brand footer-brand" to="/">
      <img class="brand-logo" src="/images/global-jmk-logo.png" alt="Global JMK Auto" />
    </NuxtLink>
    <nav class="footer-links" aria-label="Footer navigation">
      <NuxtLink to="/inventory">Browse cars</NuxtLink>
      <NuxtLink to="/financing">Financing</NuxtLink>
      <NuxtLink to="/sell">Sell your car</NuxtLink>
      <NuxtLink to="/contact">Contact</NuxtLink>
    </nav>
    <span class="copyright">© {{ new Date().getFullYear() }} Global JMK Auto</span>
  </footer>
</template>
