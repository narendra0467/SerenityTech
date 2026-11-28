import { useRef } from 'react'

const GLOWS = { tide: '69 214 192', sand: '233 201 143' }

/* 3D mouse-tilt wrapper with a cursor-tracking spotlight. Inert on touch devices;
   with reduced motion the spotlight still follows the cursor but nothing tilts. */
export default function TiltCard({ children, className = '', glow = 'tide', max = 7 }) {
  const ref = useRef(null)

  const onMove = (e) => {
    const el = ref.current
    if (!el || window.matchMedia('(pointer: coarse)').matches) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.style.transform = `perspective(900px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max).toFixed(2)}deg)`
  }

  const onLeave = () => {
    const el = ref.current
    if (el) el.style.transform = ''
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`group/tilt relative transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
        style={{
          background: `radial-gradient(300px circle at var(--mx, 50%) var(--my, 50%), rgb(${GLOWS[glow]} / 0.12), transparent 65%)`,
        }}
      />
      {children}
    </div>
  )
}
