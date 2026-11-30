/* Insights: a fanned stack of three article pages with a pen hovering over
   them. Back page in polished sand metal, middle page in lacquered pale
   "paper", front page a slab of dark glass: an opaque core with a line of light
   round it, an image tile and polished line blocks (no real text) under the
   clear shell, whose rim lets the sheets behind show through. One line at a time lights up, like a
   reading cursor moving down the page; the fan breathes very slightly. */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  AccentLight,
  BodyMaterial,
  COLORS,
  EmissiveMaterial,
  GLOW_BLEND,
  GlassMaterial,
  Glow,
  MOVING,
  Merge,
  MetalMaterial,
  PhysicalMaterial,
  Rig,
  RoundedBox,
  Slab,
  damp,
  useAccent,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

const W = 1.62
const H = 2.2

/* Body lines of the front page: [x centre, y, width]. */
const LINES = [
  [0, -0.2, 1.26],
  [0, -0.385, 1.26],
  [0, -0.57, 1.26],
  [-0.21, -0.755, 0.84],
]
const LINES_COMPACT = [
  [0, -0.3, 1.22],
  [-0.2, -0.66, 0.82],
]
const CUT = 0.32 // the folded top-right corner of the front page
// the raised "text": pale lacquer, so it stays light where polished metal would
// mirror the dark studio
const INK = { metalness: 0.35, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.3 }
const BACK_FAN = 0.42 // how far the back sheet is fanned out (the middle one about half)

/* Soft light pool, drawn on the page under the lit line (a camera-facing
   sprite would cut through the tilted page). */
