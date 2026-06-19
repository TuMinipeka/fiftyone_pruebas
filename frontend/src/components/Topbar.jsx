// MEJORADO: topbar minimalista con logo, indicador pulsante de estado del backend (verde/rojo)
// y acceso directo a la FiftyOne App nativa en localhost:5151.
import { ExternalLink } from 'lucide-react'

export default function Topbar({ backendOnline }) {
  return (
    <header className="topbar">
      <div className="topbar-brand">
        <span className="topbar-logo">🦁</span>
        <span className="topbar-title">WildLens AI</span>
      </div>

      <div className="topbar-right">
        <span className={`status-dot ${backendOnline ? 'status-online' : 'status-offline'}`} />
        <span className="status-text">{backendOnline ? 'Backend conectado' : 'Backend desconectado'}</span>
        <a
          className="fiftyone-link"
          href="http://localhost:5151"
          target="_blank"
          rel="noreferrer"
        >
          Open FiftyOne App
          <ExternalLink size={13} />
        </a>
      </div>
    </header>
  )
}
