// MEJORADO: 4 estados explícitos (idle, dragover, uploading, success) en vez de un solo div estático.
// Idle: ícono de cámara con animación "breathe". Dragover: borde naranja + overlay. Uploading: preview +
// barra de progreso por fases (Guardando -> YOLO -> Groq). Success: imagen con bounding boxes reales
// dibujados encima (BoundingBoxOverlay), sincronizados por hover con las barras de detección.
// Estados propios: dragActive (boolean, solo visual del drag-and-drop)
import { useRef, useState } from 'react'
import { Camera, ImageOff } from 'lucide-react'
import BoundingBoxOverlay from './BoundingBoxOverlay'

const PHASE_LABELS = {
  saving: 'Guardando imagen…',
  yolo: 'Ejecutando YOLOv8…',
  groq: 'Consultando Groq…',
}

export default function UploadZone({ preview, phase, result, hoveredIndex, onHover, onFile }) {
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)
  const isUploading = phase === 'saving' || phase === 'yolo' || phase === 'groq'

  const phaseOrder = ['saving', 'yolo', 'groq']
  const phaseIndex = phaseOrder.indexOf(phase)
  const progressPct = phaseIndex >= 0 ? ((phaseIndex + 1) / phaseOrder.length) * 100 : 0

  return (
    <section
      className={`upload-zone ${dragActive ? 'drag-active' : ''} ${isUploading ? 'uploading' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setDragActive(true)
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragActive(false)
        onFile(e.dataTransfer.files?.[0])
      }}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => onFile(e.target.files?.[0])}
      />

      {dragActive ? (
        <div className="upload-state drop-hint">
          <ImageOff size={40} />
          <p>Suelta la imagen</p>
        </div>
      ) : preview ? (
        <div className="upload-preview-wrap">
          <div className="upload-preview-frame">
            <img src={preview} alt="preview" className="upload-preview-img" />
            {result && <BoundingBoxOverlay detections={result.vision.detections} hoveredIndex={hoveredIndex} onHover={onHover} />}
          </div>

          {isUploading && (
            <div className="phase-progress">
              <div className="phase-track">
                <div className="phase-fill" style={{ width: `${progressPct}%` }} />
              </div>
              <span className="phase-label font-mono">{PHASE_LABELS[phase]}</span>
            </div>
          )}

          {!isUploading && <span className="dropzone-hint">Haz clic para cambiar la imagen</span>}
        </div>
      ) : (
        <div className="upload-state">
          <span className="breathe-icon">
            <Camera size={44} />
          </span>
          <p>Arrastra una imagen aquí o haz clic para elegir un archivo</p>
          <span className="dropzone-sub">PNG, JPG o WEBP</span>
        </div>
      )}
    </section>
  )
}
