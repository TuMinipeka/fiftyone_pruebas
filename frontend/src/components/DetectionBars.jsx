// MEJORADO: lista estática -> barras horizontales animadas (ancho crece al montar, delay escalonado),
// color por rango de confianza, hover resalta el bounding box correspondiente en la imagen,
// badge de FiftyOne ID copiable al click con feedback visual.
// Estados propios: copied (boolean, se resetea solo tras 2s)
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check, Box } from 'lucide-react'
import { confidenceTone, toneColor, truncateId } from '../utils'

export default function DetectionBars({ detections, sampleId, hoveredIndex, onHover }) {
  const [copied, setCopied] = useState(false)

  const copyId = async () => {
    if (!sampleId) return
    try {
      await navigator.clipboard.writeText(sampleId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard unavailable — silently ignore
    }
  }

  return (
    <div className="detection-panel">
      <div className="detection-panel-header">
        <h2>Detecciones YOLO</h2>
        {sampleId && (
          <button className="id-badge" onClick={copyId} title="Copiar FiftyOne ID">
            <Box size={12} />
            <span className="font-mono">{truncateId(sampleId)}</span>
            {copied ? <Check size={12} className="id-badge-check" /> : <Copy size={12} />}
          </button>
        )}
      </div>

      {detections.length === 0 ? (
        <p className="muted">No se detectaron objetos.</p>
      ) : (
        <ul className="bars-list">
          {detections.map((d, i) => {
            const tone = confidenceTone(d.confidence)
            const pct = Math.round(d.confidence * 100)
            return (
              <li
                key={i}
                className={`bar-row ${hoveredIndex === i ? 'bar-row-active' : ''}`}
                onMouseEnter={() => onHover?.(i)}
                onMouseLeave={() => onHover?.(null)}
              >
                <span className="bar-label">{d.label}</span>
                <div className="bar-track">
                  <motion.div
                    className="bar-fill"
                    style={{ background: toneColor[tone] }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
                <span className="bar-value font-mono">{pct}%</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
