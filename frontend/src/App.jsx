// MEJORADO: layout completo de página única -> dashboard de dos paneles (sidebar fijo + contenido),
// con topbar de estado del backend, vista de Análisis/Galería/Stats, live-feed de toasts por subida,
// y banner persistente cuando el backend está desconectado.
// Estados manejados aquí: view (pestaña activa), gallery (+galleryError), backendOnline (polling),
// filters (clase + confianza para la galería), toasts (live feed)
import { useCallback, useEffect, useState } from 'react'
import { fetchGallery, checkHealth } from './api'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import AnalyzeView from './components/AnalyzeView'
import GalleryView from './components/GalleryView'
import StatsPanel from './components/StatsPanel'
import ToastStack from './components/ToastStack'
import ErrorBanner from './components/ErrorBanner'
import './App.css'

let toastId = 0

function App() {
  const [view, setView] = useState('analyze')
  const [gallery, setGallery] = useState([])
  const [galleryError, setGalleryError] = useState(null)
  const [backendOnline, setBackendOnline] = useState(true)
  const [filters, setFilters] = useState({ classes: new Set(), minConfidence: 0 })
  const [toasts, setToasts] = useState([])

  const pushToast = useCallback((toast) => {
    const id = ++toastId
    setToasts((t) => [...t, { id, ...toast }])
    setTimeout(() => {
      setToasts((t) => t.filter((item) => item.id !== id))
    }, 4000)
  }, [])

  const dismissToast = (id) => setToasts((t) => t.filter((item) => item.id !== id))

  const loadGallery = useCallback(async () => {
    try {
      const data = await fetchGallery()
      setGallery(data.samples ?? [])
      setGalleryError(null)
    } catch (err) {
      setGalleryError(err.message)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchGallery()
      .then((data) => {
        if (cancelled) return
        setGallery(data.samples ?? [])
        setGalleryError(null)
      })
      .catch((err) => {
        if (!cancelled) setGalleryError(err.message)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const poll = async () => {
      try {
        await checkHealth()
        if (!cancelled) setBackendOnline(true)
      } catch {
        if (!cancelled) setBackendOnline(false)
      }
    }
    poll()
    const interval = setInterval(poll, 5000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [])

  const handleUploadSuccess = (data, previewUrl) => {
    pushToast({
      kind: 'success',
      message: 'Análisis completado',
      thumbnail: previewUrl,
      detections: data.vision.detections,
    })
    loadGallery()
  }

  const handleUploadError = (err) => {
    pushToast({
      kind: 'error',
      message:
        err.message === 'Failed to fetch'
          ? 'No se pudo conectar con el servidor.'
          : err.message,
    })
  }

  const handleInvalidFile = () => {
    pushToast({ kind: 'error', message: 'Solo se aceptan archivos de imagen' })
  }

  return (
    <div className="app-shell">
      <Topbar backendOnline={backendOnline} />

      <div className="app-body">
        <Sidebar
          view={view}
          onChangeView={setView}
          gallery={gallery}
          filters={filters}
          onChangeFilters={setFilters}
        />

        <main className="main-content">
          {!backendOnline && (
            <ErrorBanner message="Backend desconectado — asegúrate de correr uvicorn en :8000" />
          )}

          {view === 'analyze' && (
            <AnalyzeView
              onUploadSuccess={handleUploadSuccess}
              onUploadError={handleUploadError}
              onInvalidFile={handleInvalidFile}
            />
          )}

          {view === 'gallery' && (
            <GalleryView
              gallery={gallery}
              filters={filters}
              error={galleryError}
              onRetry={loadGallery}
            />
          )}

          {view === 'stats' && <StatsPanel gallery={gallery} />}
        </main>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}

export default App
