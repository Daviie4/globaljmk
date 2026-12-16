<script setup lang="ts">
const { site } = useAppConfig()
const whatsappHref = useWhatsAppUrl(
  'Hello Global JMK Auto, I am interested in one of your vehicles. I would like to get more information.',
)
</script>

<template>
  <footer class="site-footer">
    <div class="footer-wrap">
      <div class="footer-grid">
        <div class="footer-brand-col">
          <NuxtLink class="brand footer-brand" to="/">
            <img class="brand-logo" src="/images/global-jmk-logo.png" :alt="site.name" />
          </NuxtLink>
          <p class="footer-desc">
            {{ site.name.toUpperCase() }} — Mombasa, Kenya. Thoughtfully selected new and used
            vehicles with clear guidance and straightforward, personal service.
          </p>
          <div class="footer-contact-list">
            <span>{{ site.location }} · {{ site.hours }}</span>
            <span>
              <a :href="`tel:${site.phonePrimary}`">{{ site.phonePrimaryDisplay }}</a>
              <span aria-hidden="true"> | </span>
              <a :href="`tel:${site.phoneSecondary}`">{{ site.phoneSecondaryDisplay }}</a>
            </span>
            <a :href="whatsappHref" target="_blank" rel="noopener noreferrer">
              WhatsApp: {{ site.phoneSecondaryDisplay }} ↗
            </a>
            <a :href="`mailto:${site.email}`">{{ site.email }}</a>
          </div>
        </div>

        <div class="footer-col">
          <h5>Vehicles</h5>
          <ul>
            <li><NuxtLink to="/inventory">All Vehicles</NuxtLink></li>
            <li><NuxtLink to="/inventory?bodyType=SUV">SUVs</NuxtLink></li>
            <li><NuxtLink to="/inventory?bodyType=Sedan">Sedans</NuxtLink></li>
            <li><NuxtLink to="/inventory?bodyType=Pickup">Pickups</NuxtLink></li>
            <li><NuxtLink to="/inventory?bodyType=Luxury">Luxury</NuxtLink></li>
            <li><NuxtLink to="/inventory?tag=newArrival">New Arrivals</NuxtLink></li>
          </ul>
        </div>

        <div class="footer-col">
          <h5>Brands</h5>
          <ul>
            <li><NuxtLink to="/inventory?make=Toyota">Toyota</NuxtLink></li>
            <li><NuxtLink to="/inventory?make=Nissan">Nissan</NuxtLink></li>
            <li><NuxtLink to="/inventory?make=BMW">BMW</NuxtLink></li>
            <li><NuxtLink to="/inventory?make=Mercedes-Benz">Mercedes-Benz</NuxtLink></li>
            <li><NuxtLink to="/inventory?make=Lexus">Lexus</NuxtLink></li>
          </ul>
        </div>

        <div class="footer-col">
          <h5>Services</h5>
          <ul>
            <li><NuxtLink to="/financing">Financing</NuxtLink></li>
            <li><NuxtLink to="/sell">Sell Your Car</NuxtLink></li>
            <li><NuxtLink to="/sell">Trade-In Valuation</NuxtLink></li>
            <li><NuxtLink to="/contact">Delivery Enquiries</NuxtLink></li>
            <li><NuxtLink to="/contact">Book an Inspection</NuxtLink></li>
          </ul>
        </div>

        <div class="footer-col">
          <h5>Company</h5>
          <ul>
            <li><NuxtLink to="/">Home</NuxtLink></li>
            <li><NuxtLink to="/about">About Us</NuxtLink></li>
            <li><NuxtLink to="/contact">Contact</NuxtLink></li>
            <li><NuxtLink to="/contact">FAQ</NuxtLink></li>
            <li>
              <a :href="site.mapsUrl" target="_blank" rel="noopener noreferrer">Get Directions ↗</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© {{ new Date().getFullYear() }} {{ site.name }}. All rights reserved.</span>
        <span>{{ site.location }}</span>
      </div>
    </div>
  </footer>
</template>
