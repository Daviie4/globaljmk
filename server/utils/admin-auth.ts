import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import type { Database } from '../../app/types/database'

export async function requireAdmin(event: H3Event) {
  const config = useRuntimeConfig(event)
  const authorization = getHeader(event, 'authorization')
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Sign in as an administrator.' })
  }

  if (!config.public.supabaseUrl || !config.public.supabaseAnonKey) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Supabase is not configured on the server.',
    })
  }

  const supabase = createClient<Database>(
    config.public.supabaseUrl,
    config.public.supabaseAnonKey,
    { auth: { autoRefreshToken: false, persistSession: false } },
  )
  const { data, error } = await supabase.auth.getUser(token)

  if (error || !data.user) {
    throw createError({ statusCode: 401, statusMessage: 'Your admin session is invalid.' })
  }

  if (data.user.app_metadata.role !== 'admin') {
    throw createError({ statusCode: 403, statusMessage: 'Administrator access is required.' })
  }

  return config
}

export function signCloudinaryParams(
  params: Record<string, string>,
  apiSecret: string,
) {
  const canonical = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&')

  return createHash('sha1')
    .update(`${canonical}${apiSecret}`)
    .digest('hex')
}
