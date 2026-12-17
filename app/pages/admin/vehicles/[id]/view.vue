<script setup lang="ts">
import type { VehicleImageRow, VehicleRow } from '../../../../types/database'

definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const supabase = useNuxtApp().$supabase
const vehicle = ref<VehicleRow | null>(null)
const images = ref<VehicleImageRow[]>([])
const activeImage = ref('')
const loading = ref(true)
const errorMessage = ref('')

useHead({ title: 'Vehicle details | Global JMK Admin' })

onMounted(async () => {
  if (!supabase) {
    errorMessage.value = 'Supabase is not configured.'
    loading.value = false
    return
  }

  const vehicleId = String(route.params.id)
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('id', vehicleId)
    .single()

  if (error) {
    errorMessage.value = error.message
    loading.value = false
    return
  }

  const { data: imageRows, error: imageError } = await supabase
    .from('vehicle_images')
    .select('*')
    .eq('vehicle_id', vehicleId)
    .order('position')

  loading.value = false
  if (imageError) {
    errorMessage.value = imageError.message
    return
  }

  vehicle.value = data
  images.value = imageRows
  activeImage.value = imageRows[0]?.secure_url ?? ''
})

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
</script>

<template>
  <div>
    <div class="admin-page-heading">
      <div>
        <NuxtLink class="admin-breadcrumb" to="/admin">← Inventory overview</NuxtLink>
        <h1>Vehicle details.</h1>
        <p>CMS preview of the listing, its photos, and publication status.</p>
      </div>
      <NuxtLink
        v-if="vehicle"
        class="admin-primary-button admin-heading-button"
        :to="`/admin/vehicles/${vehicle.id}`"
      >
        Edit vehicle
      </NuxtLink>
    </div>

    <div v-if="loading" class="admin-panel admin-loading">Loading vehicle…</div>
    <div v-else-if="errorMessage" class="admin-error-state" role="alert">
      <strong>Could not load vehicle</strong>
      <p>{{ errorMessage }}</p>
    </div>

    <div v-else-if="vehicle" class="admin-view-layout">
      <section class="admin-panel admin-view-gallery">
        <div v-if="activeImage" class="admin-view-cover">
          <img :src="activeImage" :alt="`${vehicle.year} ${vehicle.make} ${vehicle.model}`" />
          <span class="admin-view-cover-label">Cover photo</span>
        </div>
        <div v-else class="admin-view-empty">No photos uploaded</div>
        <div v-if="images.length > 1" class="admin-view-thumbnails">
          <button
            v-for="(image, index) in images"
            :key="image.id"
            type="button"
            :class="{ 'is-active': activeImage === image.secure_url }"
            :aria-label="`View photo ${index + 1}`"
            @click="activeImage = image.secure_url"
          >
            <img :src="image.secure_url" :alt="`Photo ${index + 1}`" />
          </button>
        </div>
      </section>

      <section class="admin-panel admin-view-details">
        <div class="admin-view-title">
          <div>
            <span class="admin-eyebrow">{{ vehicle.status }}</span>
            <h2>{{ vehicle.year }} {{ vehicle.make }} {{ vehicle.model }}</h2>
            <p>{{ vehicle.variant || 'No variant specified' }}</p>
          </div>
          <span class="admin-published" :class="{ 'is-draft': !vehicle.is_published }">
            {{ vehicle.is_published ? 'Published' : 'Draft' }}
          </span>
        </div>

        <dl class="admin-view-spec-grid">
          <div><dt>Mileage</dt><dd>{{ vehicle.mileage.toLocaleString() }} km</dd></div>
          <div><dt>Fuel</dt><dd>{{ vehicle.fuel || 'Not specified' }}</dd></div>
          <div><dt>Transmission</dt><dd>{{ vehicle.transmission || 'Not specified' }}</dd></div>
          <div><dt>Drive</dt><dd>{{ vehicle.drive || 'Not specified' }}</dd></div>
          <div><dt>Body type</dt><dd>{{ vehicle.body_type || 'Not specified' }}</dd></div>
          <div><dt>Seats</dt><dd>{{ vehicle.seats }}</dd></div>
          <div><dt>Engine</dt><dd>{{ vehicle.engine || 'Not specified' }}</dd></div>
          <div><dt>Location</dt><dd>{{ vehicle.location || 'Mombasa' }}</dd></div>
        </dl>

        <div class="admin-view-meta">
          <div><span>Created</span><strong>{{ formatDate(vehicle.created_at) }}</strong></div>
          <div><span>Last updated</span><strong>{{ formatDate(vehicle.updated_at) }}</strong></div>
          <div><span>Photos</span><strong>{{ images.length }}</strong></div>
        </div>

        <div v-if="vehicle.tags.length" class="admin-view-tags">
          <span>Listing tags</span>
          <div>
            <span v-for="tag in vehicle.tags" :key="tag">{{ tag }}</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
