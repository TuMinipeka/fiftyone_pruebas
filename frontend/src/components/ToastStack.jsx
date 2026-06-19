// MEJORADO: "live feed" en la esquina inferior derecha — cada subida exitosa dispara un toast con
// thumbnail + detecciones que se auto-descarta en 4s; también cubre mensajes simples de validación.
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle } from 'lucide-react'

export default function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="toast-stack">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className={`toast toast-${t.kind}`}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
            onClick={() => onDismiss(t.id)}
          >
            {t.thumbnail && <img src={t.thumbnail} alt="" className="toast-thumb" />}
            <div className="toast-body">
              <div className="toast-title">
                {t.kind === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                {t.message}
              </div>
              {t.detections?.length > 0 && (
                <div className="toast-tags">
                  {t.detections.slice(0, 3).map((d, i) => (
                    <span key={i} className="font-mono toast-tag">{d.label} {(d.confidence * 100).toFixed(0)}%</span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
