// MEJORADO: vista principal de análisis — orquesta UploadZone + DetectionBars + LLMPanel, comparte
// hoveredIndex entre la imagen (bounding boxes) y las barras de confianza, y simula visualmente las
// fases de la subida (guardado/YOLO/Groq) mientras espera la respuesta real del backend.
// Estados propios: preview (url local), phase (fase visual actual), result (respuesta real del backend),
// hoveredIndex (sincroniza imagen <-> barras)
import { useState } from 'react'
import { uploadImage } from '../api'
import UploadZone from './UploadZone'
import DetectionBars from './DetectionBars'
import LLMPanel from './LLMPanel'

export default function AnalyzeView({ onUploadSuccess, onUploadError, onInvalidFile }) {
  const [preview, setPreview] = useState(null)
  const [phase, setPhase] = useState(null)
  const [result, setResult] = useState(null)
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      onInvalidFile()
      return
    }

    setResult(null)
    setPreview(URL.createObjectURL(file))
    setPhase('saving')

    const t1 = setTimeout(() => setPhase('yolo'), 500)
    const t2 = setTimeout(() => setPhase('groq'), 1400)

    try {
      const data = await uploadImage(file)
      clearTimeout(t1)
      clearTimeout(t2)
      setPhase(null)
      setResult(data)
      onUploadSuccess(data, preview)
    } catch (err) {
      clearTimeout(t1)
      clearTimeout(t2)
      setPhase(null)
      onUploadError(err)
    }
  }

  return (
    <div className="analyze-layout">
      <UploadZone
        preview={preview}
        phase={phase}
        result={result}
        hoveredIndex={hoveredIndex}
        onHover={setHoveredIndex}
        onFile={handleFile}
      />

      <div className="results-panel">
        {result ? (
          <>
            <DetectionBars
              detections={result.vision.detections}
              sampleId={result.vision.sample_id}
              hoveredIndex={hoveredIndex}
              onHover={setHoveredIndex}
            />
            <LLMPanel key={result.vision.sample_id} text={result.llm_analysis} />
          </>
        ) : (
          <p className="muted results-placeholder">
            {phase ? 'Analizando imagen…' : 'El resultado del análisis aparecerá aquí.'}
          </p>
        )}
      </div>
    </div>
  )
}
