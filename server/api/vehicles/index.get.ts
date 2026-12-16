import { createClient } from '@supabase/supabase-js'
import sampleVehicles from '../../../data/vehicles.json'
import type { Database } from '../../../app/types/database'
import type { Vehicle } from '../../../app/types/vehicle'

export default defineEventHandler(async (event): Promise<Vehicle[]> => {
  const config = useRuntimeConfig(event)

  if (config.public.catalogSource === 'json') {
    return sampleVehicles
  }

  if (config.public.catalogSource !== 'supabase') {
    throw createError({ statusCode: 500, statusMessage: 'Invalid catalog source configuration.' })
  }

  if (!config.public.supabaseUrl || !config.public.supabaseAnonKey) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Supabase is required when the catalog source is set to Supabase.',
    })
  }

  const supabase = createClient<Database>(
    config.public.supabaseUrl,
    config.public.supabaseAnonKey,
    { auth: { autoRefreshToken: false, persistSession: false } },
  )
  const { data: rows, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (error) {
    throw createError({ statusCode: 502, statusMessage: `Could not load vehicle inventory: ${error.message}` })
  }
  if (!rows.length) return []

  const { data: images, error: imageError } = await supabase
    .from('vehicle_images')
    .select('*')
    .in('vehicle_id', rows.map((row) => row.id))
    .order('position')

  if (imageError) {
    throw createError({ statusCode: 502, statusMessage: `Could not load vehicle photos: ${imageError.message}` })
  }

  const imagesByVehicle = new Map<string, string[]>()
  for (const image of images) {
    const current = imagesByVehicle.get(image.vehicle_id) ?? []
    current.push(image.secure_url)
    imagesByVehicle.set(image.vehicle_id, current)
  }

  return rows.map((row) => ({
    id: row.id,
    make: row.make,
    model: row.model,
    variant: row.variant,
    year: row.year,
    mileage: row.mileage,
    fuel: row.fuel,
    transmission: row.transmission,
    drive: row.drive,
    bodyType: row.body_type,
    seats: row.seats,
    engine: row.engine,
    location: row.location,
    status: row.status,
    tags: row.tags,
    images: imagesByVehicle.get(row.id) ?? [],
  }))
})
