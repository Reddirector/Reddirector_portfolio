import { useEffect, useRef, useState } from 'react'

/**
 * Custom Crimson Drafting Cursor (strictly Black, Red, and White Washi aesthetic):
 * - Hairline #C8102E crosshairs with sliding edge ruler ticks
 * - Live X / Y coordinate readout
 * - Drag-to-measure box (Shift+Drag anywhere, or drag on non-text background)
 * - Disabled on coarse-pointer (touch) devices and prefers-reduced-motion
 */
export default function DraftingCursor() {
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [interactive, setInteractive] = useState(false)
  const [coords, setCoords] = useState({ x: 0, y: 0 })
  const [measure, setMeasure] = useState(null)

  const dragStart = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (isTouch || reduced) return undefined

    setEnabled(true)

    const onMove = (e) => {
      const x = Math.round(e.clientX)
      const y = Math.round(e.clientY)
      setCoords({ x, y })
      setVisible(true)

      const hit = e.target?.closest?.('a, button, [role="tab"], input, textarea, select')
      setInteractive(Boolean(hit))

      if (dragStart.current) {
        setMeasure({
          x1: dragStart.current.x,
          y1: dragStart.current.y,
          x2: x,
          y2: y,
        })
      }
    }

    const onDown = (e) => {
      if (e.button !== 0) return
      // Allow Shift+Drag anywhere, or dragging on empty non-interactive/non-text areas
      const isControl = e.target?.closest?.('a, button, input, textarea, select, [role="tab"], code, pre')
      if (e.shiftKey || !isControl) {
        if (e.shiftKey) e.preventDefault()
        document.body.style.userSelect = 'none'
        dragStart.current = { x: Math.round(e.clientX), y: Math.round(e.clientY) }
        setMeasure(null)
      }
    }

    const onUp = () => {
      document.body.style.userSelect = ''
      dragStart.current = null
      setMeasure(null)
    }

    const onLeave = () => {
      document.body.style.userSelect = ''
      setVisible(false)
      dragStart.current = null
      setMeasure(null)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('mouseleave', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  if (!enabled || !visible) return null

  const box = measure
    ? {
        left: Math.min(measure.x1, measure.x2),
        top: Math.min(measure.y1, measure.y2),
        width: Math.abs(measure.x2 - measure.x1),
        height: Math.abs(measure.y2 - measure.y1),
      }
    : null

  const showBox = box && (box.width > 6 || box.height > 6)

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden select-none" aria-hidden="true">
      {/* Hairline Horizontal & Vertical Crimson Crosshairs */}
      <div
        className="absolute inset-x-0 h-[1px] bg-[#C8102E]/20"
        style={{ transform: `translate3d(0, ${coords.y}px, 0)` }}
      />
      <div
        className="absolute inset-y-0 w-[1px] bg-[#C8102E]/20"
        style={{ transform: `translate3d(${coords.x}px, 0, 0)` }}
      />

      {/* Edge Ruler Ticks (Top & Left) */}
      <div
        className="absolute top-0 h-2.5 w-[1.5px] bg-[#C8102E]"
        style={{ transform: `translate3d(${coords.x}px, 0, 0)` }}
      />
      <div
        className="absolute left-0 h-[1.5px] w-2.5 bg-[#C8102E]"
        style={{ transform: `translate3d(0, ${coords.y}px, 0)` }}
      />

      {/* Center Reticle (outer wrapper moves at 0ms latency; inner ring animates scale only) */}
      <div
        className="absolute left-0 top-0"
        style={{ transform: `translate3d(${coords.x}px, ${coords.y}px, 0)` }}
      >
        <div
          className={`-ml-2.5 -mt-2.5 h-5 w-5 rounded-full border transition-[transform,border-color,background-color] duration-150 ease-out ${
            interactive
              ? 'scale-125 border-[#C8102E] bg-[#C8102E]/10'
              : 'scale-100 border-[#C8102E]/75'
          }`}
        />
        <span className="absolute left-0 top-0 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C8102E]" />
      </div>

      {/* Coordinate Readout */}
      <div
        className="absolute left-4 top-4 border border-[#C8102E]/45 bg-white/95 px-1.5 py-0.5 font-mono text-[0.58rem] font-bold tabular-nums text-[#C8102E]"
        style={{ transform: `translate3d(${Math.min(coords.x, window.innerWidth - 96)}px, ${Math.min(coords.y, window.innerHeight - 36)}px, 0)` }}
      >
        {coords.x}, {coords.y}
      </div>

      {/* Drag-to-Measure Box */}
      {showBox && (
        <div
          className="absolute border border-dashed border-[#C8102E] bg-[#C8102E]/[0.06]"
          style={{
            left: box.left,
            top: box.top,
            width: box.width,
            height: box.height,
          }}
        >
          <span className="absolute -bottom-5 right-0 bg-[#C8102E] px-1.5 py-0.5 font-mono text-[0.58rem] font-bold tabular-nums text-white">
            {box.width} × {box.height} px
          </span>
        </div>
      )}
    </div>
  )
}
