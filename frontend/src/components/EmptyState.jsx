// MEJORADO: estado vacío de galería con ilustración SVG inline (cámara) en vez de un texto gris plano.
export default function EmptyState() {
  return (
    <div className="empty-state">
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="28" width="76" height="52" rx="8" stroke="#2A2D35" strokeWidth="3" />
        <path d="M32 28L38 18H58L64 28" stroke="#2A2D35" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="48" cy="54" r="16" stroke="#FF6D00" strokeWidth="3" />
        <circle cx="48" cy="54" r="7" stroke="#FF6D00" strokeWidth="3" />
        <circle cx="74" cy="38" r="3" fill="#2A2D35" />
      </svg>
      <p>Sube tu primera imagen para comenzar el análisis</p>
    </div>
  )
}
