import type { VehicleStatus } from '../types/database'

export const MAX_VEHICLE_PHOTOS = 15

export const POPULAR_MAKES = [
  'Toyota',
  'Subaru',
  'Nissan',
  'Mazda',
  'Honda',
  'Mercedes-Benz',
  'BMW',
  'Lexus',
  'Land Rover',
  'Mitsubishi',
  'Suzuki',
  'Volkswagen',
] as const

export const MODELS_BY_MAKE: Record<string, string[]> = {
  Toyota: [
    'Prado',
    'Land Cruiser',
    'Harrier',
    'RAV4',
    'Hilux',
    'Corolla',
    'Fielder',
    'Vitz',
    'Noah',
    'Voxy',
    'Crown',
    'Fortuner',
  ],
  Subaru: ['Forester', 'Outback', 'Impreza', 'XV', 'Legacy', 'WRX', 'Levorg'],
  Nissan: ['X-Trail', 'Note', 'Patrol', 'Navara', 'Juke', 'Qashqai', 'Serena', 'Sylphy'],
  Mazda: ['CX-5', 'Demio', 'Axela', 'Atenza', 'CX-3', 'CX-8', 'BT-50'],
  Honda: ['CR-V', 'Fit', 'Vezel', 'Civic', 'Accord', 'Stepwgn', 'Grace'],
  'Mercedes-Benz': ['C-Class', 'E-Class', 'S-Class', 'GLC', 'GLE', 'G-Class', 'A-Class'],
  BMW: ['3 Series', '5 Series', 'X1', 'X3', 'X5', 'X6'],
  Lexus: ['RX', 'NX', 'LX', 'GX', 'IS', 'ES'],
  'Land Rover': ['Range Rover', 'Range Rover Sport', 'Evoque', 'Defender', 'Discovery'],
  Mitsubishi: ['Outlander', 'Pajero', 'RVR', 'L200', 'Eclipse Cross'],
  Suzuki: ['Swift', 'Jimny', 'Vitara', 'Escudo', 'Alto', 'Baleno'],
  Volkswagen: ['Golf', 'Tiguan', 'Touareg', 'Passat', 'Polo'],
}

export const BODY_TYPES = ['SUV', 'Sedan', 'Hatchback', 'Pickup', 'Luxury', 'Wagon', 'Van'] as const
export const TRANSMISSIONS = ['Automatic', 'Manual', 'CVT'] as const
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric'] as const
export const DRIVE_TYPES = ['4WD', 'AWD', '2WD'] as const

export const STATUS_OPTIONS: { value: VehicleStatus; label: string }[] = [
  { value: 'available', label: 'Available' },
  { value: 'new', label: 'New arrival' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'sold', label: 'Sold' },
]

export const PRESET_TAGS: { value: string; label: string }[] = [
  { value: 'featured', label: 'Featured on Home' },
  { value: 'newArrival', label: 'New Arrival' },
  { value: 'familyCar', label: 'Family Car' },
  { value: 'premiumSUV', label: 'Premium SUV' },
  { value: 'luxury', label: 'Luxury' },
  { value: 'executiveCar', label: 'Executive' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'affordable', label: 'Value Pick' },
]

export interface ParsedListingFields {
  make?: string
  model?: string
  year?: number
  mileage?: number
  fuel?: string
  transmission?: string
  drive?: string
  body_type?: string
  seats?: number
  engine?: string
  location?: string
  variant?: string
}

const KNOWN_MAKES = [...Object.keys(MODELS_BY_MAKE), 'Audi', 'Porsche', 'Volvo', 'Isuzu', 'Ford']

/** Extract common vehicle listing fields from pasted WhatsApp or classifieds text. */
export function parseListingText(raw: string): ParsedListingFields {
  const text = raw.replace(/\s+/g, ' ').trim()
  if (!text) return {}

  const result: ParsedListingFields = {}

  const yearMatch = text.match(/\b(199\d|20[0-3]\d)\b/)
  if (yearMatch) {
    result.year = Number(yearMatch[1])
  }

  const mileageMatch = text.match(/(\d{1,3}(?:,\d{3})+|\d{4,6})\s*k?m\b/i)
  if (mileageMatch?.[1]) {
    const parsed = Number(mileageMatch[1].replace(/,/g, ''))
    if (!Number.isNaN(parsed) && parsed >= 0) result.mileage = parsed
  }

  const makeMatch = KNOWN_MAKES.find((make) =>
    new RegExp(`\\b${make.replace('-', '[-\\s]?')}\\b`, 'i').test(text),
  )
  if (makeMatch) {
    result.make = makeMatch
    const candidateModels = MODELS_BY_MAKE[makeMatch] ?? []
    const modelMatch = candidateModels.find((model) =>
      new RegExp(`\\b${model.replace('-', '[-\\s]?')}\\b`, 'i').test(text),
    )
    if (modelMatch) result.model = modelMatch
  }

  if (/\b(hybrid|e-power|phev)\b/i.test(text)) result.fuel = 'Hybrid'
  else if (/\b(electric|ev)\b/i.test(text)) result.fuel = 'Electric'
  else if (/\bdiesel\b/i.test(text)) result.fuel = 'Diesel'
  else if (/\bpetrol|gasoline\b/i.test(text)) result.fuel = 'Petrol'

  if (/\bcvt\b/i.test(text)) result.transmission = 'CVT'
  else if (/\bmanual\b/i.test(text)) result.transmission = 'Manual'
  else if (/\b(auto|automatic|tiptronic)\b/i.test(text)) result.transmission = 'Automatic'

  if (/\b(4wd|4x4)\b/i.test(text)) result.drive = '4WD'
  else if (/\bawd\b/i.test(text)) result.drive = 'AWD'
  else if (/\b(2wd|fwd|rwd)\b/i.test(text)) result.drive = '2WD'

  const bodyMatch = BODY_TYPES.find((type) => new RegExp(`\\b${type}\\b`, 'i').test(text))
  if (bodyMatch) result.body_type = bodyMatch

  const seatsMatch = text.match(/\b(\d{1,2})\s*(?:seater|seats)\b/i)
  if (seatsMatch?.[1]) {
    const seats = Number(seatsMatch[1])
    if (seats >= 1 && seats <= 20) result.seats = seats
  }

  const engineMatch = text.match(/\b(\d\.\d\s*l?(?:\s*turbo)?(?:\s*diesel|\s*petrol|\s*v6|\s*v8)?)\b/i)
  if (engineMatch?.[1]) {
    result.engine = engineMatch[1].trim()
  }

  if (/\bnairobi\b/i.test(text)) result.location = 'Nairobi'
  else if (/\bmombasa\b/i.test(text)) result.location = 'Mombasa'

  return result
}
