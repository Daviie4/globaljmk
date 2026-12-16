<script setup lang="ts">
import type { VehicleRow } from '../../types/database'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Inventory overview | Global JMK Admin' })

const supabase = useNuxtApp().$supabase
const vehicles = ref<Pick<VehicleRow, 'id' | 'make' | 'model' | 'year' | 'status' | 'is_published' | 'updated_at'>[]>([])
const loading = ref(true)
const errorMessage = ref('')
const searchQuery = ref('')
const statusFilter = ref('')
const publishFilter = ref<'all' | 'live' | 'draft'>('all')

const publishedCount = computed(() => vehicles.value.filter((vehicle) => vehicle.is_published).length)
const draftCount = computed(() => vehicles.value.length - publishedCount.value)
const filteredVehicles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return vehicles.value.filter((vehicle) => {
    const matchesSearch =
      !q || `${vehicle.year} ${vehicle.make} ${vehicle.model}`.toLowerCase().includes(q)
    const matchesStatus = !statusFilter.value || vehicle.status === statusFilter.value
    const matchesPublish =
      publishFilter.value === 'all' ||
      (publishFilter.value === 'live' && vehicle.is_published) ||
      (publishFilter.value === 'draft' && !vehicle.is_published)
    return matchesSearch && matchesStatus && matchesPublish
  })
})

onMounted(async () => {
  if (!supabase) {
    errorMessage.value = 'Supabase is not configured. Add the required environment variables.'
    loading.value = false
    return
  }

  const { data, error } = await supabase
    .from('vehicles')
    .select('id, make, model, year, status, is_published, updated_at')
    .order('updated_at', { ascending: false })

  loading.value = false
  if (error) {
    errorMessage.value = error.message
    return
  }

  vehicles.value = data
})
</script>

<template>
  <div>
    <div class="admin-page-heading">
      <div>
        <span class="admin-eyebrow">OVERVIEW</span>
        <h1>Your inventory.</h1>
        <p>Manage vehicle details, availability, and what appears on the public site.</p>
      </div>
      <NuxtLink class="admin-primary-button admin-heading-button" to="/admin/vehicles/new">
        <span>＋</span> Add vehicle
      </NuxtLink>
    </div>

    <div class="admin-stat-grid">
      <article><span>Total vehicles</span><strong>{{ vehicles.length }}</strong><small>In your inventory</small></article>
      <article><span>Published</span><strong>{{ publishedCount }}</strong><small>Visible on the public site</small></article>
      <article><span>Drafts</span><strong>{{ draftCount }}</strong><small>Not published yet</small></article>
    </div>

    <section class="admin-panel">
      <div class="admin-panel-heading">
        <div><h2>All vehicles</h2><p>Update listings and publication status.</p></div>
        <span class="admin-result-count">{{ filteredVehicles.length }} of {{ vehicles.length }} listings</span>
      </div>

      <div v-if="vehicles.length" class="admin-filter-bar">
        <input
          v-model="searchQuery"
          type="search"
          aria-label="Search inventory"
          placeholder="Search make, model, or year…"
        />
        <select v-model="statusFilter" aria-label="Filter by availability">
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="new">New arrival</option>
          <option value="reserved">Reserved</option>
          <option value="sold">Sold</option>
        </select>
        <select v-model="publishFilter" aria-label="Filter by visibility">
          <option value="all">All visibility</option>
          <option value="live">Live only</option>
          <option value="draft">Drafts only</option>
        </select>
      </div>

      <div v-if="loading" class="admin-loading">Loading inventory…</div>
      <div v-else-if="errorMessage" class="admin-error-state" role="alert">
        <strong>Could not load inventory</strong>
        <p>{{ errorMessage }}</p>
        <p>Check that the Supabase schema has been applied and this account has the admin role.</p>
      </div>
      <div v-else-if="!vehicles.length" class="admin-empty-state">
        <span>▧</span>
        <h3>Your inventory is ready to build.</h3>
        <p>Add your first vehicle to begin managing listings.</p>
        <NuxtLink class="admin-primary-button" to="/admin/vehicles/new">Add first vehicle</NuxtLink>
      </div>
      <div v-else-if="!filteredVehicles.length" class="admin-empty-state">
        <span>⌕</span>
        <h3>No matching vehicles</h3>
        <p>Try clearing your search or status filter.</p>
        <button
          class="admin-secondary-button"
          type="button"
          @click="searchQuery = ''; statusFilter = ''; publishFilter = 'all'"
        >
          Reset filters
        </button>
      </div>
      <div v-else class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Vehicle</th><th>Year</th><th>Status</th><th>Published</th><th>Updated</th><th></th></tr></thead>
          <tbody>
            <tr v-for="vehicle in filteredVehicles" :key="vehicle.id">
              <td><strong>{{ vehicle.make }} {{ vehicle.model }}</strong></td>
              <td>{{ vehicle.year }}</td>
              <td><span class="admin-status" :class="`admin-status-${vehicle.status}`">{{ vehicle.status }}</span></td>
              <td><span class="admin-published" :class="{ 'is-draft': !vehicle.is_published }">{{ vehicle.is_published ? 'Live' : 'Draft' }}</span></td>
              <td>{{ new Date(vehicle.updated_at).toLocaleDateString() }}</td>
              <td><NuxtLink class="admin-row-action" :to="`/admin/vehicles/${vehicle.id}`">Edit <span>→</span></NuxtLink></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
