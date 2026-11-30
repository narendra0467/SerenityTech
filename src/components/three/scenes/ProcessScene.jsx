/* Process: the four delivery steps (data/process.js) as four milestones hovering
   over one rising, winding road of dark lacquer with a line of light down its
   middle.
     01 Discover          a magnifying glass
     02 Design            a drawing board with a plan on it
     03 Build             blocks, the last one being set in place
     04 Run & hand over   a key, in the second brand colour
   A packet of light travels the line from the first step to the last; each
   landing pad flares and its milestone lifts as the packet passes under it.
   The composition is wider than tall; in a wide placement it grows to use the
   extra width. */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import {
  AccentLight,
  BodyMaterial,
  EmissiveMaterial,
  GLOW_BLEND,
  GlassMaterial,
  Glow,
  Instanced,
  MOVING,
  Merge,
  MetalMaterial,
  Puck,
  Rig,
  RoundedBox,
  Slab,
  roundedRectShape,
  useAccent,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

// The road's centre line, left to right: one smooth S that climbs steadily and
// swings once toward the viewer and once away. The compact road is much
// shorter and steeper: it runs corner to corner of a small square box, and
// only its first and last step carry an object (see COMPACT_PROPS), so those
// two can be large enough to read at 100px.
const roadPoints = (compact) =>
  Array.from({ length: 15 }, (_, i) => {
    const t = i / 14
    const z = 0.2 * Math.sin(Math.PI * 2 * (t - 0.04))
    return compact
      ? new THREE.Vector3(-1.0 + 1.86 * t, -0.86 + 1.06 * t, z * 0.8)
      : new THREE.Vector3(-1.72 + 3.26 * t, -0.74 + 1.12 * t, z)
  })
const COMPACT_PROPS = [true, false, false, true] // magnifier at the start, key at the end
const STOPS = [0.14, 0.43, 0.715, 1] // where the four steps sit, 0..1 along the road
const ROAD_W = 0.5
const ROAD_T = 0.07
const LINE_FROM = 0.035
const LINE_TO = 1
const LOOP = 9 // seconds per trip, including the rest at the last step
const TRAVEL = 0.8 // share of the loop spent moving
const REST_K = 0.715 // the packet's place in the static (reduced-motion) pose: on step 3
const PLATFORM_T = 0.13 // the last step's platform, which the road runs into
const UP = new THREE.Vector3(0, 1, 0)

/* ── road geometry ───────────────────────────────────────────────────────── */

// frame of the road at u: point, tangent, side (across the road), normal (out of its top)
function frameAt(curve, u, out = {}) {
  out.p = curve.getPointAt(u, out.p ?? new THREE.Vector3())
  out.t = curve.getTangentAt(u, out.t ?? new THREE.Vector3())
  out.s = (out.s ?? new THREE.Vector3()).crossVectors(out.t, UP).normalize()
  out.n = (out.n ?? new THREE.Vector3()).crossVectors(out.s, out.t).normalize()
  return out
}

// A rounded-rectangle section swept along the curve, its top kept facing up.
// It grows out of a point at the start; the far end is left open (it runs into
// the last step's platform).
function buildRoad(curve, width, thickness, steps, corner) {
  // section outline with extra points beside each corner so the flat faces shade flat
  const raw = roundedRectShape(width, thickness, thickness * 0.48).getPoints(corner)
  const outline = []
  for (let i = 0; i < raw.length; i++) {
    const a = raw[i]
    const b = raw[(i + 1) % raw.length]
    const d = a.distanceTo(b)
    if (d < 1e-5) continue
    outline.push(a)
    if (d > thickness * 0.5) {
      outline.push(a.clone().lerp(b, 0.012 / d), a.clone().lerp(b, 1 - 0.012 / d))
    }
  }
  const m = outline.length
  const positions = []
  const f = {}
  const v = new THREE.Vector3()
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    frameAt(curve, u, f)
    const start = u / 0.12
    const w = start >= 1 ? 1 : Math.sin((start * Math.PI) / 2) ** 0.8
    const h = 0.35 + 0.65 * w
    for (const q of outline) {
      v.copy(f.p).addScaledVector(f.s, q.x * w).addScaledVector(f.n, q.y * h)
      positions.push(v.x, v.y, v.z)
    }
  }
  const index = []
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < m; j++) {
      const a = i * m + j
      const b = i * m + ((j + 1) % m)
      const c = a + m
      const d = b + m
      index.push(a, b, c, b, d, c)
    }
  }
  // make sure the faces look outward: test one vertex halfway along the road
  const mid = Math.floor(steps / 2)
  const centre = curve.getPointAt(mid / steps)
  const probe = new THREE.Vector3().fromArray(positions, mid * m * 3).sub(centre)
  const a = new THREE.Vector3().fromArray(positions, mid * m * 3)
  const b = new THREE.Vector3().fromArray(positions, (mid * m + 1) * 3)
  const c = new THREE.Vector3().fromArray(positions, (mid + 1) * m * 3)
  const face = b.sub(a).cross(c.sub(a))
  if (face.dot(probe) < 0) {
    for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

// a soft cone of light from a landing pad up to its milestone, fading out upward
function Beam({ accent, height = 0.4, radius = 0.17, opacity = 0.2 }) {
  const a = useAccent(accent)
  const geometry = useDisposable(() => {
    const geo = new THREE.CylinderGeometry(radius * 1.25, radius, height, 40, 1, true)
    const y = geo.attributes.position
    const colors = []
    for (let i = 0; i < y.count; i++) {
      const v = y.getY(i) < 0 ? 1 : 0
      colors.push(v, v, v)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geo.translate(0, height / 2, 0)
    return geo
  }, [height, radius])
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial {...GLOW_BLEND} color={a.main} opacity={opacity} vertexColors side={THREE.DoubleSide} />
    </mesh>
  )
}

/* ── the four milestones (each drawn in a ~0.55 box standing on y = 0) ───── */

function Magnifier({ compact }) {
  const t = compact ? 0.05 : 0.04
  return (
    <group position={[0.03, 0.37, 0]} rotation={[0, 0.3, 0]}>
      <mesh>
        <torusGeometry args={compact ? [0.18, t, 12, 40] : [0.18, t, 18, 56]} />
        <MetalMaterial tone="steel" roughness={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.165, 0.165, 0.02, compact ? 28 : 48]} />
        <GlassMaterial tint="accent" opacity={0.3} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.042, 20, 16]} />
        <EmissiveMaterial intensity={1.5} />
      </mesh>
      {!compact && (
        <mesh>
          <torusGeometry args={[0.095, 0.008, 8, 48]} />
          <EmissiveMaterial intensity={1.1} />
        </mesh>
      )}
      <Glow size={0.5} opacity={0.45} />
      {/* handle */}
      <group rotation={[0, 0, Math.PI / 4]}>
        <mesh position={[0, -0.24, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.06, 20]} />
          <MetalMaterial tone="steel" roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.36, 0]}>
          <capsuleGeometry args={[compact ? 0.05 : 0.042, 0.15, 6, compact ? 12 : 18]} />
          <BodyMaterial />
        </mesh>
      </group>
    </group>
  )
}

