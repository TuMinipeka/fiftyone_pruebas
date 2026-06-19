// MEJORADO: texto del LLM aparece con efecto typewriter (setInterval), header con modelo + ícono Zap,
// resaltado automático de palabras clave de conservación, botón de copiar con feedback (check 2s).
// Estados propios: typedLength (progreso del typewriter), copied (boolean, se resetea a los 2s)
// Nota: el padre debe renderizar este componente con key={idÚnicoDelAnálisis} para que el typewriter
// reinicie por remount en vez de un setState síncrono dentro del efecto.
import { useEffect, useRef, useState } from 'react'
import { Zap, Copy, Check } from 'lucide-react'
import { highlightConservation } from '../utils'

export default function LLMPanel({ text, emptyText = 'El análisis aparecerá aquí.' }) {
  const [typedLength, setTypedLength] = useState(0)
  const [copied, setCopied] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    clearInterval(intervalRef.current)
    if (!text) return

    const totalDurationMs = 1600
    const tickMs = 24
    const ticks = totalDurationMs / tickMs
    const charsPerTick = Math.max(1, Math.ceil(text.length / ticks))

    intervalRef.current = setInterval(() => {
      setTypedLength((prev) => {
        const next = prev + charsPerTick
        if (next >= text.length) {
          clearInterval(intervalRef.current)
          return text.length
        }
        return next
      })
    }, tickMs)

    return () => clearInterval(intervalRef.current)
  }, [text])

  const isComplete = typedLength >= (text?.length ?? 0)

  const copyText = async () => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard unavailable — silently ignore
    }
  }

  return (
    <div className="llm-panel">
      <div className="llm-panel-header">
        <span className="llm-model-badge">
          <Zap size={13} />
          llama-3.3-70b · Groq
        </span>
        {text && (
          <button className="copy-btn" onClick={copyText}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copiado' : 'Copiar análisis'}
          </button>
        )}
      </div>

      <div className="llm-text">
        {!text ? (
          <span className="muted">{emptyText}</span>
        ) : isComplete ? (
          highlightConservation(text).map((part) =>
            part.highlight ? (
              <span key={part.key} className="conservation-highlight">{part.text}</span>
            ) : (
              <span key={part.key}>{part.text}</span>
            ),
          )
        ) : (
          <>
            {text.slice(0, typedLength)}
            <span className="typewriter-cursor" />
          </>
        )}
      </div>
    </div>
  )
}
