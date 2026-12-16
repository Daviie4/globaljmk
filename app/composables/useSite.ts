export type NormalizedVehicleStatus = 'available' | 'new' | 'reserved' | 'sold'

const STATUS_META: Record<
  NormalizedVehicleStatus,
  { badge: string; availability: string; cssKey: NormalizedVehicleStatus }
> = {
  available: { badge: 'Available', availability: 'Available to enquire', cssKey: 'available' },
  new: { badge: 'Just arrived', availability: 'New arrival', cssKey: 'new' },
  reserved: { badge: 'Reserved', availability: 'Currently reserved', cssKey: 'reserved' },
  sold: { badge: 'Sold', availability: 'Sold', cssKey: 'sold' },
}

/** Build a WhatsApp chat URL targeting the configured dealership number. */
export function useWhatsAppUrl(message: string) {
  const { site } = useAppConfig()
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`
}

/** Normalize raw vehicle status strings into consistent labels and CSS keys. */
export function getVehicleStatusMeta(status: string) {
  if (status === 'new' || status === 'reserved' || status === 'sold' || status === 'available') {
    return STATUS_META[status]
  }
  return STATUS_META.available
}
