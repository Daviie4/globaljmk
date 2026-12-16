<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Add vehicle | Global JMK Admin' })
</script>

<template>
  <div>
    <div class="admin-page-heading">
      <div>
        <NuxtLink class="admin-breadcrumb" to="/admin">← Inventory overview</NuxtLink>
        <h1>Add a vehicle.</h1>
        <p>Drop photos first — they upload in the background while you fill in the details.</p>
      </div>
    </div>
    <AdminVehicleEditor />
  </div>
</template>
