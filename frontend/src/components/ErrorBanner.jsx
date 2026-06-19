// MEJORADO: banner de error persistente (no un toast que desaparece) con botón de reintentar explícito.
import { AlertTriangle, RotateCw } from 'lucide-react'

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner">
      <AlertTriangle size={16} />
      <span>{message}</span>
      {onRetry && (
        <button className="retry-btn" onClick={onRetry}>
          <RotateCw size={13} />
          Reintentar
        </button>
      )}
    </div>
  )
}
