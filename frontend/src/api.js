const API_BASE = 'http://localhost:8000'

export async function uploadImage(file) {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch(`${API_BASE}/api/images/upload`, {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    const detail = await res.json().catch(() => null)
    throw new Error(detail?.detail || `Error ${res.status} al subir la imagen`)
  }

  return res.json()
}

export async function fetchGallery() {
  const res = await fetch(`${API_BASE}/api/images/gallery`)
  if (!res.ok) throw new Error(`Error ${res.status} al cargar la galería`)
  return res.json()
}

export function resolveImageUrl(filepath) {
  const filename = filepath.split('/').pop()
  return `${API_BASE}/static/${filename}`
}

export { API_BASE }