const PLAN_LINES = [
  // outline of a plan
  { position: [0, 0.105, 0], scale: [0.34, 0.014, 1] },
  { position: [0, -0.105, 0], scale: [0.34, 0.014, 1] },
  { position: [-0.163, 0, 0], scale: [0.014, 0.21, 1] },
  { position: [0.163, 0, 0], scale: [0.014, 0.21, 1] },
  // partitions
  { position: [-0.04, 0.03, 0], scale: [0.014, 0.15, 1] },
  { position: [0.062, -0.01, 0], scale: [0.2, 0.014, 1] },
]
const PLAN_LINES_COMPACT = PLAN_LINES.map((l) => ({
  ...l,
  scale: [Math.max(l.scale[0], 0.028), Math.max(l.scale[1], 0.028), 1],
}))

function DrawingBoard({ compact }) {
  return (
    <group position={[0, 0.25, 0]} rotation={[-0.22, 0.4, 0.04]} scale={compact ? 0.9 : 1}>
      <Slab size={[0.52, 0.4, 0.05]} radius={0.07} bevel={0.016}>
        <BodyMaterial tone="deep" />
      </Slab>
      <Instanced items={compact ? PLAN_LINES_COMPACT : PLAN_LINES} position={[0, 0, 0.028]}>
        <boxGeometry args={[1, 1, 0.008]} />
        <EmissiveMaterial intensity={1.2} />
      </Instanced>
      <mesh position={[0.075, 0.05, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.012, 20]} />
        <EmissiveMaterial accent="alt" intensity={1.3} />
      </mesh>
    </group>
  )
}

function Blocks({ compact, reduced }) {
  const top = useRef(null)
  useSceneFrame((state) => {
    // the last block eases down into place, rests, lifts again
    const p = (state.clock.elapsedTime * 0.22) % 1
    const lift = p < 0.55 ? 0 : Math.sin(((p - 0.55) / 0.45) * Math.PI)
    top.current.position.y = 0.325 + lift * 0.1
  })
  const s = 0.21
  const q = compact ? 2 : 3
  return (
    <group rotation={[0, 0.5, 0]}>
      <RoundedBox args={[s, s, s]} radius={0.038} smoothness={q} position={[-0.113, s / 2, 0]}>
        <BodyMaterial />
      </RoundedBox>
      <RoundedBox args={[s, s, s]} radius={0.038} smoothness={q} position={[0.113, s / 2, 0]}>
        <MetalMaterial tone="steel" roughness={0.26} />
      </RoundedBox>
      <group ref={top} userData={MOVING} position={[0, reduced ? 0.37 : 0.325, 0]}>
        <RoundedBox args={[s, s, s]} radius={0.038} smoothness={q}>
          <MetalMaterial tone="accent" roughness={0.3} />
        </RoundedBox>
        {!compact && (
          <mesh position={[0, 0, s / 2 + 0.003]}>
            <boxGeometry args={[0.09, 0.018, 0.006]} />
            <EmissiveMaterial intensity={1.4} />
          </mesh>
        )}
      </group>
    </group>
  )
}

