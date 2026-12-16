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

  const params = {
    allowed_formats: 'jpg,png,webp',
    folder: 'global-jmk/vehicles',
    timestamp: String(Math.floor(Date.now() / 1000)),
  }

  return {
    ...params,
    apiKey: cloudinaryApiKey,
    cloudName: cloudinaryCloudName,
    signature: signCloudinaryParams(params, cloudinaryApiSecret),
    maxFileSize: 10 * 1024 * 1024,
  }
})
