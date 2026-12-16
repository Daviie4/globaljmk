<script setup lang="ts">
import type { VehicleImageRow, VehicleRow, VehicleStatus } from '../../types/database'

interface CloudinarySignature {
  apiKey: string
  cloudName: string
  timestamp: string
  folder: string
  allowed_formats: string
  signature: string
  maxFileSize: number
}

interface CloudinaryUpload {
  public_id: string
  secure_url: string
  width: number
  height: number
  format: string
}

const props = defineProps<{ vehicle?: VehicleRow }>()
const supabase = useNuxtApp().$supabase
const savedId = ref<string | null>(props.vehicle?.id ?? null)
const saving = ref(false)
const uploading = ref(false)
const loadingImages = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const images = ref<VehicleImageRow[]>([])

const form = reactive({
  make: props.vehicle?.make ?? '',
  model: props.vehicle?.model ?? '',
  variant: props.vehicle?.variant ?? '',
  year: props.vehicle?.year ?? new Date().getFullYear(),
  mileage: props.vehicle?.mileage ?? 0,
  fuel: props.vehicle?.fuel ?? '',
  transmission: props.vehicle?.transmission ?? '',
  drive: props.vehicle?.drive ?? '',
  body_type: props.vehicle?.body_type ?? '',
  seats: props.vehicle?.seats ?? 5,
  engine: props.vehicle?.engine ?? '',
  location: props.vehicle?.location ?? 'Mombasa',
  status: (props.vehicle?.status ?? 'available') as VehicleStatus,
  tags: props.vehicle?.tags.join(', ') ?? '',
  is_published: props.vehicle?.is_published ?? false,
})

function showError(error: unknown) {
  errorMessage.value = error instanceof Error ? error.message : 'An unexpected error occurred.'
}

async function loadImages() {
  if (!supabase || !savedId.value) return

  loadingImages.value = true
  const { data, error } = await supabase
    .from('vehicle_images')
    .select('*')
    .eq('vehicle_id', savedId.value)
    .order('position')
  loadingImages.value = false

  if (error) {
    showError(error)
    return
  }
  images.value = data
}

onMounted(loadImages)

async function saveVehicle() {
  errorMessage.value = ''
  successMessage.value = ''
  if (form.is_published && images.value.length === 0) {
    errorMessage.value = 'Add at least one photo before publishing this vehicle.'
    return
  }

  if (!supabase) {
    errorMessage.value = 'Supabase is not configured. Add its URL and anon key to your environment.'
    return
  }

  saving.value = true
  const payload = {
    make: form.make.trim(),
    model: form.model.trim(),
    variant: form.variant.trim(),
    year: form.year,
    mileage: form.mileage,
    fuel: form.fuel.trim(),
    transmission: form.transmission.trim(),
    drive: form.drive.trim(),
    body_type: form.body_type.trim(),
    seats: form.seats,
    engine: form.engine.trim(),
    location: form.location.trim(),
    status: form.status,
    tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    is_published: form.is_published,
  }

  const result = savedId.value
    ? await supabase.from('vehicles').update(payload).eq('id', savedId.value).select('id').single()
    : await supabase.from('vehicles').insert(payload).select('id').single()
  saving.value = false

  if (result.error) {
    showError(result.error)
    return
  }

  successMessage.value = 'Vehicle saved.'
  if (!savedId.value) {
    savedId.value = result.data.id
    await navigateTo(`/admin/vehicles/${result.data.id}`)
  }
}