function makeSpillTexture() {
  const size = 96
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.4, 'rgba(255,255,255,0.35)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/* Page outline: a rounded rectangle with the top-right corner folded away. */
function pageShape(w, h, r, cut) {
  const x = w / 2
  const y = h / 2
  const shape = new THREE.Shape()
  shape.moveTo(-x + r, -y)
  shape.lineTo(x - r, -y)
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  shape.lineTo(x, y - cut)
  shape.lineTo(x - cut, y)
  shape.lineTo(-x + r, y)
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  shape.lineTo(-x, -y + r)
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return shape
}

function Bar({ w, h = 0.06, d = 0.034, children, ...props }) {
  return (
    <Slab size={[w, h, d]} radius={h / 2} bevel={Math.min(0.013, h / 4)} {...props}>
      {children}
    </Slab>
  )
}

function FrontPage({ compact, reduced }) {
  const lines = compact ? LINES_COMPACT : LINES
  const lineH = compact ? 0.13 : 0.06
  const cursor = useRef(null)
  const glow = useRef(null)
  const outline = useMemo(() => pageShape(W, H, 0.1, CUT), [])
  const fold = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.lineTo(CUT, 0)
    shape.lineTo(0, CUT)
    shape.closePath()
    return shape
  }, [])
  const wave = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.59, -0.24)
    shape.lineTo(-0.59, -0.1)
    shape.bezierCurveTo(-0.4, 0.05, -0.24, 0.05, -0.04, -0.07)
    shape.bezierCurveTo(0.16, -0.19, 0.36, -0.04, 0.59, 0.0)
    shape.lineTo(0.59, -0.24)
    shape.closePath()
    return shape
  }, [])
  const spill = useDisposable(makeSpillTexture, [])
  const a = useAccent()
  // The page is a slab of dark glass: an opaque core set in from the edge, a
  // lit plate a little larger than the core, and the clear shell around both —
  // so the rim of the page is see-through and carries a line of light.
  const inset = compact ? 0.1 : 0.075
  const lit = compact ? 0.068 : 0.026
  const coreOutline = useMemo(
    () => pageShape(W - 2 * inset, H - 2 * inset, 0.06, CUT - 0.586 * inset),
    [inset],
  )
  const litOutline = useMemo(
    () => pageShape(W - 2 * (inset - lit), H - 2 * (inset - lit), 0.06 + lit, CUT - 0.586 * (inset - lit)),
    [inset, lit],
  )
  const start = reduced ? 1 % lines.length : 0
  useSceneFrame((state, delta) => {
    // step to the next line every 1.7 s, gliding between them
    const i = Math.floor(state.clock.elapsedTime / 1.7) % lines.length
    const [x, y, w] = lines[i]
    const c = cursor.current
    c.position.x = damp(c.position.x, x, 7, delta)
    c.position.y = damp(c.position.y, y, 7, delta)
    c.scale.x = damp(c.scale.x, w / lines[0][2], 7, delta)
    glow.current.position.x = c.position.x
    glow.current.position.y = c.position.y
  })
  return (
    <group>
      <Slab shape={coreOutline} size={[W, H, 0.06]} bevel={0.014} position={[0, 0, -0.03]}>
        <BodyMaterial tone="deep" />
      </Slab>
      <Slab shape={litOutline} size={[W, H, 0.024]} bevel={0.006} position={[0, 0, -0.035]}>
        <EmissiveMaterial intensity={compact ? 1.5 : 1.2} />
      </Slab>
      <Slab shape={outline} size={[W, H, 0.16]} bevel={0.04}>
        <GlassMaterial opacity={0.26} />
      </Slab>
      {/* the folded corner, lying on the glass */}
      <Slab shape={fold} size={[CUT, CUT, 0.03]} bevel={0.008} position={[W / 2 - CUT * 0.5 - 0.012, H / 2 - CUT * 0.5 - 0.012, 0.09]}>
        <MetalMaterial tone="fog" roughness={0.22} />
      </Slab>
      {/* the content lies on the glass */}
      <group position={[0, 0, 0.082]} scale={[0.97, 0.97, 1]}>
        {/* image tile */}
        <Slab size={[1.26, 0.56, 0.06]} radius={0.09} bevel={0.02} position={[0, 0.46, 0.012]}>
          <BodyMaterial tone="accent" roughness={0.2} />
        </Slab>
        <mesh position={[-0.33, 0.52, 0.047]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.024, 40]} />
          <EmissiveMaterial accent="alt" intensity={0.95} />
        </mesh>
        {!compact && (
          <>
            {/* a wave across the foot of the image tile */}
            <Slab shape={wave} size={[1.18, 0.3, 0.02]} bevel={0.006} position={[0, 0.46 - 0.14, 0.05]}>
              <MetalMaterial tone="accent" roughness={0.2} />
            </Slab>
            {/* headline */}
            <Bar w={0.92} h={0.11} d={0.044} position={[-0.17, 0.02, 0.012]}>
              <PhysicalMaterial color={COLORS.fog100} {...INK} />
            </Bar>
          </>
        )}
        {lines.map(([x, y, w]) => (
          <Bar key={y} w={w} h={lineH} position={[x, y, 0.008]}>
            <PhysicalMaterial color="#8ea4bb" {...INK} />
          </Bar>
        ))}
        {/* the line being read */}
        <group ref={cursor} userData={MOVING} position={[lines[start][0], lines[start][1], 0.012]} scale={[lines[start][2] / lines[0][2], 1, 1]}>
          <Bar w={lines[0][2]} h={lineH} d={0.034}>
            <EmissiveMaterial intensity={1.2} />
          </Bar>
        </group>
        <mesh ref={glow} userData={MOVING} position={[lines[start][0], lines[start][1], 0.004]} scale={[1.9, compact ? 0.6 : 0.42, 1]} renderOrder={3}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={spill} color={a.main} opacity={0.32} {...GLOW_BLEND} />
        </mesh>
        {/* tags */}
        {!compact && (
          <>
            <Bar w={0.36} h={0.11} position={[-0.45, -0.95, 0.008]}>
              <EmissiveMaterial accent="alt" intensity={0.95} />
            </Bar>
            <Bar w={0.28} h={0.11} position={[-0.08, -0.95, 0.008]}>
              <PhysicalMaterial color="#8ea4bb" {...INK} />
            </Bar>
          </>
        )}
      </group>
    </group>
  )
}

function PaperPage({ compact }) {
  return (
    <group>
      <Slab size={[W, H, 0.07]} radius={0.1} bevel={0.022}>
        <PhysicalMaterial color="#c5d3e0" roughness={0.25} metalness={0.12} clearcoat={1} clearcoatRoughness={0.1} envMapIntensity={1.35} />
      </Slab>
      {!compact && (
        <group position={[0, 0, 0.045]}>
          <Bar w={0.5} h={0.1} position={[-0.38, 0.86, 0]}>
            <BodyMaterial tone="accent" />
          </Bar>
          {[0.62, 0.44, 0.26, 0.08, -0.1, -0.28, -0.46].map((y, i) => (
            <Bar key={y} w={i === 3 ? 0.7 : 1.26} h={0.05} d={0.02} position={[i === 3 ? -0.28 : 0, y, 0]}>
              <MetalMaterial tone="dark" roughness={0.3} />
            </Bar>
          ))}
        </group>
      )}
    </group>
  )
}

