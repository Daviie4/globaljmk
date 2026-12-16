export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return

  const supabase = useNuxtApp().$supabase
  if (!supabase) {
    return navigateTo('/admin/login?setup=required')
  }

  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    return navigateTo({
      path: '/admin/login',
      query: { redirect: to.fullPath },
    })
  }

  if (data.user.app_metadata.role !== 'admin') {
    await supabase.auth.signOut()
    return navigateTo('/admin/login?error=not-admin')
  }
})