async function uploadImages(event: Event) {
  errorMessage.value = ''
  successMessage.value = ''
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''

  if (!supabase || !savedId.value || files.length === 0) return

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  const invalidFile = files.find((file) => !allowedTypes.includes(file.type) || file.size > 10 * 1024 * 1024)
  if (invalidFile) {
    errorMessage.value = `${invalidFile.name} must be a JPG, PNG, or WebP image under 10 MB.`
    return
  }

  uploading.value = true
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
    if (sessionError) throw sessionError
    if (!sessionData.session) throw new Error('Your admin session has expired. Sign in again.')

    for (const file of files) {
      const signature = await $fetch<CloudinarySignature>('/api/admin/cloudinary-signature', {
        method: 'POST',
        headers: { Authorization: `Bearer ${sessionData.session.access_token}` },
      })
      const body = new FormData()
      body.append('file', file)
      body.append('api_key', signature.apiKey)
      body.append('timestamp', String(signature.timestamp))
      body.append('folder', signature.folder)
      body.append('allowed_formats', signature.allowed_formats)
      body.append('signature', signature.signature)

      const upload = await $fetch<CloudinaryUpload>(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`,
        { method: 'POST', body },
      )
      const { data: image, error: insertError } = await supabase
        .from('vehicle_images')
        .insert({
          vehicle_id: savedId.value,
          cloudinary_public_id: upload.public_id,
          secure_url: upload.secure_url,
          width: upload.width,
          height: upload.height,
          format: upload.format,
          alt_text: `${form.year} ${form.make} ${form.model}`,
          position: images.value.length,
        })
        .select('*')
        .single()

      if (insertError) {
        throw new Error(
          `Image uploaded to Cloudinary but its record could not be saved. Remove asset ${upload.public_id} from Cloudinary and try again. ${insertError.message}`,
        )
      }

      images.value.push(image)
    }

    successMessage.value = `${files.length} image${files.length === 1 ? '' : 's'} uploaded.`
  } catch (error) {
    showError(error)
  } finally {
    uploading.value = false
  }
}

async function removeImage(image: VehicleImageRow) {
  if (!supabase) return
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const { data, error: sessionError } = await supabase.auth.getSession()
    if (sessionError) throw sessionError
    if (!data.session) throw new Error('Your admin session has expired. Sign in again.')

    if (image.cloudinary_public_id) {
      await $fetch('/api/admin/cloudinary-delete', {
        method: 'POST',
        headers: { Authorization: `Bearer ${data.session.access_token}` },
        body: { publicId: image.cloudinary_public_id },
      })
    }

    const { error } = await supabase.from('vehicle_images').delete().eq('id', image.id)
    if (error) throw error
    images.value = images.value.filter((item) => item.id !== image.id)
    successMessage.value = 'Image removed.'
  } catch (error) {
    showError(error)
  }
}
</script>

<template>
  <form class="vehicle-editor" @submit.prevent="saveVehicle">
    <div class="editor-section">
      <div class="editor-section-heading"><span>01</span><div><h2>Vehicle details</h2><p>Information shown on the public listing.</p></div></div>
      <div class="editor-field-grid">
        <label><span>Make *</span><input v-model.trim="form.make" required maxlength="80" placeholder="e.g. Toyota" /></label>
        <label><span>Model *</span><input v-model.trim="form.model" required maxlength="80" placeholder="e.g. Prado" /></label>
        <label class="editor-span-two"><span>Variant / trim</span><input v-model.trim="form.variant" maxlength="120" placeholder="e.g. TX 2.8L Diesel" /></label>
        <label><span>Year *</span><input v-model.number="form.year" type="number" min="1950" max="2100" required /></label>
        <label><span>Mileage (km)</span><input v-model.number="form.mileage" type="number" min="0" required /></label>
        <label><span>Body type *</span><input v-model.trim="form.body_type" required placeholder="e.g. SUV" /></label>
        <label><span>Fuel</span><input v-model.trim="form.fuel" placeholder="e.g. Diesel" /></label>
        <label><span>Transmission</span><input v-model.trim="form.transmission" placeholder="e.g. Automatic" /></label>
        <label><span>Drive</span><input v-model.trim="form.drive" placeholder="e.g. 4WD" /></label>
        <label><span>Seats</span><input v-model.number="form.seats" type="number" min="1" max="20" required /></label>
        <label><span>Engine</span><input v-model.trim="form.engine" placeholder="e.g. 2.8L Turbo Diesel" /></label>
        <label><span>Location</span><input v-model.trim="form.location" placeholder="Mombasa" /></label>
        <label><span>Availability</span>
          <select v-model="form.status">
            <option value="available">Available</option>
            <option value="new">New arrival</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
          </select>
        </label>
        <label class="editor-span-two"><span>Tags</span><input v-model="form.tags" placeholder="featured, familyCar (comma separated)" /></label>
      </div>
    </div>

    <div class="editor-section">
      <div class="editor-section-heading"><span>02</span><div><h2>Vehicle photos</h2><p>Upload JPG, PNG, or WebP images. Maximum 10 MB per image.</p></div></div>
      <div v-if="!savedId" class="upload-first-note">Save the vehicle before adding photos.</div>
      <label v-else class="admin-upload-button">
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple :disabled="uploading" @change="uploadImages" />
        <span>{{ uploading ? 'Uploading images…' : '＋ Choose images' }}</span>
      </label>
      <div v-if="loadingImages" class="admin-loading">Loading photos…</div>
      <div v-else-if="images.length" class="admin-image-grid">
        <article v-for="image in images" :key="image.id">
          <img :src="image.secure_url" :alt="image.alt_text || `${form.make} ${form.model}`" />
          <button type="button" :disabled="uploading" @click="removeImage(image)">Remove image</button>
        </article>
      </div>
      <p v-else-if="savedId" class="admin-muted-note">No photos added yet.</p>
    </div>

    <div class="editor-section publish-section">
      <div class="editor-section-heading"><span>03</span><div><h2>Publishing</h2><p>Only published vehicles appear in the public inventory.</p></div></div>
      <label class="publish-toggle">
        <input v-model="form.is_published" type="checkbox" />
        <span><strong>Publish this vehicle</strong><small>Visitors can view this listing when enabled.</small></span>
      </label>
    </div>

    <div v-if="errorMessage" class="admin-form-error" role="alert">{{ errorMessage }}</div>
    <div v-if="successMessage" class="admin-form-success" role="status">{{ successMessage }}</div>
    <div class="vehicle-editor-actions">
      <NuxtLink class="admin-secondary-button" to="/admin">Cancel</NuxtLink>
      <button class="admin-primary-button" type="submit" :disabled="saving || uploading || loadingImages">
        {{ saving ? 'Saving…' : savedId ? 'Save changes' : 'Save vehicle' }}
      </button>
    </div>
  </form>
</template>
