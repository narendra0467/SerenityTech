import { useEffect, useRef, useState } from 'react'
import { addView, removeView, updateView, setNear, setSoon, setVisible, resizeView } from './stage.js'

const GLOW_RGB = { tide: '69 214 192', sand: '233 201 143' }

function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/* Places one 3D scene in the page.

     <Scene3D scene="services" accent="tide" compact className="absolute -top-6 -right-6 h-44 w-44" />

   - `scene`    key from src/components/three/scenes/index.js
   - `accent`   'tide' (consulting) or 'sand' (Academy)
   - `compact`  small placement (cards): the scene drops fine detail
   - `bleed`    how far the picture may spill past the box on every side, as a
                fraction of the box (default 0.14), so nothing is cut off hard at
                the box edge. The scene is framed on the box, not on the spill.
   - `reduced`  force the static pose (default: the visitor's reduced-motion setting)
   - children   optional stand-in (an icon, say) shown in the middle of the box
                only when the 3D cannot be shown at all

   The box fills its parent unless `className` sizes/positions it. Decorative:
   aria-hidden, no pointer events. three.js is not in this file — it loads on
   demand, once, the first time any scene comes near the screen; scenes within
   about a screen of the viewport are then built ahead of time, one by one.
   Placements that show the same object (same scene, accent, compact and box
   shape) share one built scene, so repeating an object across the cards of a
   page is cheap. Until a scene has painted (and for good without WebGL or if anything fails)
   the box shows a soft glow in the accent colour. */
export default function Scene3D({
  scene,
  accent = 'tide',
  compact = false,
  className = '',
  bleed = 0.14,
  reduced,
  children,
}) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const viewRef = useRef(null)
  const [status, setStatus] = useState('idle')
  const [systemReduced, setSystemReduced] = useState(prefersReducedMotion)
  const isReduced = reduced ?? systemReduced
  const props = { scene, accent, compact, bleed, reduced: isReduced }
  const propsRef = useRef(props)
  propsRef.current = props

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq?.addEventListener) return
    const onChange = () => setSystemReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const el = rootRef.current
    const canvas = canvasRef.current
    if (!el || !canvas) return
    setStatus('idle')
    const view = addView({ el, canvas, onStatus: setStatus, ...propsRef.current })
    viewRef.current = view
    if (view.status !== 'idle') setStatus(view.status)

    const cleanups = []
    if ('IntersectionObserver' in window) {
      // "near": load the 3D code and build the scene a little before it shows
      const nearIo = new IntersectionObserver(
        ([entry]) => entry.isIntersecting && setNear(view, true),
        { rootMargin: '360px 120px' },
      )
      // "soon": about a screen away — built ahead of time when the page is idle
      const soonIo = new IntersectionObserver(([entry]) => entry.isIntersecting && setSoon(view), {
        rootMargin: '150% 120px',
      })
      // "visible": only views on screen are rendered
      const visibleIo = new IntersectionObserver(([entry]) => setVisible(view, entry.isIntersecting), {
        rootMargin: '48px',
      })
      nearIo.observe(el)
      soonIo.observe(el)
      visibleIo.observe(el)
      cleanups.push(() => nearIo.disconnect(), () => soonIo.disconnect(), () => visibleIo.disconnect())
    } else {
      setNear(view, true)
      setVisible(view, true)
    }
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => resizeView(view))
      ro.observe(canvas)
      cleanups.push(() => ro.disconnect())
    } else {
      const onResize = () => resizeView(view)
      window.addEventListener('resize', onResize)
      cleanups.push(() => window.removeEventListener('resize', onResize))
    }
    resizeView(view)

    return () => {
      cleanups.forEach((fn) => fn())
      removeView(view)
      viewRef.current = null
    }
  }, [])

  useEffect(() => {
    updateView(viewRef.current, { scene, accent, compact, bleed, reduced: isReduced })
  }, [scene, accent, compact, bleed, isReduced])

  // a <canvas> does not stretch between left/right insets, so size it outright
  const spill = `${-bleed * 100}%`
  const span = `${(1 + 2 * bleed) * 100}%`
  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-scene={scene}
      data-status={status}
      className={`scene3d ${className}`}
      style={{ '--scene-rgb': GLOW_RGB[accent] ?? GLOW_RGB.tide }}
    >
      <span className="scene3d-glow" />
      {children && status === 'failed' && <span className="scene3d-fallback">{children}</span>}
      <canvas
        ref={canvasRef}
        className="scene3d-canvas"
        style={{ top: spill, left: spill, width: span, height: span }}
      />
    </div>
  )
}
