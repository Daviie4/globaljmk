<script setup lang="ts">
import type { Vehicle } from '../types/vehicle'

const route = useRoute()
const { data: inventoryData, error: inventoryError } = await useFetch<Vehicle[]>('/api/vehicles')
const inventory = computed(() => inventoryData.value ?? [])
const queryValue = (value: string | string[] | null | undefined) =>
  typeof value === 'string' ? value : ''

const filters = reactive({
  query: queryValue(route.query.query),
  make: queryValue(route.query.make),
  bodyType: queryValue(route.query.bodyType),
  sort: 'recommended',
})

const makes = computed(() => [...new Set(inventory.value.map((vehicle) => vehicle.make))].sort())
const bodyTypes = computed(() => [...new Set(inventory.value.map((vehicle) => vehicle.bodyType))].sort())

const filteredVehicles = computed(() => {
  const query = filters.query.trim().toLowerCase()
  const matching = inventory.value.filter((vehicle) => {
    const matchesText =
      !query ||
      `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.toLowerCase().includes(query)

    return (
      matchesText &&
      (!filters.make || vehicle.make === filters.make) &&
      (!filters.bodyType || vehicle.bodyType === filters.bodyType)
    )
  })

  if (filters.sort === 'newest') return matching.sort((a, b) => b.year - a.year)
  return matching.sort((a, b) => Number(b.tags.includes('featured')) - Number(a.tags.includes('featured')))
})

function clearFilters() {
  filters.query = ''
  filters.make = ''
  filters.bodyType = ''
  filters.sort = 'recommended'
  navigateTo('/inventory', { replace: true })
}

useHead({
  title: 'Cars for Sale in Mombasa | Global JMK Auto Inventory',
  meta: [
    {
      name: 'description',
      content:
        'Search the Global JMK Auto inventory. Filter cars by make, body type, and model in Mombasa, Kenya.',
    },
  ],
})
</script>

<template>
  <div class="inventory-page">
    <section class="page-banner inventory-banner">
      <div class="page-banner-inner">
        <div class="eyebrow"><span class="eyebrow-line"></span> THE GLOBAL JMK COLLECTION</div>
        <h1>Find your next car.</h1>
        <p>Browse our current selection and narrow it down to what suits you.</p>
        <div class="breadcrumb"><NuxtLink to="/">Home</NuxtLink><span>/</span><strong>Our cars</strong></div>
      </div>
    </section>

    <section class="inventory-section">
      <div class="inventory-wrap">
        <div class="section-heading inventory-heading">
          <div>
            <span class="eyebrow"><span class="eyebrow-line"></span> AVAILABLE VEHICLES</span>
            <h2>Explore the collection.</h2>
            <p>Every listing is ready for an enquiry. Contact us to confirm current availability.</p>
          </div>
          <span class="inventory-total">{{ filteredVehicles.length }} <small>cars</small></span>
        </div>

        <p v-if="inventoryError" class="catalog-error" role="alert">
          Vehicle listings could not be loaded. Please try again later or contact our team.
        </p>

        <div class="inventory-controls">
          <label class="inventory-search">
            <span aria-hidden="true">⌕</span>
            <input v-model="filters.query" type="search" placeholder="Search make, model, or variant" />
          </label>
          <label class="control-select">
            <span>MAKE</span>
            <select v-model="filters.make" aria-label="Filter by make">
              <option value="">All makes</option>
              <option v-for="make in makes" :key="make" :value="make">{{ make }}</option>
            </select>
          </label>
          <label class="control-select">
            <span>BODY TYPE</span>
            <select v-model="filters.bodyType" aria-label="Filter by body type">
              <option value="">All types</option>
              <option v-for="type in bodyTypes" :key="type" :value="type">{{ type }}</option>
            </select>
          </label>
          <label class="control-select">
            <span>SORT BY</span>
            <select v-model="filters.sort" aria-label="Sort vehicles">
              <option value="recommended">Recommended</option>
              <option value="newest">Newest year</option>
            </select>
          </label>
          <button class="clear-filters" type="button" @click="clearFilters">Reset filters</button>
        </div>

        <div v-if="filteredVehicles.length" class="vehicle-grid inventory-grid">
          <VehicleCard
            v-for="vehicle in filteredVehicles"
            :key="vehicle.id"
            :vehicle="vehicle"
          />
        </div>
        <div v-else class="empty-state">
          <span>⌕</span>
          <h3>No cars found just yet</h3>
          <p>Try changing your search or clearing the filters.</p>
          <button class="button button-outline" type="button" @click="clearFilters">Clear filters</button>
        </div>
      </div>
    </section>
  </div>
</template>
