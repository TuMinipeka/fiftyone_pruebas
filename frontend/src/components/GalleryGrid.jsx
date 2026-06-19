// MEJORADO: grid estático -> grid de 3 columnas con aspect-ratio consistente, chips coloreados por
// clase, confidence score más alto visible, hover con overlay oscuro listando detecciones, click abre
// el detalle en un drawer lateral (manejado por el padre vía onSelect).
import { motion } from 'framer-motion'
import { classColor } from '../utils'
import { resolveImageUrl } from '../api'

export default function GalleryGrid({ samples, onSelect }) {
  return (
    <div className="gallery-grid">
      {samples.map((sample, i) => {
        const topConfidence = sample.detections.length
          ? Math.max(...sample.detections.map((d) => d.confidence))
          : null
        return (
          <motion.div
            className="gallery-card"
            key={sample.id + sample.filepath}
            layout
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(i * 0.03, 0.3) }}
            whileHover={{ scale: 1.05 }}
            onClick={() => onSelect(sample)}
          >
            <img src={resolveImageUrl(sample.filepath)} alt="" loading="lazy" />

            <div className="gallery-card-overlay">
              {sample.detections.length === 0 ? (
                <span className="muted small">Sin detecciones</span>
              ) : (
                <ul className="overlay-detection-list">
                  {sample.detections.map((d, j) => (
                    <li key={j} className="font-mono">
                      {d.label} · {(d.confidence * 100).toFixed(0)}%
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="gallery-card-footer">
              <div className="gallery-chips">
                {sample.detections.length === 0 ? (
                  <span className="chip chip-muted">sin detecciones</span>
                ) : (
                  [...new Set(sample.detections.map((d) => d.label))].slice(0, 3).map((label) => (
                    <span key={label} className="chip" style={{ background: classColor(label) }}>
                      {label}
                    </span>
                  ))
                )}
              </div>
              {topConfidence !== null && (
                <span className="font-mono top-confidence">{(topConfidence * 100).toFixed(0)}%</span>
              )}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
