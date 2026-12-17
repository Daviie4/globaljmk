// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css', 'sweetalert2/dist/sweetalert2.min.css'],
  runtimeConfig: {
    cloudinaryCloudName: '',
    cloudinaryApiKey: '',
    cloudinaryApiSecret: '',
    public: {
      supabaseUrl: '',
      supabaseAnonKey: '',
      catalogSource: 'json',
    },
  },
})
