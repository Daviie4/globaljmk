import Swal from 'sweetalert2'

export function getAdminErrorMessage(error: unknown) {
  if (typeof error === 'string') return error
  if (error instanceof Error) return error.message
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message
  }
  return 'An unexpected error occurred.'
}

export async function showAdminError(error: unknown) {
  await Swal.fire({
    icon: 'error',
    title: 'Something went wrong',
    text: getAdminErrorMessage(error),
    confirmButtonColor: '#365c43',
  })
}

export async function showAdminSuccess(title: string) {
  await Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 2600,
    timerProgressBar: true,
  }).fire({
    icon: 'success',
    title,
  })
}

export async function confirmAdminDelete(vehicleName: string) {
  const result = await Swal.fire({
    icon: 'warning',
    title: `Delete ${vehicleName}?`,
    text: 'This permanently removes the vehicle and its photos.',
    showCancelButton: true,
    confirmButtonText: 'Delete vehicle',
    cancelButtonText: 'Keep vehicle',
    confirmButtonColor: '#9a4a40',
    cancelButtonColor: '#667068',
  })

  return result.isConfirmed
}
