import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const url = config.public.supabaseUrl
  const anonKey = config.public.supabaseAnonKey

  if (!url || !anonKey) {
    return { provide: { supabase: null } }
  }

  const supabase = createClient<Database>(url, anonKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
  })

  return { provide: { supabase } }
})