function BackPage() {
  return (
    <group>
      <Slab size={[W, H, 0.07]} radius={0.1} bevel={0.022}>
        <MetalMaterial tone="alt" roughness={0.24} envMapIntensity={1.4} />
      </Slab>
    </group>
  )
}

function Pen({ compact }) {
  const r = compact ? 0.085 : 0.062
  const tip = useDisposable(() => {
    const profile = [
      [0.008, 0],
      [0.02, 0.012],
      [r * 0.55, 0.2],
      [r * 1.02, 0.3],
      [r * 1.02, 0.36],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(profile, 32)
  }, [r])
  return (
    <group>
      {/* barrel */}
      <mesh position={[0, 0.98, 0]}>
        <cylinderGeometry args={[r, r, 1.24, 32]} />
        <BodyMaterial tone="deep" color="#16304f" />
      </mesh>
      {/* nose cone and grip ring */}
      <mesh geometry={tip}>
        <MetalMaterial tone="fog" roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <cylinderGeometry args={[r * 1.1, r * 1.1, 0.09, 32]} />
        <MetalMaterial tone="alt" roughness={0.24} />
      </mesh>
      {/* end cap */}
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[r * 1.06, r * 1.06, 0.06, 32]} />
        <MetalMaterial tone="alt" roughness={0.24} />
      </mesh>
      <mesh position={[0, 1.65, 0]} scale={[1, 0.6, 1]}>
        <sphereGeometry args={[r * 0.98, 28, 16]} />
        <BodyMaterial tone="deep" color="#16304f" />
      </mesh>
      {/* clip */}
      {!compact && (
        <RoundedBox args={[0.03, 0.52, 0.055]} radius={0.012} smoothness={2} position={[r + 0.022, 1.36, 0]}>
          <MetalMaterial tone="alt" roughness={0.24} />
        </RoundedBox>
      )}
      {/* lit nib */}
      <mesh position={[0, 0.004, 0]}>
        <sphereGeometry args={[compact ? 0.04 : 0.026, 16, 12]} />
        <EmissiveMaterial intensity={1.6} />
      </mesh>
      <Glow size={compact ? 0.7 : 0.55} opacity={0.55} position={[0, 0, 0]} renderOrder={4} />
    </group>
  )
}

export default function InsightsScene({ compact = false, reduced = false }) {
  const back = useRef(null)
  const front = useRef(null)
  const pen = useRef(null)
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime
    const open = Math.sin(t * 0.5)
    back.current.rotation.z = BACK_FAN + open * 0.022
    back.current.position.x = -0.8 - open * 0.03
    front.current.rotation.z = -0.1 - open * 0.018
    front.current.position.x = 0.36 + open * 0.03
    pen.current.position.y = Math.sin(t * 0.9 + 1) * 0.045
    pen.current.rotation.z = Math.sin(t * 0.6) * 0.03
  })
  return (
    <Rig float={{ bob: 0.045, sway: 0.03 }}>
      <Glow size={4.6} opacity={0.2} position={[0.2, 0, -1.6]} />
      <Glow accent="alt" size={2.6} opacity={0.12} position={[-1.2, 0.9, -1.4]} />
      <AccentLight position={[1.4, -0.4, 2.2]} intensity={4} distance={5} />
      {/* each sheet and the pen is welded into one mesh per material */}
      <Merge rotation={[0.1, -0.46, 0.04]} position={[compact ? -0.16 : -0.04, 0.02, 0]} scale={compact ? 0.92 : 1}>
        <group ref={back} userData={MOVING} position={[-0.8, 0.14, -0.62]} rotation={[0.03, 0.1, BACK_FAN]}>
          <BackPage />
        </group>
        <group userData={MOVING} position={[-0.26, 0.05, -0.08]} rotation={[-0.02, 0.05, 0.17]}>
          <PaperPage compact={compact} />
        </group>
        <group ref={front} userData={MOVING} position={[0.36, -0.06, 0.52]} rotation={[0, 0, -0.1]}>
          <FrontPage compact={compact} reduced={reduced} />
        </group>
        {/* pen, nib resting just off the front page */}
        <group position={[0.98, -0.98, 0.72]} rotation={[0.5, 0.3, -0.62]}>
          <group ref={pen} userData={MOVING}>
            <Pen compact={compact} />
          </group>
        </group>
      </Merge>
    </Rig>
  )
}
