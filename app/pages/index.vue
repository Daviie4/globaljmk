<script setup lang="ts">
import type { Vehicle } from '../types/vehicle'

const { data: inventoryData, error: inventoryError } = await useFetch<Vehicle[]>('/api/vehicles')
const inventory = computed(() => inventoryData.value ?? [])
const featuredVehicles = computed(() =>
  inventory.value
    .filter((vehicle) => vehicle.tags.includes('featured') && vehicle.status !== 'reserved')
    .slice(0, 3),
)
const makes = computed(() => [...new Set(inventory.value.map((vehicle) => vehicle.make))].sort())
const search = reactive({ make: '', bodyType: '' })

function searchCars() {
  const query: Record<string, string> = {}
  if (search.make) query.make = search.make
  if (search.bodyType) query.bodyType = search.bodyType
  navigateTo({ path: '/inventory', query })
}

useHead({
  title: 'Global JMK Auto | Quality Cars for Sale in Mombasa',
  meta: [
    {
      name: 'description',
      content:
        'Discover quality vehicles at Global JMK Auto in Mombasa, Kenya. Browse available cars and enquire directly with our team.',
    },
  ],
})
</script>

<template>
  <div>
    <section id="top" class="hero">
      <div class="hero-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> YOUR NEXT DRIVE STARTS HERE</div>
        <h1>Find a car<br />that feels <em>right.</em></h1>
        <p class="hero-description">
          Thoughtfully selected cars, honest guidance, and a team that makes buying simpler.
          Right here in Mombasa.
        </p>
        <div class="hero-actions">
          <NuxtLink class="button button-dark" to="/inventory">Explore our cars <span aria-hidden="true">↗</span></NuxtLink>
          <a class="text-link" href="tel:+254727907051">Talk to a specialist <span>→</span></a>
        </div>
        <div class="hero-note">
          <span class="note-icon">✳</span>
          <span>Local expertise. Personal service.<br /><strong>Good cars, no guesswork.</strong></span>
        </div>
      </div>

      <div class="hero-visual">
        <img
          src="https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1500&q=85"
          alt="Premium SUV ready for the road"
          fetchpriority="high"
        />
        <div class="hero-image-shade"></div>
        <div class="hero-image-label">
          <span>THE JMK DIFFERENCE</span>
          <strong>Made for the<br />way you move.</strong>
        </div>
        <div class="hero-count">
          <span class="count-icon">✦</span>
          <span><strong>{{ inventory.length }} vehicles</strong><small>ready to explore</small></span>
        </div>
        <div class="hero-location"><span></span> GANJONI, MOMBASA</div>
      </div>

      <form class="hero-search" @submit.prevent="searchCars">
        <div class="search-intro">
          <span class="search-icon">⌕</span>
          <span><strong>Find your kind of car</strong><small>Start with what matters to you</small></span>
        </div>
        <label class="search-field">
          <span>MAKE</span>
          <select v-model="search.make" aria-label="Choose make">
            <option value="">Any make</option>
            <option v-for="make in makes" :key="make" :value="make">{{ make }}</option>
          </select>
        </label>
        <label class="search-field">
          <span>BODY TYPE</span>
          <select v-model="search.bodyType" aria-label="Choose body type">
            <option value="">Any type</option>
            <option v-for="type in ['SUV', 'Sedan', 'Hatchback', 'Pickup', 'Luxury']" :key="type">
              {{ type }}
            </option>
          </select>
        </label>
        <button class="button button-accent search-submit" type="submit">Find a car <span aria-hidden="true">→</span></button>
      </form>
    </section>

    <section class="trust-strip" aria-label="Our service highlights">
      <div class="trust-item"><span>01</span><strong>Mombasa based</strong><small>Local people, local knowledge</small></div>
      <div class="trust-item"><span>02</span><strong>Carefully selected</strong><small>Quality and value come first</small></div>
      <div class="trust-item"><span>03</span><strong>Here to help</strong><small>Clear answers, every step</small></div>
      <div class="trust-item"><span>04</span><strong>Easy to reach</strong><small>Call or WhatsApp our team</small></div>
    </section>

    <section class="section featured-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow"><span class="eyebrow-line"></span> A FEW GOOD PICKS</span>
          <h2>Worth a closer look.</h2>
          <p>A small selection from the cars currently available at Global JMK Auto.</p>
        </div>
        <NuxtLink class="text-link desktop-link" to="/inventory">View all {{ inventory.length }} cars <span>→</span></NuxtLink>
      </div>
      <p v-if="inventoryError" class="catalog-error" role="alert">
        Vehicle listings could not be loaded. Please try again later or contact our team.
      </p>
      <div class="vehicle-grid featured-grid">
        <VehicleCard v-for="vehicle in featuredVehicles" :key="vehicle.id" :vehicle="vehicle" />
      </div>
      <NuxtLink class="button button-outline mobile-all-cars" to="/inventory">Browse all cars <span>→</span></NuxtLink>
    </section>

    <section class="home-about">
      <div class="home-about-copy">
        <span class="eyebrow"><span class="eyebrow-line"></span> THE GLOBAL JMK WAY</span>
        <h2>Good service<br />should come<br /><em>standard.</em></h2>
        <p>
          Buying a car is a big decision. We keep the process personal, answer your questions
          clearly, and help you find a vehicle that fits your life.
        </p>
        <NuxtLink class="button button-dark" to="/about">Get to know us <span>↗</span></NuxtLink>
      </div>
      <div class="home-about-image">
        <img
          src="https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1200&q=85"
          alt="A car on a scenic road"
          loading="lazy"
        />
      </div>
    </section>

    <section class="home-services">
      <div>
        <span class="eyebrow"><span class="eyebrow-line"></span> HERE FOR THE WHOLE JOURNEY</span>
        <h2>More than finding a car.</h2>
      </div>
      <NuxtLink to="/financing"><strong>Financing options</strong><span>Explore monthly estimates and learn how we can help. ↗</span></NuxtLink>
      <NuxtLink to="/sell"><strong>Sell or trade in</strong><span>Tell us about your car and request a valuation. ↗</span></NuxtLink>
    </section>
  </div>
</template>
