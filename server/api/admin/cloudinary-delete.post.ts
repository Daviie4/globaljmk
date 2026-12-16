import { requireAdmin, signCloudinaryParams } from '../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  const config = await requireAdmin(event)
  const { cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret } = config

  if (!cloudinaryCloudName || !cloudinaryApiKey || !cloudinaryApiSecret) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Cloudinary is not configured on the server.',
    })
  }

  const body = await readBody<{ publicId?: string }>(event)
  const publicId = body?.publicId
  if (
    typeof publicId !== 'string' ||
    !publicId.startsWith('global-jmk/vehicles/') ||
    publicId.includes('..')
  ) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid vehicle image identifier.' })
  }

  const params = {
    public_id: publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
  }
  const form = new URLSearchParams({
    ...params,
    api_key: cloudinaryApiKey,
    signature: signCloudinaryParams(params, cloudinaryApiSecret),
  })

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinaryCloudName)}/image/destroy`,
    { method: 'POST', body: form },
  )
  const result = (await response.json()) as {
    result?: string
    error?: { message?: string }
  }

  if (!response.ok || (result.result !== 'ok' && result.result !== 'not found')) {
    throw createError({
      statusCode: 502,
      statusMessage: result.error?.message || 'Cloudinary could not delete this image.',
    })
  }

  return { deleted: true }
})
