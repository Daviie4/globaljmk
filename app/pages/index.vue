<script setup lang="ts">
import type { Vehicle } from '../types/vehicle'

const { site } = useAppConfig()
const { data: inventoryData, error: inventoryError } = await useFetch<Vehicle[]>('/api/vehicles')
const inventory = computed(() => inventoryData.value ?? [])
const vehicleSections = computed(() => {
  const availableVehicles = inventory.value.filter(
    (vehicle) => vehicle.status !== 'reserved' && vehicle.status !== 'sold',
  )

  return [
    {
      eyebrow: 'HANDPICKED FOR YOU',
      title: 'Featured Vehicles',
      description: 'A few standout cars currently available at Global JMK Auto.',
      tag: 'featured',
      matches: (vehicle: Vehicle) => vehicle.tags.includes('featured'),
    },
    {
      eyebrow: 'JUST ARRIVED',
      title: 'New Arrivals',
      description: 'Take a look at the latest additions to our showroom.',
      tag: 'newArrival',
      matches: (vehicle: Vehicle) => vehicle.tags.includes('newArrival') || vehicle.status === 'new',
    },
    {
      eyebrow: 'ROOM FOR EVERYONE',
      title: 'Family Cars',
      description: 'Comfortable, practical choices for everyday family journeys.',
      tag: 'familyCar',
      matches: (vehicle: Vehicle) => vehicle.tags.includes('familyCar'),
    },
    {
      eyebrow: 'COMFORT AND CAPABILITY',
      title: 'Premium SUVs',
      description: 'Refined SUVs selected for comfort, space, and capability.',
      tag: 'premiumSUV',
      matches: (vehicle: Vehicle) => vehicle.tags.includes('premiumSUV'),
    },
    {
      eyebrow: 'READY FOR THE JOB',
      title: 'Pickups and Trucks',
      description: 'Versatile vehicles with the strength to work hard.',
      tag: 'pickup',
      matches: (vehicle: Vehicle) =>
        vehicle.tags.includes('pickup') || /pickup|truck/i.test(vehicle.bodyType),
    },
  ]
    .map((section) => ({
      ...section,
      vehicles: availableVehicles.filter(section.matches).slice(0, 3),
    }))
    .filter((section) => section.vehicles.length > 0)
})
const makes = computed(() => [...new Set(inventory.value.map((vehicle) => vehicle.make))].sort())
const bodyTypes = computed(() =>
  [...new Set(inventory.value.map((vehicle) => vehicle.bodyType).filter(Boolean))].sort(),
)
const brandLogos = [
  { name: 'Toyota', slug: 'toyota', color: 'eb0a1e' },
  { name: 'Nissan', slug: 'nissan', color: 'c3002f' },
  { name: 'Honda', slug: 'honda', color: 'cc0000' },
  { name: 'Mitsubishi', slug: 'mitsubishi', color: 'e60012' },
  { name: 'Mazda', slug: 'mazda', color: '0066b1' },
  { name: 'Subaru', slug: 'subaru', color: '0068b3' },
  { name: 'Volkswagen', slug: 'volkswagen', color: '001e50' },
  { name: 'BMW', slug: 'bmw', color: '0066b1' },
]
const search = reactive({ make: '', bodyType: '' })

function searchCars() {
  const query: Record<string, string> = {}
  if (search.make) query.make = search.make
  if (search.bodyType) query.bodyType = search.bodyType
  navigateTo({ path: '/inventory', query })
}

const pageTitle = 'Global JMK Auto | Quality Cars for Sale in Mombasa'
const pageDescription =
  'Discover quality vehicles at Global JMK Auto in Mombasa, Kenya. Browse available cars and enquire directly with our team.'

useHead({
  title: pageTitle,
  meta: [
    { name: 'description', content: pageDescription },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDescription },
    { property: 'og:type', content: 'website' },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'AutoDealer',
        name: site.name,
        telephone: site.phonePrimary,
        email: site.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Ganjoni',
          addressLocality: 'Mombasa',
          addressCountry: 'KE',
        },
        openingHours: 'Mo-Sa 08:00-18:30',
      }),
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
          <a class="text-link" :href="`tel:${site.phonePrimary}`">Talk to a specialist <span>→</span></a>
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
            <option v-for="type in bodyTypes" :key="type" :value="type">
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

    <section class="brand-marquee" aria-labelledby="brand-marquee-title">
      <div class="brand-marquee-heading">
        <span id="brand-marquee-title">Brands we deal with</span>
        <small>Quality choices across trusted makes</small>
      </div>
      <div class="brand-marquee-window">
        <div class="brand-marquee-track">
          <div class="brand-marquee-group">
            <div v-for="brand in brandLogos" :key="brand.name" class="brand-logo-item">
              <img
                :src="`https://cdn.simpleicons.org/${brand.slug}/${brand.color}`"
                :alt="`${brand.name} logo`"
                loading="lazy"
              />
              <span>{{ brand.name }}</span>
            </div>
          </div>
          <div class="brand-marquee-group" aria-hidden="true">
            <div v-for="brand in brandLogos" :key="brand.name" class="brand-logo-item">
              <img
                :src="`https://cdn.simpleicons.org/${brand.slug}/${brand.color}`"
                alt=""
                loading="lazy"
              />
              <span>{{ brand.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <template v-for="(section, index) in vehicleSections" :key="section.tag">
      <section class="section featured-section" :class="{ 'category-section': index > 0 }">
        <div class="section-heading">
          <div>
            <span class="eyebrow"><span class="eyebrow-line"></span> {{ section.eyebrow }}</span>
            <h2>{{ section.title }}</h2>
            <p>{{ section.description }}</p>
          </div>
          <NuxtLink class="text-link desktop-link" :to="{ path: '/inventory', query: { tag: section.tag } }">
            View all {{ section.title.toLowerCase() }} <span>→</span>
          </NuxtLink>
        </div>
        <p v-if="index === 0 && inventoryError" class="catalog-error" role="alert">
          Vehicle listings could not be loaded. Please try again later or contact our team.
        </p>
        <div class="vehicle-grid featured-grid">
          <VehicleCard v-for="vehicle in section.vehicles" :key="vehicle.id" :vehicle="vehicle" />
        </div>
        <NuxtLink
          class="button button-outline mobile-all-cars"
          :to="{ path: '/inventory', query: { tag: section.tag } }"
        >Browse {{ section.title.toLowerCase() }} <span>→</span></NuxtLink>
      </section>
    </template>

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
