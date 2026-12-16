<script setup lang="ts">
import type { Vehicle } from '../../types/vehicle'

const route = useRoute()
const { data: inventoryData, error } = await useFetch<Vehicle[]>('/api/vehicles')

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode || 500,
    statusMessage: error.value.statusMessage || 'Could not load vehicle inventory.',
  })
}

const inventory = inventoryData.value
if (!inventory) {
  throw createError({ statusCode: 503, statusMessage: 'Vehicle inventory is unavailable.' })
}

const vehicle = inventory.find((item) => String(item.id) === route.params.id)
if (!vehicle) {
  throw createError({ statusCode: 404, statusMessage: 'Vehicle not found' })
}

const activeImage = ref(vehicle.images[0] ?? '')
const statusMeta = getVehicleStatusMeta(vehicle.status)
const whatsappUrl = useWhatsAppUrl(
  `Hello Global JMK Auto, I am interested in the ${vehicle.year} ${vehicle.make} ${vehicle.model}. Please share more details.`,
)

const pageTitle = `${vehicle.year} ${vehicle.make} ${vehicle.model} | Global JMK Auto`
const pageDescription = `${vehicle.year} ${vehicle.make} ${vehicle.model} for sale in Mombasa. Contact Global JMK Auto for details and availability.`

useHead({
  title: pageTitle,
  meta: [
    { name: 'description', content: pageDescription },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDescription },
    { property: 'og:type', content: 'website' },
    ...(vehicle.images[0] ? [{ property: 'og:image', content: vehicle.images[0] }] : []),
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Vehicle',
        name: `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.variant}`.trim(),
        brand: { '@type': 'Brand', name: vehicle.make },
        model: vehicle.model,
        vehicleModelDate: String(vehicle.year),
        mileageFromOdometer: {
          '@type': 'QuantitativeValue',
          value: vehicle.mileage,
          unitCode: 'KMT',
        },
        fuelType: vehicle.fuel,
        vehicleTransmission: vehicle.transmission,
        bodyType: vehicle.bodyType,
        seatingCapacity: vehicle.seats,
        image: vehicle.images,
      }),
    },
  ],
})
</script>

<template>
  <div class="vehicle-detail-page">
    <div class="vehicle-detail-breadcrumb">
      <NuxtLink to="/">Home</NuxtLink><span>/</span>
      <NuxtLink to="/inventory">Our cars</NuxtLink><span>/</span>
      <strong>{{ vehicle.make }} {{ vehicle.model }}</strong>
    </div>

    <section class="vehicle-detail">
      <div class="vehicle-gallery">
        <div class="vehicle-gallery-main">
          <img
            v-if="activeImage"
            :src="activeImage"
            :alt="`${vehicle.year} ${vehicle.make} ${vehicle.model}`"
          />
          <div v-else class="vehicle-image-empty">No photo available</div>
          <span class="vehicle-status" :class="`status-${statusMeta.cssKey}`">
            {{ statusMeta.badge }}
          </span>
        </div>
        <div v-if="vehicle.images.length > 1" class="vehicle-thumbnails">
          <button
            v-for="(image, index) in vehicle.images"
            :key="image"
            type="button"
            :class="{ active: activeImage === image }"
            :aria-label="`View vehicle image ${index + 1}`"
            @click="activeImage = image"
          >
            <img :src="image" :alt="`${vehicle.make} ${vehicle.model}, image ${index + 1}`" />
          </button>
        </div>
      </div>

      <div class="vehicle-detail-copy">
        <span class="eyebrow"><span class="eyebrow-line"></span> {{ vehicle.location.toUpperCase() }} · {{ vehicle.bodyType.toUpperCase() }}</span>
        <h1>{{ vehicle.year }} {{ vehicle.make }} {{ vehicle.model }}</h1>
        <p class="vehicle-detail-variant">{{ vehicle.variant }}</p>
        <p class="vehicle-availability">
          <span :class="`status-dot status-dot-${statusMeta.cssKey}`"></span>
          {{ statusMeta.availability }}
        </p>
        <div class="vehicle-detail-actions">
          <a class="button button-dark" :href="whatsappUrl" target="_blank" rel="noopener noreferrer">
            Enquire on WhatsApp <span>↗</span>
          </a>
          <NuxtLink class="button button-outline" to="/financing">
            Explore financing
          </NuxtLink>
        </div>
        <div class="vehicle-spec-grid">
          <div><span>YEAR</span><strong>{{ vehicle.year }}</strong></div>
          <div><span>MILEAGE</span><strong>{{ vehicle.mileage.toLocaleString() }} km</strong></div>
          <div><span>FUEL</span><strong>{{ vehicle.fuel }}</strong></div>
          <div><span>TRANSMISSION</span><strong>{{ vehicle.transmission }}</strong></div>
          <div><span>DRIVE</span><strong>{{ vehicle.drive }}</strong></div>
          <div><span>SEATS</span><strong>{{ vehicle.seats }}</strong></div>
          <div><span>ENGINE</span><strong>{{ vehicle.engine }}</strong></div>
          <div><span>LOCATION</span><strong>{{ vehicle.location }}, Kenya</strong></div>
        </div>
        <p class="availability-note">
          Vehicle details and availability can change. Please contact our team to confirm information
          and arrange an in-person viewing.
        </p>
      </div>
    </section>

    <section class="more-vehicles">
      <div class="section-heading">
        <div><span class="eyebrow"><span class="eyebrow-line"></span> KEEP LOOKING</span><h2>More cars to explore.</h2></div>
        <NuxtLink class="text-link" to="/inventory">Browse full inventory <span>→</span></NuxtLink>
      </div>
      <div class="vehicle-grid related-vehicles">
        <VehicleCard
          v-for="other in inventory.filter((item) => item.id !== vehicle.id).slice(0, 3)"
          :key="other.id"
          :vehicle="other"
        />
      </div>
    </section>
  </div>
</template>
