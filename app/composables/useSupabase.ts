export function useSupabase() {
  const { $supabase } = useNuxtApp()
  if (!$supabase) {
    throw createError({
      statusCode: 503,
      statusMessage:
        'The admin portal is not configured. Add the Supabase URL and anon key to your environment.',
    })
  }
  return $supabase
}
