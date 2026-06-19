// MEJORADO: panel de estadísticas del dataset — gráfico de barras horizontales de clases más detectadas
// (solo divs + width%, sin librerías de charts), total de samples, confianza promedio. Todo se calcula
// en el cliente a partir de GET /api/images/gallery, sin datos inventados.
import { classColor } from '../utils'

export default function StatsPanel({ gallery }) {
  const allDetections = gallery.flatMap((s) => s.detections)
  const counts = {}
  for (const d of allDetections) {
    counts[d.label] = (counts[d.label] || 0) + 1
  }
  const topClasses = Object.entries(counts).sort((a, b) => b[1] - a[1])
  const maxCount = topClasses[0]?.[1] ?? 1

  const avgConfidence = allDetections.length
    ? allDetections.reduce((acc, d) => acc + d.confidence, 0) / allDetections.length
    : null

  return (
    <div className="stats-view">
      <div className="stats-cards">
        <div className="stat-card">
          <span className="stat-card-label">Samples en el dataset</span>
          <span className="stat-card-value font-mono">{gallery.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label">Detecciones totales</span>
          <span className="stat-card-value font-mono">{allDetections.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label">Confianza promedio</span>
          <span className="stat-card-value font-mono">
            {avgConfidence !== null ? `${(avgConfidence * 100).toFixed(1)}%` : '—'}
          </span>
        </div>
      </div>

      <div className="stats-chart-card">
        <h2>Clases más detectadas</h2>
        {topClasses.length === 0 ? (
          <p className="muted">Aún no hay detecciones registradas.</p>
        ) : (
          <ul className="class-bar-list">
            {topClasses.map(([label, count]) => (
              <li key={label} className="class-bar-row">
                <span className="class-bar-label">{label}</span>
                <div className="class-bar-track">
                  <div
                    className="class-bar-fill"
                    style={{ width: `${(count / maxCount) * 100}%`, background: classColor(label) }}
                  />
                </div>
                <span className="font-mono class-bar-count">{count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
