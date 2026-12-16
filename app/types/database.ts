export type VehicleStatus = 'available' | 'new' | 'reserved' | 'sold'

export interface VehicleRow {
  id: string
  make: string
  model: string
  variant: string
  year: number
  mileage: number
  fuel: string
  transmission: string
  drive: string
  body_type: string
  seats: number
  engine: string
  location: string
  status: VehicleStatus
  tags: string[]
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface VehicleImageRow {
  id: string
  vehicle_id: string
  cloudinary_public_id: string | null
  secure_url: string
  width: number | null
  height: number | null
  format: string | null
  alt_text: string
  position: number
  created_at: string
}

type TableDefinition<Row, Insert, Update> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

type VehicleInsert = Omit<VehicleRow, 'id' | 'created_at' | 'updated_at'>
type VehicleImageInsert = Omit<VehicleImageRow, 'id' | 'created_at'>

export interface Database {
  public: {
    Tables: {
      vehicles: TableDefinition<VehicleRow, VehicleInsert, Partial<VehicleInsert>>
      vehicle_images: TableDefinition<
        VehicleImageRow,
        VehicleImageInsert,
        Partial<VehicleImageInsert>
      >
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
