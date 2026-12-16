<script setup lang="ts">
import type { Vehicle } from '../types/vehicle'

const props = defineProps<{ vehicle: Vehicle }>()

const statusMeta = computed(() => getVehicleStatusMeta(props.vehicle.status))
const primaryImage = computed(() => props.vehicle.images[0] || '')
const whatsappHref = computed(() =>
  useWhatsAppUrl(
    `Hello Global JMK Auto, I am interested in the ${props.vehicle.year} ${props.vehicle.make} ${props.vehicle.model}. Please share more details.`,
  ),
)
</script>

<template>
  <article class="vehicle-card">
    <NuxtLink class="vehicle-image" :to="`/vehicles/${vehicle.id}`">
      <img
        v-if="primaryImage"
        :src="primaryImage"
        :alt="`${vehicle.year} ${vehicle.make} ${vehicle.model}`"
        loading="lazy"
      />
      <div v-else class="vehicle-image-empty">No photo available</div>
      <span class="vehicle-status" :class="`status-${statusMeta.cssKey}`">
        {{ statusMeta.badge }}
      </span>
      <span class="image-arrow" aria-hidden="true">↗</span>
    </NuxtLink>
    <div class="vehicle-content">
      <div class="vehicle-title-row">
        <div>
          <span class="vehicle-year">{{ vehicle.year }} · {{ vehicle.bodyType }}</span>
          <h3><NuxtLink :to="`/vehicles/${vehicle.id}`">{{ vehicle.make }} {{ vehicle.model }}</NuxtLink></h3>
        </div>
      </div>
      <p class="vehicle-variant">{{ vehicle.variant }}</p>
      <div class="vehicle-specs">
        <span><i aria-hidden="true">↗</i>{{ vehicle.mileage.toLocaleString() }} km</span>
        <span><i aria-hidden="true">◉</i>{{ vehicle.transmission }}</span>
        <span><i aria-hidden="true">⌁</i>{{ vehicle.fuel }}</span>
      </div>
      <div class="vehicle-card-actions">
        <NuxtLink class="vehicle-enquire" :to="`/vehicles/${vehicle.id}`">
          View details <span aria-hidden="true">→</span>
        </NuxtLink>
        <a
          class="vehicle-whatsapp"
          :href="whatsappHref"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`Ask about the ${vehicle.year} ${vehicle.make} ${vehicle.model} on WhatsApp`"
        >WhatsApp</a>
      </div>
    </div>
  </article>
</template>