function Key({ compact, reduced }) {
  const turn = useRef(null)
  useSceneFrame((state) => {
    turn.current.rotation.y = 0.3 + Math.sin(state.clock.elapsedTime * 0.6) * 0.5
  })
  const t = compact ? 0.046 : 0.037
  return (
    <group position={[0, 0.3, 0]}>
      <Glow accent="alt" size={1.0} opacity={0.38} position={[0, 0.02, -0.15]} />
      <group ref={turn} userData={MOVING} rotation={[0, reduced ? 0.3 : 0, 0]}>
        <group rotation={[0, 0, -0.5]}>
          {/* bow */}
          <mesh position={[0, 0.16, 0]}>
            <torusGeometry args={compact ? [0.105, t, 12, 32] : [0.105, t, 18, 48]} />
            <MetalMaterial tone="alt" roughness={0.22} />
          </mesh>
          {/* shank */}
          <mesh position={[0, -0.07, 0]}>
            <capsuleGeometry args={[t * 0.82, 0.3, 6, compact ? 12 : 18]} />
            <MetalMaterial tone="alt" roughness={0.22} />
          </mesh>
          {/* bit */}
          <RoundedBox args={[0.11, 0.06, t * 1.3]} radius={0.014} smoothness={2} position={[0.07, -0.2, 0]}>
            <MetalMaterial tone="alt" roughness={0.22} />
          </RoundedBox>
          <RoundedBox args={[0.08, 0.05, t * 1.3]} radius={0.014} smoothness={2} position={[0.055, -0.1, 0]}>
            <MetalMaterial tone="alt" roughness={0.22} />
          </RoundedBox>
        </group>
      </group>
    </group>
  )
}

const MILESTONES = [Magnifier, DrawingBoard, Blocks, Key]

/* ── scene ───────────────────────────────────────────────────────────────── */

