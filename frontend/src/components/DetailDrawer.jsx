// MEJORADO: modal lateral deslizante (desde la derecha) con el detalle completo de una muestra de la
// galería — imagen grande con bounding boxes, barras de detección y análisis LLM completo (si la muestra
// fue subida tras esta actualización; las anteriores muestran un mensaje en vez de inventar un análisis).
// Estados propios: hoveredIndex (sincroniza imagen <-> barras, igual que en AnalyzeView)
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import BoundingBoxOverlay from './BoundingBoxOverlay'
import DetectionBars from './DetectionBars'
import LLMPanel from './LLMPanel'
import { resolveImageUrl } from '../api'

export default function DetailDrawer({ sample, onClose }) {
  const [hoveredIndex, setHoveredIndex] = useState(null)

  return (
    <AnimatePresence>
      {sample && (
        <>
          <motion.div
            className="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="detail-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          >
            <button className="drawer-close" onClick={onClose}>
              <X size={18} />
            </button>

            <div className="upload-preview-frame drawer-image-frame">
              <img src={resolveImageUrl(sample.filepath)} alt="" />
              <BoundingBoxOverlay detections={sample.detections} hoveredIndex={hoveredIndex} onHover={setHoveredIndex} />
            </div>

            <DetectionBars
              detections={sample.detections}
              sampleId={sample.id}
              hoveredIndex={hoveredIndex}
              onHover={setHoveredIndex}
            />

            <LLMPanel
              key={sample.id}
              text={sample.llm_analysis}
              emptyText="Sin análisis narrativo guardado para esta muestra."
            />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
