<script setup lang="ts">
import type { VehicleImageRow, VehicleRow, VehicleStatus } from '../../types/database'
import {
  BODY_TYPES,
  DRIVE_TYPES,
  FUEL_TYPES,
  MAX_VEHICLE_PHOTOS,
  MODELS_BY_MAKE,
  POPULAR_MAKES,
  PRESET_TAGS,
  STATUS_OPTIONS,
  TRANSMISSIONS,
  parseListingText,
} from '../../utils/vehicle-presets'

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

interface EditorPhoto {
  localId: string
  dbId: string | null
  cloudinary_public_id: string | null
  secure_url: string
  previewUrl?: string
  width: number | null
  height: number | null
  format: string | null
  alt_text: string
  position: number
  status: 'uploading' | 'ready' | 'error'
  errorMessage?: string
}

const props = defineProps<{ vehicle?: VehicleRow }>()
const supabase = useNuxtApp().$supabase
const savedId = ref<string | null>(props.vehicle?.id ?? null)

const saving = ref(false)
const deleting = ref(false)
const confirmDelete = ref(false)
const reordering = ref(false)
const loadingImages = ref(false)
const isDragging = ref(false)
const showLandscapeTip = ref(true)
const showPasteBox = ref(false)
const draggedPhotoId = ref<string | null>(null)
const dropTargetPhotoId = ref<string | null>(null)
const pasteText = ref('')
const pasteSummary = ref('')
const customTag = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const photos = ref<EditorPhoto[]>([])

function createInitialForm(vehicle?: VehicleRow) {
  return {
    make: vehicle?.make ?? '',
    model: vehicle?.model ?? '',
    variant: vehicle?.variant ?? '',
    year: vehicle?.year ?? new Date().getFullYear(),
    mileage: vehicle ? String(vehicle.mileage) : '',
    fuel: vehicle?.fuel ?? 'Petrol',
    transmission: vehicle?.transmission ?? 'Automatic',
    drive: vehicle?.drive ?? '4WD',
    body_type: vehicle?.body_type ?? 'SUV',
    seats: vehicle?.seats ?? 5,
    engine: vehicle?.engine ?? '',
    location: vehicle?.location ?? 'Mombasa',
    status: (vehicle?.status ?? 'available') as VehicleStatus,
    tags: [...(vehicle?.tags ?? [])],
    is_published: vehicle?.is_published ?? false,
  }
}

const form = reactive(createInitialForm(props.vehicle))

const modelSuggestions = computed(() => MODELS_BY_MAKE[form.make.trim()] ?? [])
const customTags = computed(() => {
  const presetValues = new Set(PRESET_TAGS.map((tag) => tag.value))
  return form.tags.filter((tag) => !presetValues.has(tag))
})
const uploadingCount = computed(() => photos.value.filter((photo) => photo.status === 'uploading').length)
const readyPhotos = computed(() => photos.value.filter((photo) => photo.status === 'ready'))
const canPublish = computed(() => readyPhotos.value.length > 0 && uploadingCount.value === 0)

function showError(error: unknown) {
  if (error instanceof Error) {
    errorMessage.value = error.message
  } else if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    errorMessage.value = error.message
  } else {
    errorMessage.value = 'An unexpected error occurred.'
  }
}

function revokePreview(photo: EditorPhoto) {
  if (photo.previewUrl) {
    URL.revokeObjectURL(photo.previewUrl)
  }
}

onBeforeUnmount(() => {
  photos.value.forEach(revokePreview)
})

function mapRowToPhoto(row: VehicleImageRow): EditorPhoto {
  return {
    localId: row.id,
    dbId: row.id,
    cloudinary_public_id: row.cloudinary_public_id,
    secure_url: row.secure_url,
    width: row.width,
    height: row.height,
    format: row.format,
    alt_text: row.alt_text,
    position: row.position,
    status: 'ready',
  }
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
  photos.value = data.map(mapRowToPhoto)
}