export default function ProcessScene({ compact = false, reduced = false }) {
  const fit = useRef(null)
  const packet = useRef(null)
  const rings = useRef([])
  const hovers = useRef([])

  const { curve, line, pads } = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(roadPoints(compact), false, 'centripetal')
    // the light line rides just above the road's top face
    const f = {}
    const pts = []
    for (let i = 0; i <= 80; i++) {
      frameAt(c, LINE_FROM + ((LINE_TO - LINE_FROM) * i) / 80, f)
      pts.push(f.p.clone().addScaledVector(f.n, ROAD_T / 2 + 0.006))
    }
    const basis = new THREE.Matrix4()
    return {
      curve: c,
      line: new THREE.CatmullRomCurve3(pts),
      pads: STOPS.map((u) => {
        const g = frameAt(c, u)
        return {
          position: g.p.clone().addScaledVector(g.n, u === 1 ? PLATFORM_T / 2 : ROAD_T / 2),
          quaternion: new THREE.Quaternion().setFromRotationMatrix(basis.makeBasis(g.t, g.n, g.s)),
        }
      }),
    }
  }, [compact])
  const road = useDisposable(
    () => buildRoad(curve, ROAD_W, ROAD_T, compact ? 64 : 100, compact ? 2 : 3),
    [curve, compact],
  )
  const lineGeo = useDisposable(
    () => new THREE.TubeGeometry(line, compact ? 64 : 110, compact ? 0.026 : 0.016, 6),
    [line, compact],
  )

  // A wide placement shows more to the left and right: grow to use it — up to
  // the full height of a strip twice as wide as tall. (Plain useFrame, so that
  // it also runs for the static reduced-motion frames.)
  const aspect = useRef(0)
  useFrame(({ camera }) => {
    if (camera.aspect === aspect.current) return
    aspect.current = camera.aspect
    fit.current.scale.setScalar(THREE.MathUtils.clamp(camera.aspect * 0.96, 1, 1.85))
  })

  // k = the packet's place on the light line, 0..1
  const lineK = (u) => THREE.MathUtils.clamp((u - LINE_FROM) / (LINE_TO - LINE_FROM), 0, 1)
  const HOVER = compact ? 0.07 : 0.13
  useSceneFrame((state) => {
    const time = state.clock.elapsedTime
    const p = (time % LOOP) / LOOP
    const k = Math.min(p / TRAVEL, 1)
    const u = THREE.MathUtils.lerp(0.03, 1, k)
    line.getPointAt(lineK(u), packet.current.position)
    // fade the packet in at the start and out while it rests under the key
    const rest = p > TRAVEL ? (p - TRAVEL) / (1 - TRAVEL) : 0
    packet.current.scale.setScalar(Math.min(1, k * 12) * (1 - rest * rest))
    STOPS.forEach((stop, i) => {
      const d = (u - stop) / 0.075
      const hit = Math.exp(-d * d) * (1 - rest * rest)
      if (rings.current[i]) rings.current[i].emissiveIntensity = 0.85 + hit * 1.6
      if (hovers.current[i]) {
        hovers.current[i].position.y = HOVER + Math.sin(time * 0.9 + i * 1.7) * 0.018 + hit * 0.05
      }
    })
  })

  const k = compact ? 2.15 : 1.55
  return (
    <Rig float={{ bob: 0.035, sway: 0.018 }} parallax={{ strength: 0.2, shift: 0.06 }}>
      <Glow size={3.6} opacity={0.15} position={[-0.4, -0.1, -1.5]} />
      <Glow accent="alt" size={2.4} opacity={0.14} position={[1.3, 0.7, -1.3]} />
      <group ref={fit}>
        {/* the still parts (road, pads, platform) are welded into one mesh per
            material; everything that moves carries MOVING */}
        <Merge
          position={compact ? [-0.06, -0.3, 0] : [-0.14, -0.32, 0]}
          rotation={compact ? [0.42, -0.14, 0] : [0.5, -0.14, 0]}
          scale={compact ? 1.2 : 0.95}
        >
          <mesh geometry={road}>
            <BodyMaterial tone="deep" />
          </mesh>
          <mesh geometry={lineGeo}>
            <EmissiveMaterial intensity={1.05} />
          </mesh>
          <group
            userData={MOVING}
            ref={(el) => {
              packet.current = el
              if (el) line.getPointAt(lineK(REST_K), el.position)
            }}
          >
            <mesh>
              <sphereGeometry args={[compact ? 0.07 : 0.052, 20, 16]} />
              <EmissiveMaterial color="#e2fffa" intensity={1.8} />
            </mesh>
            <Glow size={compact ? 1.0 : 0.85} opacity={0.9} />
          </group>

          {pads.map((pad, i) => {
            const Milestone = MILESTONES[i]
            const last = i === pads.length - 1
            return (
              <group key={i} position={pad.position}>
                <group quaternion={pad.quaternion}>
                  {last ? (
                    // the destination: a platform the road runs into
                    <>
                      <Puck
                        radius={0.37}
                        height={PLATFORM_T}
                        bevel={0.04}
                        segments={compact ? 32 : 48}
                        position={[0, -PLATFORM_T / 2, 0]}
                      >
                        <BodyMaterial tone="deep" />
                      </Puck>
                      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <ringGeometry args={[0.3, 0.325, 64]} />
                        <MetalMaterial tone="alt" roughness={0.25} />
                      </mesh>
                    </>
                  ) : (
                    // a landing pad lying on the road
                    <mesh position={[0, 0.012, 0]}>
                      <cylinderGeometry args={[0.205, 0.22, 0.024, 48]} />
                      <MetalMaterial tone="dark" roughness={0.3} />
                    </mesh>
                  )}
                  <mesh position={[0, last ? 0.004 : 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={last ? [0.16, 0.23, 64] : [compact ? 0.1 : 0.125, 0.175, 48]} />
                    <EmissiveMaterial
                      ref={(m) => {
                        rings.current[i] = m
                      }}
                      accent={last ? 'alt' : undefined}
                      intensity={reduced && i === 2 ? 2.2 : 0.85}
                    />
                  </mesh>
                </group>
                {(!compact || COMPACT_PROPS[i]) && (
                  <>
                    <group position={[0, last ? 0.005 : 0.027, 0]}>
                      <Beam accent={last ? 'alt' : undefined} height={HOVER + 0.3} radius={last ? 0.2 : 0.15} />
                    </group>
                    <group
                      userData={MOVING}
                      ref={(el) => {
                        hovers.current[i] = el
                      }}
                      position={[0, HOVER, 0]}
                      scale={k}
                    >
                      <Milestone compact={compact} reduced={reduced} />
                    </group>
                  </>
                )}
              </group>
            )
          })}
          {/* small placements go without the extra lights: they cost more than they show */}
          {!compact && (
            <>
              <AccentLight intensity={3} distance={2.5} position={[-0.5, 0.5, 0.9]} />
              <AccentLight accent="alt" intensity={3} distance={2.2} position={[1.4, 1.0, 0.7]} />
            </>
          )}
        </Merge>
      </group>
    </Rig>
  )
}
