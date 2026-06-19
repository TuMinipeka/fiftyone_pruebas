// MEJORADO: overlay de bounding boxes posicionado sobre la imagen con divs absolutos (no canvas),
// coloreado por clase, con resaltado cuando se hace hover en la barra de detección correspondiente.
import { classColor } from '../utils'

export default function BoundingBoxOverlay({ detections, hoveredIndex, onHover }) {
  const withBoxes = detections.filter((d) => Array.isArray(d.bounding_box))
  if (withBoxes.length === 0) return null

  return (
    <div className="bbox-layer">
      {detections.map((d, i) => {
        if (!Array.isArray(d.bounding_box)) return null
        const [x, y, w, h] = d.bounding_box
        const color = classColor(d.label)
        const isHovered = hoveredIndex === i
        const isDimmed = hoveredIndex !== null && hoveredIndex !== i
        return (
          <div
            key={i}
            className={`bbox-box ${isHovered ? 'bbox-hovered' : ''} ${isDimmed ? 'bbox-dimmed' : ''}`}
            style={{
              left: `${x * 100}%`,
              top: `${y * 100}%`,
              width: `${w * 100}%`,
              height: `${h * 100}%`,
              borderColor: color,
            }}
            onMouseEnter={() => onHover?.(i)}
            onMouseLeave={() => onHover?.(null)}
          >
            <span className="bbox-tag" style={{ background: color }}>
              {d.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}
