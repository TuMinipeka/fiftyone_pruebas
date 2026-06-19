// MEJORADO: aplica los filtros del sidebar (clase + confianza mínima) al grid, maneja estado vacío con
// ilustración SVG, banner de error con reintento, y abre el drawer de detalle al seleccionar una card.
// Estados propios: selectedSample (muestra abierta en el drawer lateral)
import { useState } from 'react'
import GalleryGrid from './GalleryGrid'
import DetailDrawer from './DetailDrawer'
import EmptyState from './EmptyState'
import ErrorBanner from './ErrorBanner'

export default function GalleryView({ gallery, filters, error, onRetry }) {
  const [selectedSample, setSelectedSample] = useState(null)

  const filtered = gallery.filter((sample) => {
    const passesConfidence = sample.detections.some(
      (d) => d.confidence * 100 >= filters.minConfidence,
    ) || (sample.detections.length === 0 && filters.minConfidence === 0)

    const passesClass =
      filters.classes.size === 0 ||
      sample.detections.some((d) => filters.classes.has(d.label))

    return passesConfidence && passesClass
  })

  return (
    <div className="gallery-view">
      <h2>
        Galería <span className="count-chip font-mono">{filtered.length}</span>
      </h2>

      {error && <ErrorBanner message={error} onRetry={onRetry} />}

      {!error && gallery.length === 0 && <EmptyState />}

      {!error && gallery.length > 0 && filtered.length === 0 && (
        <p className="muted">Ninguna muestra coincide con los filtros activos.</p>
      )}

      {filtered.length > 0 && <GalleryGrid samples={filtered} onSelect={setSelectedSample} />}

      <DetailDrawer sample={selectedSample} onClose={() => setSelectedSample(null)} />
    </div>
  )
}