onMounted(loadImages)

async function getAdminAccessToken() {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  if (!data.session) throw new Error('Your admin session has expired. Sign in again.')
  return data.session.access_token
}

async function deleteCloudinaryAsset(publicId: string, accessToken: string) {
  await $fetch('/api/admin/cloudinary-delete', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: { publicId },
  })
}

async function uploadSinglePhoto(photo: EditorPhoto, file: File, accessToken: string) {
  try {
    const signature = await $fetch<CloudinarySignature>('/api/admin/cloudinary-signature', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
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

    photo.cloudinary_public_id = upload.public_id
    photo.secure_url = upload.secure_url
    photo.width = upload.width
    photo.height = upload.height
    photo.format = upload.format
    photo.alt_text = `${form.year} ${form.make} ${form.model}`.trim()

    if (savedId.value && supabase) {
      const nextPosition =
        photos.value
          .filter((item) => item.dbId !== null)
          .reduce((max, item) => Math.max(max, item.position), -1) + 1

      const { data: inserted, error: insertError } = await supabase
        .from('vehicle_images')
        .insert({
          vehicle_id: savedId.value,
          cloudinary_public_id: upload.public_id,
          secure_url: upload.secure_url,
          width: upload.width,
          height: upload.height,
          format: upload.format,
          alt_text: photo.alt_text,
          position: nextPosition,
        })
        .select('*')
        .single()

      if (insertError) {
        try {
          await deleteCloudinaryAsset(upload.public_id, accessToken)
        } catch {
          // Surface the original error while keeping user informed
        }
        throw insertError
      }

      photo.dbId = inserted.id
      photo.position = inserted.position
    }

    revokePreview(photo)
    photo.previewUrl = undefined
    photo.status = 'ready'
  } catch (error) {
    photo.status = 'error'
    photo.errorMessage = error instanceof Error ? error.message : 'Upload failed'
    showError(error)
  }
}

async function processFiles(files: File[]) {
  errorMessage.value = ''
  successMessage.value = ''

  if (!supabase) {
    errorMessage.value = 'Supabase is not configured. Add its URL and anon key to your environment.'
    return
  }

  const remainingSlots = MAX_VEHICLE_PHOTOS - photos.value.length
  if (remainingSlots <= 0) {
    errorMessage.value = `Maximum ${MAX_VEHICLE_PHOTOS} photos allowed per vehicle.`
    return
  }

  const selected = files.slice(0, remainingSlots)
  if (files.length > remainingSlots) {
    errorMessage.value = `Only ${remainingSlots} more photo${remainingSlots === 1 ? '' : 's'} can be added (max ${MAX_VEHICLE_PHOTOS}).`
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  const invalidFile = selected.find(
    (file) => !allowedTypes.includes(file.type) || file.size > 10 * 1024 * 1024,
  )
  if (invalidFile) {
    errorMessage.value = `${invalidFile.name} must be a JPG, PNG, or WebP image under 10 MB.`
    return
  }

  let accessToken = ''
  try {
    accessToken = await getAdminAccessToken()
  } catch (error) {
    showError(error)
    return
  }

  const queued: { photo: EditorPhoto; file: File }[] = selected.map((file, idx) => {
    const previewUrl = URL.createObjectURL(file)
    const photo = reactive<EditorPhoto>({
      localId: `pending-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      dbId: null,
      cloudinary_public_id: null,
      secure_url: previewUrl,
      previewUrl,
      width: null,
      height: null,
      format: null,
      alt_text: '',
      position: photos.value.length + idx,
      status: 'uploading',
    })
    photos.value.push(photo)
    return { photo, file }
  })

  await Promise.all(queued.map(({ photo, file }) => uploadSinglePhoto(photo, file, accessToken)))
}

function onFileInput(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  if (files.length) void processFiles(files)
}

function onDropFiles(event: DragEvent) {
  isDragging.value = false
  const files = Array.from(event.dataTransfer?.files ?? [])
  if (files.length) void processFiles(files)
}

async function movePhoto(fromIndex: number, targetIndex: number) {
  if (targetIndex < 0 || targetIndex >= photos.value.length || fromIndex === targetIndex) return

  errorMessage.value = ''
  successMessage.value = ''

  const previousOrder = [...photos.value]
  const reordered = [...photos.value]
  const [moved] = reordered.splice(fromIndex, 1)
  if (!moved) return
  reordered.splice(targetIndex, 0, moved)

  const withPositions = reordered.map((item, position) => ({ ...item, position }))
  photos.value = withPositions

  if (!savedId.value || !supabase) return

  reordering.value = true
  try {
    const persisted = withPositions.filter((item) => item.dbId !== null)
    const results = await Promise.all(
      persisted.map((item) =>
        supabase.from('vehicle_images').update({ position: item.position }).eq('id', item.dbId!),
      ),
    )
    const failed = results.find((result) => result.error)
    if (failed?.error) throw failed.error
    successMessage.value = 'Photo order updated.'
  } catch (error) {
    photos.value = previousOrder
    showError(error)
  } finally {
    reordering.value = false
  }
}

function startPhotoDrag(event: DragEvent, photo: EditorPhoto) {
  if (reordering.value || photo.status !== 'ready') {
    event.preventDefault()
    return
  }

  draggedPhotoId.value = photo.localId
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', photo.localId)
  }
}

function allowPhotoDrop(event: DragEvent, targetPhotoId: string) {
  if (!draggedPhotoId.value || draggedPhotoId.value === targetPhotoId) return
  event.preventDefault()
  event.stopPropagation()
  dropTargetPhotoId.value = targetPhotoId
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
}

async function dropPhoto(event: DragEvent, targetPhotoId: string) {
  if (!draggedPhotoId.value) return
  event.preventDefault()
  event.stopPropagation()

  const fromIndex = photos.value.findIndex((photo) => photo.localId === draggedPhotoId.value)
  const targetIndex = photos.value.findIndex((photo) => photo.localId === targetPhotoId)
  draggedPhotoId.value = null
  dropTargetPhotoId.value = null
  await movePhoto(fromIndex, targetIndex)
}

function clearPhotoDrag() {
  draggedPhotoId.value = null
  dropTargetPhotoId.value = null
}

async function removePhoto(photo: EditorPhoto) {
  if (!supabase) return
  errorMessage.value = ''
  successMessage.value = ''

  if (form.is_published && readyPhotos.value.length <= 1 && photo.status === 'ready') {
    errorMessage.value =
      'Unpublish this vehicle or add another photo before removing the last image.'
    return
  }

  try {
    if (photo.cloudinary_public_id) {
      const accessToken = await getAdminAccessToken()
      await deleteCloudinaryAsset(photo.cloudinary_public_id, accessToken)
    }

    if (photo.dbId) {
      const { error } = await supabase.from('vehicle_images').delete().eq('id', photo.dbId)
      if (error) throw error
    }

    revokePreview(photo)
    photos.value = photos.value.filter((item) => item.localId !== photo.localId)
    successMessage.value = 'Photo removed.'
  } catch (error) {
    showError(error)
  }
}

function selectMake(make: string) {
  form.make = make
}

function selectModel(model: string) {
  form.model = model
}

function toggleTag(tag: string) {
  const index = form.tags.indexOf(tag)
  if (index >= 0) {
    form.tags.splice(index, 1)
  } else {
    form.tags.push(tag)
  }
}

function addCustomTag() {
  const value = customTag.value.trim()
  if (!value) return
  if (!form.tags.includes(value)) {
    form.tags.push(value)
  }
  customTag.value = ''
}

function applyListingText() {
  pasteSummary.value = ''
  const parsed = parseListingText(pasteText.value)
  const filled: string[] = []

  if (parsed.make) {
    form.make = parsed.make
    filled.push('Make')
  }
  if (parsed.model) {
    form.model = parsed.model
    filled.push('Model')
  }
  if (parsed.year) {
    form.year = parsed.year
    filled.push('Year')
  }
  if (parsed.mileage !== undefined) {
    form.mileage = String(parsed.mileage)
    filled.push('Mileage')
  }
  if (parsed.fuel) {
    form.fuel = parsed.fuel
    filled.push('Fuel')
  }
  if (parsed.transmission) {
    form.transmission = parsed.transmission
    filled.push('Transmission')
  }
  if (parsed.drive) {
    form.drive = parsed.drive
    filled.push('Drive')
  }
  if (parsed.body_type) {
    form.body_type = parsed.body_type
    filled.push('Body type')
  }
  if (parsed.seats) {
    form.seats = parsed.seats
    filled.push('Seats')
  }
  if (parsed.engine) {
    form.engine = parsed.engine
    filled.push('Engine')
  }
  if (parsed.location) {
    form.location = parsed.location
    filled.push('Location')
  }

  if (filled.length) {
    pasteSummary.value = `Detected: ${filled.join(', ')}. Review and adjust as needed.`
    showPasteBox.value = false
  } else {
    pasteSummary.value = 'No standard fields detected. Try including make, model, year, or mileage.'
  }
}

async function saveVehicle(options: { publish: boolean; addAnother?: boolean }) {
  errorMessage.value = ''
  successMessage.value = ''

  if (!form.make.trim() || !form.model.trim() || !form.body_type.trim()) {
    errorMessage.value = 'Please fill in Make, Model, and Body type.'
    return
  }

  if (uploadingCount.value > 0) {
    errorMessage.value = 'Please wait for photos to finish uploading before saving.'
    return
  }

  if (options.publish && readyPhotos.value.length === 0) {
    errorMessage.value = 'Add at least one photo before publishing this vehicle.'
    return
  }

  if (!supabase) {
    errorMessage.value = 'Supabase is not configured. Add its URL and anon key to your environment.'
    return
  }

  saving.value = true
  const wasNew = !savedId.value

  try {
    const parsedMileage = Math.max(0, Number(form.mileage) || 0)
    const payload = {
      make: form.make.trim(),
      model: form.model.trim(),
      variant: form.variant.trim(),
      year: form.year,
      mileage: parsedMileage,
      fuel: form.fuel.trim(),
      transmission: form.transmission.trim(),
      drive: form.drive.trim(),
      body_type: form.body_type.trim(),
      seats: form.seats,
      engine: form.engine.trim(),
      location: form.location.trim() || 'Mombasa',
      status: form.status,
      tags: form.tags,
      is_published: options.publish,
    }

    const result = savedId.value
      ? await supabase.from('vehicles').update(payload).eq('id', savedId.value).select('id').single()
      : await supabase.from('vehicles').insert(payload).select('id').single()

    if (result.error) {
      showError(result.error)
      return
    }

    const vehicleId = result.data.id
    form.is_published = options.publish

    const pendingToInsert = readyPhotos.value.filter((photo) => photo.dbId === null)
    if (pendingToInsert.length > 0) {
      const altText = `${form.year} ${form.make} ${form.model}`.trim()
      const rows = pendingToInsert.map((photo) => ({
        vehicle_id: vehicleId,
        cloudinary_public_id: photo.cloudinary_public_id,
        secure_url: photo.secure_url,
        width: photo.width,
        height: photo.height,
        format: photo.format,
        alt_text: altText,
        position: photos.value.findIndex((item) => item.localId === photo.localId),
      }))

      const { data: insertedImages, error: imagesError } = await supabase
        .from('vehicle_images')
        .insert(rows)
        .select('*')

      if (imagesError) {
        showError(imagesError)
        return
      }

      insertedImages.forEach((row, idx) => {
        const target = pendingToInsert[idx]
        if (target) {
          target.dbId = row.id
          target.position = row.position
        }
      })
    }

    if (options.addAnother) {
      photos.value.forEach(revokePreview)
      photos.value = []
      savedId.value = null
      Object.assign(form, createInitialForm())
      pasteText.value = ''
      pasteSummary.value = ''
      successMessage.value = options.publish
        ? 'Vehicle published! Ready to add the next one.'
        : 'Draft saved! Ready to add the next one.'
      if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    successMessage.value = options.publish ? 'Vehicle published.' : 'Draft saved.'
    if (wasNew) {
      savedId.value = vehicleId
      await navigateTo(options.publish ? `/vehicles/${vehicleId}` : `/admin/vehicles/${vehicleId}`)
    }
  } catch (error) {
    showError(error)
  } finally {
    saving.value = false
  }
}

async function deleteVehicle() {
  if (!supabase || !savedId.value) return
  errorMessage.value = ''
  successMessage.value = ''
  deleting.value = true

  try {
    const publicIds = photos.value
      .map((photo) => photo.cloudinary_public_id)
      .filter((id): id is string => Boolean(id))

    if (publicIds.length) {
      const accessToken = await getAdminAccessToken()
      for (const publicId of publicIds) {
        await deleteCloudinaryAsset(publicId, accessToken)
      }
    }

    const { error } = await supabase.from('vehicles').delete().eq('id', savedId.value)
    if (error) throw error
    await navigateTo('/admin')
  } catch (error) {
    showError(error)
    deleting.value = false
    confirmDelete.value = false
  }
}
</script>

<template>
  <form class="vehicle-editor" @submit.prevent="saveVehicle({ publish: form.is_published })">
    <div class="editor-quick-bar">
      <div class="editor-quick-bar-copy">
        <strong>{{ savedId ? 'Editing listing' : 'Quick Add Vehicle' }}</strong>
        <span>
          {{
            savedId
              ? 'Changes to photos save immediately; click Update below to save text changes.'
              : 'Add photos first — they upload in the background while you fill in the details.'
          }}
        </span>
      </div>
      <button
        type="button"
        class="admin-secondary-button editor-paste-toggle"
        @click="showPasteBox = !showPasteBox"
      >
        ✎ Paste Listing Text
      </button>
    </div>

    <div v-if="showPasteBox" class="editor-section editor-paste-panel">
      <div class="editor-paste-head">
        <div>
          <strong>Paste a WhatsApp or classifieds caption</strong>
          <p>We’ll automatically extract make, model, year, mileage, fuel, transmission, and drive.</p>
        </div>
        <button type="button" class="editor-tip-close" aria-label="Close" @click="showPasteBox = false">✕</button>
      </div>
      <textarea
        v-model="pasteText"
        rows="3"
        placeholder="e.g. 2021 Toyota Prado TX 2.8L Diesel Automatic 4WD 42,000 km 7 seater SUV Mombasa"
      ></textarea>
      <div class="editor-paste-actions">
        <button type="button" class="admin-primary-button" @click="applyListingText">
          Auto-fill details
        </button>
      </div>
    </div>

    <div v-if="pasteSummary" class="admin-form-success" role="status">{{ pasteSummary }}</div>

    <!-- 01 Photos First -->
    <section class="editor-section">
      <div class="editor-section-heading editor-section-heading-spread">
        <div class="editor-section-heading-left">
          <span>01</span>
          <div>
            <h2>Photos</h2>
            <p>
              <template v-if="uploadingCount > 0">Uploading {{ uploadingCount }} photo{{ uploadingCount === 1 ? '' : 's' }} in the background…</template>
              <template v-else-if="readyPhotos.length > 0">Drag photos to reorder — the first photo is the cover.</template>
              <template v-else>Drop photos first — they upload while you fill the details.</template>
            </p>
          </div>
        </div>
        <span class="editor-photo-counter">{{ photos.length }} / {{ MAX_VEHICLE_PHOTOS }}</span>
      </div>

      <div
        class="editor-dropzone"
        :class="{ 'is-dragging': isDragging }"
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="onDropFiles"
      >
        <div class="editor-upload-buttons">
          <label class="editor-upload-btn is-primary">
            <input type="file" accept="image/*" capture="environment" @change="onFileInput" />
            <span>📷 Take photo</span>
          </label>
          <label class="editor-upload-btn">
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple @change="onFileInput" />
            <span>🖼 Choose photos</span>
          </label>
        </div>
        <p class="editor-dropzone-hint">
          Photos upload in the background while you fill in the details. You can also drag photos here.
        </p>
      </div>

      <div v-if="showLandscapeTip" class="editor-tip-banner">
        <span>▭ Tip: landscape photos look best. Turn the phone sideways when taking pictures.</span>
        <button
          type="button"
          class="editor-tip-close"
          aria-label="Dismiss tip"
          @click="showLandscapeTip = false"
        >✕</button>
      </div>

      <div v-if="loadingImages" class="admin-loading">Loading photos…</div>
      <div v-else-if="photos.length" class="admin-image-grid">
        <article
          v-for="(photo, index) in photos"
          :key="photo.localId"
          :draggable="photo.status === 'ready' && !reordering"
          :class="{
            'is-cover': index === 0,
            'is-dragging': draggedPhotoId === photo.localId,
            'is-drop-target': dropTargetPhotoId === photo.localId,
          }"
          @dragstart="startPhotoDrag($event, photo)"
          @dragover="allowPhotoDrop($event, photo.localId)"
          @drop="dropPhoto($event, photo.localId)"
          @dragend="clearPhotoDrag"
        >
          <div class="admin-image-thumb">
            <img :src="photo.secure_url" :alt="photo.alt_text || `${form.make} ${form.model}`" draggable="false" />
            <span v-if="index === 0" class="admin-cover-badge">★ Cover</span>
            <span v-if="photo.status === 'uploading'" class="admin-upload-badge">Uploading…</span>
            <span v-else-if="photo.status === 'error'" class="admin-upload-badge is-error">Failed</span>
          </div>
          <div class="admin-image-actions">
            <button
              type="button"
              :disabled="reordering || index === 0 || photo.status === 'uploading'"
              aria-label="Move photo earlier"
              @click="movePhoto(index, index - 1)"
            >←</button>
            <button
              type="button"
              :disabled="reordering || index === photos.length - 1 || photo.status === 'uploading'"
              aria-label="Move photo later"
              @click="movePhoto(index, index + 1)"
            >→</button>
            <button
              type="button"
              class="is-danger"
              :disabled="reordering || photo.status === 'uploading'"
              @click="removePhoto(photo)"
            >Remove</button>
          </div>
        </article>
      </div>
    </section>

    <!-- 02 Essential Details -->
    <section class="editor-section">
      <div class="editor-section-heading editor-section-heading-spread">
        <div class="editor-section-heading-left">
          <span>02</span>
          <div>
            <h2>Essential details</h2>
            <p>Tap quick options or type a custom value.</p>
          </div>
        </div>
        <span class="editor-required-note">* Required</span>
      </div>

      <div class="editor-stack">
        <div class="editor-chip-group">
          <span class="editor-field-label">Make *</span>
          <div class="editor-chips">
            <button
              v-for="make in POPULAR_MAKES"
              :key="make"
              type="button"
              class="editor-chip"
              :class="{ 'is-active': form.make.toLowerCase() === make.toLowerCase() }"
              @click="selectMake(make)"
            >{{ make }}</button>
          </div>
          <input
            v-model.trim="form.make"
            class="editor-input"
            required
            maxlength="80"
            placeholder="Or type any make (e.g. Porsche)"
          />
        </div>

        <div class="editor-chip-group">
          <span class="editor-field-label">Model *</span>
          <div v-if="modelSuggestions.length" class="editor-chips">
            <button
              v-for="model in modelSuggestions"
              :key="model"
              type="button"
              class="editor-chip"
              :class="{ 'is-active': form.model.toLowerCase() === model.toLowerCase() }"
              @click="selectModel(model)"
            >{{ model }}</button>
          </div>
          <input
            v-model.trim="form.model"
            class="editor-input"
            required
            maxlength="80"
            :placeholder="form.make ? `Type ${form.make} model` : 'e.g. Prado'"
          />
        </div>

        <div class="editor-field-grid">
          <label>
            <span>Year *</span>
            <input v-model.number="form.year" type="number" min="1950" max="2100" required />
          </label>
          <label>
            <span>Mileage (km)</span>
            <input v-model.trim="form.mileage" type="number" min="0" inputmode="numeric" placeholder="e.g. 42000" />
          </label>
        </div>

        <div class="editor-chip-group">
          <span class="editor-field-label">Body type *</span>
          <div class="editor-chips">
            <button
              v-for="type in BODY_TYPES"
              :key="type"
              type="button"
              class="editor-chip"
              :class="{ 'is-active': form.body_type.toLowerCase() === type.toLowerCase() }"
              @click="form.body_type = type"
            >{{ type }}</button>
          </div>
          <input
            v-model.trim="form.body_type"
            class="editor-input"
            required
            placeholder="e.g. SUV"
          />
        </div>

        <div class="editor-segment-grid">
          <div class="editor-segment-block">
            <span class="editor-field-label">Transmission</span>
            <div class="editor-segmented">
              <button
                v-for="option in TRANSMISSIONS"
                :key="option"
                type="button"
                :class="{ 'is-active': form.transmission === option }"
                @click="form.transmission = option"
              >{{ option }}</button>
            </div>
          </div>

          <div class="editor-segment-block">
            <span class="editor-field-label">Fuel type</span>
            <div class="editor-segmented">
              <button
                v-for="option in FUEL_TYPES"
                :key="option"
                type="button"
                :class="{ 'is-active': form.fuel === option }"
                @click="form.fuel = option"
              >{{ option }}</button>
            </div>
          </div>

          <div class="editor-segment-block">
            <span class="editor-field-label">Drive</span>
            <div class="editor-segmented">
              <button
                v-for="option in DRIVE_TYPES"
                :key="option"
                type="button"
                :class="{ 'is-active': form.drive === option }"
                @click="form.drive = option"
              >{{ option }}</button>
            </div>
          </div>

          <div class="editor-segment-block">
            <span class="editor-field-label">Availability</span>
            <div class="editor-segmented">
              <button
                v-for="option in STATUS_OPTIONS"
                :key="option.value"
                type="button"
                :class="{ 'is-active': form.status === option.value }"
                @click="form.status = option.value"
              >{{ option.label }}</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 03 Extra Specs & Tags -->
    <section class="editor-section">
      <div class="editor-section-heading editor-section-heading-spread">
        <div class="editor-section-heading-left">
          <span>03</span>
          <div>
            <h2>More specs &amp; tags</h2>
            <p>Optional details and homepage/filter highlights.</p>
          </div>
        </div>
        <span class="editor-tag-count">{{ form.tags.length }} selected</span>
      </div>

      <div class="editor-stack">
        <div class="editor-field-grid">
          <label class="editor-span-two">
            <span>Variant / trim</span>
            <input v-model.trim="form.variant" maxlength="120" placeholder="e.g. TX 2.8L Diesel" />
          </label>
          <label>
            <span>Engine</span>
            <input v-model.trim="form.engine" placeholder="e.g. 2.8L Turbo Diesel" />
          </label>
          <label>
            <span>Seats</span>
            <input v-model.number="form.seats" type="number" min="1" max="20" required />
          </label>
          <label class="editor-span-two">
            <span>Location</span>
            <input v-model.trim="form.location" placeholder="Mombasa" />
          </label>
        </div>

        <div class="editor-chip-group">
          <span class="editor-field-label">Listing tags</span>
          <div class="editor-chips">
            <button
              v-for="tag in PRESET_TAGS"
              :key="tag.value"
              type="button"
              class="editor-chip"
              :class="{ 'is-active': form.tags.includes(tag.value) }"
              @click="toggleTag(tag.value)"
            >
              <span v-if="form.tags.includes(tag.value)">✓ </span>{{ tag.label }}
            </button>
            <button
              v-for="tag in customTags"
              :key="tag"
              type="button"
              class="editor-chip is-active"
              @click="toggleTag(tag)"
            >
              ✓ {{ tag }} ×
            </button>
          </div>
          <div class="editor-custom-tag-row">
            <input
              v-model="customTag"
              type="text"
              placeholder="Add extra tag (press Enter)..."
              @keydown.enter.prevent="addCustomTag"
            />
            <button type="button" class="admin-secondary-button" @click="addCustomTag">Add</button>
          </div>
        </div>
      </div>
    </section>

    <div v-if="errorMessage" class="admin-form-error" role="alert">{{ errorMessage }}</div>
    <div v-if="successMessage" class="admin-form-success" role="status">{{ successMessage }}</div>

    <!-- Delete section when editing -->
    <div v-if="savedId" class="editor-danger-row">
      <button
        v-if="!confirmDelete"
        class="admin-danger-button"
        type="button"
        :disabled="saving || uploadingCount > 0 || deleting"
        @click="confirmDelete = true"
      >
        Delete vehicle
      </button>
      <div v-else class="editor-delete-group">
        <span class="editor-delete-confirm-label">Delete this listing permanently?</span>
        <button
          class="admin-danger-button is-solid"
          type="button"
          :disabled="deleting"
          @click="deleteVehicle"
        >
          {{ deleting ? 'Deleting…' : 'Confirm delete' }}
        </button>
        <button
          class="admin-secondary-button"
          type="button"
          :disabled="deleting"
          @click="confirmDelete = false"
        >
          Keep
        </button>
      </div>
    </div>

    <!-- Sticky Bottom Action Bar -->
    <div class="editor-sticky-bar">
      <div class="editor-sticky-status">
        <span v-if="uploadingCount > 0" class="is-uploading">
          Uploading {{ uploadingCount }} photo{{ uploadingCount === 1 ? '' : 's' }}…
        </span>
        <span v-else-if="readyPhotos.length > 0" class="is-ready">
          ✓ {{ readyPhotos.length }} photo{{ readyPhotos.length === 1 ? '' : 's' }} ready
        </span>
        <span v-else class="is-muted">Add at least 1 photo to publish</span>
      </div>

      <div class="editor-sticky-actions">
        <NuxtLink class="admin-secondary-button" to="/admin">Cancel</NuxtLink>
        <button
          class="admin-secondary-button"
          type="button"
          :disabled="saving || uploadingCount > 0 || deleting"
          @click="saveVehicle({ publish: false })"
        >
          {{ savedId && form.is_published ? 'Unpublish & save draft' : 'Save draft' }}
        </button>
        <button
          v-if="!savedId"
          class="admin-secondary-button"
          type="button"
          :disabled="saving || uploadingCount > 0 || !canPublish"
          @click="saveVehicle({ publish: true, addAnother: true })"
        >
          ＋ Save &amp; add another
        </button>
        <button
          class="admin-publish-button"
          type="button"
          :disabled="saving || uploadingCount > 0 || deleting"
          @click="saveVehicle({ publish: true })"
        >
          {{ saving ? 'Saving…' : savedId && form.is_published ? '✓ Update listing' : '✓ Publish vehicle' }}
        </button>
      </div>
    </div>
  </form>
</template>
