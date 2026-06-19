import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { uploadImage, fetchGallery, resolveImageUrl, API_BASE } from './api'
import './App.css'

let toastId = 0

function ConfidenceBar({ value, delay = 0 }) {
  const pct = Math.round(value * 100)
  const tone = pct >= 75 ? 'high' : pct >= 45 ? 'mid' : 'low'
  return (
    <div className={`confidence-bar tone-${tone}`}>
      <motion.div
        className="confidence-fill"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      />
      <span className="confidence-value">{pct}%</span>
    </div>
  )
}

function App() {
  const [dragActive, setDragActive] = useState(false)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [gallery, setGallery] = useState([])
  const [galleryError, setGalleryError] = useState(null)
  const [toasts, setToasts] = useState([])
  const [lightbox, setLightbox] = useState(null)
  const fileInputRef = useRef(null)

  const pushToast = useCallback((message, kind = 'error') => {
    const id = ++toastId
    setToasts((t) => [...t, { id, message, kind }])
    setTimeout(() => {
      setToasts((t) => t.filter((toast) => toast.id !== id))
    }, 5000)
  }, [])

  const dismissToast = (id) => setToasts((t) => t.filter((toast) => toast.id !== id))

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
    let active = true
    fetchGallery()
      .then((data) => {
        if (active) {
          setGallery(data.samples ?? [])
          setGalleryError(null)
        }
      })
      .catch((err) => {
        if (active) setGalleryError(err.message)
      })
    return () => {
      active = false
    }
  }, [])

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      pushToast('Solo se aceptan archivos de imagen')
      return
    }

    setResult(null)
    setPreview(URL.createObjectURL(file))
    setLoading(true)

    try {
      const data = await uploadImage(file)
      setResult(data)
      pushToast('Análisis completado', 'success')
      loadGallery()
    } catch (err) {
      pushToast(
        err.message === 'Failed to fetch'
          ? 'No se pudo conectar con el servidor. ¿Está el backend corriendo?'
          : err.message,
      )
    } finally {
      setLoading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    handleFile(e.dataTransfer.files?.[0])
  }

  return (
    <div className="app">
      <div className="toast-stack">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              className={`toast toast-${t.kind}`}
              initial={{ opacity: 0, y: -16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
              onClick={() => dismissToast(t.id)}
            >
              <span>{t.kind === 'success' ? '✅' : '⚠️'}</span>
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <motion.header
        className="topbar"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="badge-pulse">● en vivo</span>
        <h1>🦁 WildLens AI</h1>
        <p>Sube una foto de un animal y analízala con YOLOv8 + Groq LLM</p>
      </motion.header>

      <main className="layout">
        <motion.section
          className={`dropzone ${dragActive ? 'active' : ''} ${loading ? 'loading' : ''}`}
          onDragOver={(e) => {
            e.preventDefault()
            setDragActive(true)
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          {preview ? (
            <div className="dropzone-preview-wrap">
              <img src={preview} alt="preview" className="dropzone-preview" />
              {loading && (
                <div className="scan-overlay">
                  <div className="scan-line" />
                </div>
              )}
              <span className="dropzone-hint">Haz clic para cambiar la imagen</span>
            </div>
          ) : (
            <>
              <motion.span
                className="dropzone-icon"
                animate={dragActive ? { y: [0, -10, 0] } : { y: 0 }}
                transition={{ duration: 0.6, repeat: dragActive ? Infinity : 0 }}
              >
                📷
              </motion.span>
              <p>Arrastra una imagen aquí o haz clic para elegir un archivo</p>
              <span className="dropzone-sub">PNG, JPG o WEBP</span>
            </>
          )}
        </motion.section>

        <motion.section
          className="results"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                key="loading"
                className="status-block"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="spinner" />
                <p className="status">Analizando imagen…</p>
              </motion.div>
            )}

            {!loading && result && (
              <motion.div
                key="result"
                className="result-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <h2>Detecciones</h2>
                {result.vision.detections.length === 0 ? (
                  <p className="muted">No se detectaron objetos.</p>
                ) : (
                  <ul className="detections">
                    {result.vision.detections.map((d, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                      >
                        <span className="label">{d.label}</span>
                        <ConfidenceBar value={d.confidence} delay={0.1 + i * 0.08} />
                      </motion.li>
                    ))}
                  </ul>
                )}

                <h2>Análisis del LLM</h2>
                <p className="llm-analysis">{result.llm_analysis}</p>
              </motion.div>
            )}

            {!loading && !result && (
              <motion.p
                key="empty"
                className="muted"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                El resultado del análisis aparecerá aquí.
              </motion.p>
            )}
          </AnimatePresence>
        </motion.section>
      </main>

      <section className="gallery-section">
        <h2>Galería <span className="count-chip">{gallery.length}</span></h2>
        {galleryError && <p className="status error">⚠️ {galleryError}</p>}
        {gallery.length === 0 && !galleryError ? (
          <p className="muted">Aún no hay imágenes analizadas.</p>
        ) : (
          <div className="gallery-grid">
            <AnimatePresence>
              {gallery.map((sample, i) => (
                <motion.div
                  className="gallery-card"
                  key={sample.filepath}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: Math.min(i * 0.04, 0.4) }}
                  whileHover={{ y: -6 }}
                  onClick={() => setLightbox(sample)}
                >
                  <img src={resolveImageUrl(sample.filepath)} alt="" loading="lazy" />
                  <div className="gallery-tags">
                    {sample.detections.length === 0 ? (
                      <span className="tag muted">sin detecciones</span>
                    ) : (
                      sample.detections.map((d, j) => (
                        <span className="tag" key={j}>{d.label}</span>
                      ))
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <motion.div
              className="lightbox-card"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="lightbox-close" onClick={() => setLightbox(null)}>✕</button>
              <img src={resolveImageUrl(lightbox.filepath)} alt="" />
              <div className="lightbox-tags">
                {lightbox.detections.length === 0 ? (
                  <span className="tag muted">sin detecciones</span>
                ) : (
                  lightbox.detections.map((d, j) => (
                    <span className="tag" key={j}>
                      {d.label} · {(d.confidence * 100).toFixed(0)}%
                    </span>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="footer">
        <span className="muted">API: {API_BASE}</span>
      </footer>
    </div>
  )
}

export default App
