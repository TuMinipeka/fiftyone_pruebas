// MEJORADO: sidebar fijo de 260px con navegación entre vistas, estadísticas en tiempo real del dataset
// (total imágenes, clases únicas, muestra más reciente) y filtros funcionales de galería (clase + confianza
// mínima vía checkboxes/slider — sin filtro de fecha porque el backend no devuelve timestamp por muestra).
import { ScanSearch, Images, BarChart3 } from 'lucide-react'
import { classColor } from '../utils'

const NAV_ITEMS = [
  { id: 'analyze', label: 'Analizar', icon: ScanSearch },
  { id: 'gallery', label: 'Galería', icon: Images },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
]

export default function Sidebar({ view, onChangeView, gallery, filters, onChangeFilters }) {
  const allDetections = gallery.flatMap((s) => s.detections)
  const uniqueClasses = [...new Set(allDetections.map((d) => d.label))].sort()
  const mostRecent = gallery[gallery.length - 1]

  const toggleClass = (label) => {
    const next = new Set(filters.classes)
    if (next.has(label)) next.delete(label)
    else next.add(label)
    onChangeFilters({ ...filters, classes: next })
  }

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${view === id ? 'nav-item-active' : ''}`}
            onClick={() => onChangeView(id)}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-section">
        <h3 className="sidebar-title">Dataset</h3>
        <div className="stat-row">
          <span>Imágenes analizadas</span>
          <span className="font-mono stat-value">{gallery.length}</span>
        </div>
        <div className="stat-row">
          <span>Clases únicas</span>
          <span className="font-mono stat-value">{uniqueClasses.length}</span>
        </div>
        {mostRecent && (
          <div className="stat-row stat-row-col">
            <span>Última muestra</span>
            <span className="font-mono stat-value-small">{mostRecent.filepath.split('/').pop()}</span>
          </div>
        )}
      </div>

      {view === 'gallery' && (
        <div className="sidebar-section">
          <h3 className="sidebar-title">Filtros</h3>

          <div className="filter-block">
            <span className="filter-label">Confianza mínima</span>
            <input
              type="range"
              min="0"
              max="100"
              value={filters.minConfidence}
              onChange={(e) => onChangeFilters({ ...filters, minConfidence: Number(e.target.value) })}
              className="confidence-slider"
            />
            <span className="font-mono filter-value">{filters.minConfidence}%</span>
          </div>

          <div className="filter-block">
            <span className="filter-label">Clases</span>
            <div className="class-checkboxes">
              {uniqueClasses.length === 0 && <span className="muted small">Sin clases aún</span>}
              {uniqueClasses.map((label) => (
                <label key={label} className="class-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.classes.has(label)}
                    onChange={() => toggleClass(label)}
                  />
                  <span className="class-dot" style={{ background: classColor(label) }} />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
