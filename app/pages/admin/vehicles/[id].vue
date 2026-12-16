<script setup lang="ts">
import type { VehicleRow } from '../../../types/database'

definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
useHead({ title: 'Edit vehicle | Global JMK Admin' })

const supabase = useNuxtApp().$supabase
const vehicle = ref<VehicleRow | null>(null)
const loading = ref(true)
const errorMessage = ref('')

onMounted(async () => {
  if (!supabase) {
    errorMessage.value = 'Supabase is not configured.'
    loading.value = false
    return
  }

  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('id', String(route.params.id))
    .single()

  loading.value = false
  if (error) {
    errorMessage.value = error.message
    return
  }
  vehicle.value = data
})
</script>

<template>
  <div>
    <div class="admin-page-heading">
      <div>
        <NuxtLink class="admin-breadcrumb" to="/admin">← Inventory overview</NuxtLink>
        <h1>Edit vehicle.</h1>
        <p>Update listing information, images, and visibility.</p>
      </div>
    </div>
    <div v-if="loading" class="admin-panel admin-loading">Loading vehicle…</div>
    <div v-else-if="errorMessage" class="admin-error-state" role="alert">
      <strong>Could not load vehicle</strong><p>{{ errorMessage }}</p>
    </div>
    <AdminVehicleEditor v-else-if="vehicle" :vehicle="vehicle" />
  </div>
</template>
