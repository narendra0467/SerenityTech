/* Contact: a paper plane climbing away from a glass speech bubble (three
   "typing" dots, a rim of light) along a polished rail that pulses of light
   run up; a smaller reply bubble in the other brand colour waits on the right.
   The plane is lacquered pearl with gently curled wings — so the studio draws
   gradients across them — a keel in the accent colour and a lit crease down
   its spine. The compact version keeps the plane, the rail and the bubble. */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  AccentLight,
  BodyMaterial,
  COLORS,
  EmissiveMaterial,
  GlassMaterial,
  Glow,
  Instanced,
  MetalMaterial,
  Rig,
  Slab,
  useAccent,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

/* ── Paper plane ─────────────────────────────────────────────────────────────
   Local axes: +x = nose, +y = up, ±z = wing tips. Each panel is a thin plate
   with softened corners and a bevelled edge, cut in its own plane. */
const NOSE = [1.35, 0.02, 0]
const TAIL_X = -0.95
const TIP_L = [TAIL_X, 0.26, -0.98]
const TIP_R = [TAIL_X, 0.26, 0.98]
const FOLD_L = [TAIL_X, 0.07, -0.15]
const FOLD_R = [TAIL_X, 0.07, 0.15]
const KEEL = [TAIL_X, -0.46, 0]
// the folded-over top layer of each wing ends part-way along the trailing edge
const mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k)
const FLAP_L = mix(FOLD_L, TIP_L, 0.46)
const FLAP_R = mix(FOLD_R, TIP_R, 0.46)

// `curl` bends the plate like a real sheet of paper: it rises with the square
// of the distance from its fold line (the edge a→c, or a→b with curl.edge =
// 'ab'), so the face is a gentle curve and reflections run across it as
// gradients — a dead-flat face mirrors one patch of the studio and reads as a
// flat polygon. The outline is subdivided so the curve has vertices to follow.
function plate(a, b, c, thickness, bevel, round, lift = 0, curl = null) {
  const A = new THREE.Vector3(...a)
  const B = new THREE.Vector3(...b)
  const C = new THREE.Vector3(...c)
  const u = B.clone().sub(A).normalize()
  const n = B.clone().sub(A).cross(C.clone().sub(A)).normalize()
  const v = n.clone().cross(u)
  const pts = [A, B, C].map((p) => {
    const d = p.clone().sub(A)
    return new THREE.Vector2(d.dot(u), d.dot(v))
  })
  // triangle with rounded corners
  const steps = curl ? 14 : 1
  const shape = new THREE.Shape()
  pts.forEach((p, i) => {
    const prev = pts[(i + 2) % 3]
    const next = pts[(i + 1) % 3]
    const inPt = p.clone().add(prev.clone().sub(p).setLength(round))
    const outPt = p.clone().add(next.clone().sub(p).setLength(round))
    if (i === 0) shape.moveTo(inPt.x, inPt.y)
    else shape.lineTo(inPt.x, inPt.y)
    shape.quadraticCurveTo(p.x, p.y, outPt.x, outPt.y)
    // points along the edge to the next corner
    const edgeEnd = next.clone().add(p.clone().sub(next).setLength(round))
    // (bowed outward by a hair: exactly collinear points make the bevel of
    // ExtrudeGeometry numerically unstable)
    const out = new THREE.Vector2(edgeEnd.y - outPt.y, outPt.x - edgeEnd.x).normalize()
    for (let k = 1; k < steps; k++) {
      const q = outPt.clone().lerp(edgeEnd, k / steps).addScaledVector(out, 0.008 * Math.sin((Math.PI * k) / steps))
      shape.lineTo(q.x, q.y)
    }
  })
  shape.closePath()
  const depth = Math.max(thickness - 2 * bevel, 0.002)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 5,
  })
  geo.translate(0, 0, -depth / 2 + lift)
  if (curl) {
    const fold = (curl.edge === 'ab' ? pts[1] : pts[2]).clone().normalize()
    const pos = geo.attributes.position
    const nor = geo.attributes.normal
    const N = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      // signed distance from the fold line, and its gradient
      const d = fold.x * y - fold.y * x
      pos.setZ(i, pos.getZ(i) + curl.k * d * d)
      const slope = 2 * curl.k * d
      N.set(nor.getX(i), nor.getY(i), nor.getZ(i))
      N.x -= slope * -fold.y * N.z
      N.y -= slope * fold.x * N.z
      N.normalize()
      nor.setXYZ(i, N.x, N.y, N.z)
    }
  }
  geo.applyMatrix4(new THREE.Matrix4().makeBasis(u, v, n).setPosition(A))
  return geo
}

function merged(parts) {
  const geo = mergeGeometries(parts)
  parts.forEach((p) => p.dispose())
  return geo
}

// lacquered pearl: mid-tone, so the studio's softboxes and the two rim colours
// can draw gradients across the curved wings
const PEARL = { metalness: 0.2, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 }
const CURL = 0.13 // how far the wing tips curl up

function PaperPlane({ compact }) {
  const a = useAccent()
  const t = compact ? 0.09 : 0.07
  const wings = useDisposable(
    () =>
      merged([
        plate(NOSE, TIP_L, FOLD_L, t, 0.02, 0.05, 0, { k: CURL }),
        plate(NOSE, FOLD_R, TIP_R, t, 0.02, 0.05, 0, { k: CURL, edge: 'ab' }),
      ]),
    [t],
  )
  const keel = useDisposable(
    () => merged([plate(NOSE, FOLD_L, KEEL, t, 0.02, 0.05), plate(NOSE, KEEL, FOLD_R, t, 0.02, 0.05)]),
    [t],
  )
  const flaps = useDisposable(
    () =>
      merged([
        plate(NOSE, FLAP_L, FOLD_L, 0.03, 0.01, 0.04, t / 2 + 0.012, { k: CURL }),
        plate(NOSE, FOLD_R, FLAP_R, 0.03, 0.01, 0.04, t / 2 + 0.012, { k: CURL, edge: 'ab' }),
      ]),
    [t],
  )
  // the lit crease: a narrow wedge lying in the fold between the wings
  const crease = useDisposable(
    () => plate([1.12, 0.045, 0], [TAIL_X + 0.02, 0.085, 0.12], [TAIL_X + 0.02, 0.085, -0.12], 0.03, 0.008, 0.02),
    [],
  )
  return (
    <group>
      <mesh geometry={wings}>
        <meshPhysicalMaterial color="#9db3c9" {...PEARL} />
      </mesh>
      <mesh geometry={flaps}>
        <meshPhysicalMaterial color="#c4d3e0" {...PEARL} roughness={0.26} />
      </mesh>
      <mesh geometry={keel}>
        <BodyMaterial tone="accent" />
      </mesh>
      <mesh geometry={crease}>
        <EmissiveMaterial intensity={1.2} />
      </mesh>
      <Glow color={a.bright} size={1.0} opacity={0.24} position={[TAIL_X - 0.05, 0, 0]} />
    </group>
  )
}

/* ── Speech bubble ───────────────────────────────────────────────────────── */
function bubbleShape(w, h, r) {
  const x = w / 2
  const y = h / 2
  const shape = new THREE.Shape()
  shape.moveTo(-x + r, -y)
  // tail, bottom left
  shape.lineTo(-x + r + 0.08, -y)
  shape.quadraticCurveTo(-x + r + 0.02, -y - 0.26, -x + r - 0.14, -y - 0.34)
  shape.quadraticCurveTo(-x + r + 0.28, -y - 0.26, -x + r + 0.42, -y)
  shape.lineTo(x - r, -y)
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  shape.lineTo(x, y - r)
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  shape.lineTo(-x + r, y)
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  shape.lineTo(-x, -y + r)
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return shape
}

function Bubble({ compact }) {
  const shape = useMemo(() => bubbleShape(1.5, 1.0, 0.36), [])
  const dots = useRef([])
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime
    dots.current.forEach((dot, i) => {
      // each dot lifts in turn, like a typing indicator
      const k = Math.max(0, Math.sin(t * 2.2 - i * 0.9))
      dot.position.y = 0.17 + k * k * 0.07
    })
  })
  const depth = compact ? 0.34 : 0.28
  return (
    <group>
      {/* a lit plate a hair larger than the bubble, sandwiched inside it: its
          rim shows as a line of light all the way round the dark glass */}
      <Slab shape={shape} size={[1.5, 1.34, 0.05]} bevel={0.012} scale={compact ? [1.07, 1.085, 1] : [1.035, 1.045, 1]}>
        <EmissiveMaterial intensity={1.1} />
      </Slab>
      {/* solid core, then the glass shell over it */}
      <Slab shape={shape} size={[1.5, 1.34, depth - 0.07]} bevel={0.03} scale={[0.93, 0.92, 1]}>
        <BodyMaterial tone="deep" />
      </Slab>
      <Slab shape={shape} size={[1.5, 1.34, depth]} bevel={0.08}>
        <GlassMaterial color="#2a5d8c" opacity={0.5} />
      </Slab>
      {[-0.36, 0, 0.36].map((x, i) => (
        <mesh key={x} ref={(m) => (dots.current[i] = m)} position={[x, 0.17, depth / 2 + 0.02]}>
          <sphereGeometry args={[compact ? 0.13 : 0.11, 28, 20]} />
          {i === 2 ? <EmissiveMaterial accent="alt" intensity={1} /> : <MetalMaterial tone="fog" roughness={0.22} />}
        </mesh>
      ))}
    </group>
  )
}

/* The reply: a smaller bubble in the other brand colour, tail on the right. */
function Reply() {
  const a = useAccent('alt')
  const shape = useMemo(() => bubbleShape(1.5, 1.0, 0.36), [])
  return (
    <group>
      <group scale={[-1, 1, 1]}>
        <Slab shape={shape} size={[1.5, 1.34, 0.28]} bevel={0.08}>
          <BodyMaterial color={a.deep} metalness={0.55} roughness={0.24} />
        </Slab>
      </group>
      {[
        [-0.08, 0.3, 0.86],
        [-0.2, 0.04, 0.62],
      ].map(([x, y, w]) => (
        <Slab key={y} size={[w, 0.13, 0.06]} radius={0.065} bevel={0.016} position={[x, y, 0.16]}>
          <BodyMaterial tone="deep" />
        </Slab>
      ))}
    </group>
  )
}

/* ── Flight path ─────────────────────────────────────────────────────────── */
const FORWARD = new THREE.Vector3(0.86, 0.2, -0.47).normalize()
const PLANE_AT = new THREE.Vector3(0.26, 0.76, -0.05)
const PLANE_SCALE = 0.92
const BANK = 0.66 // roll that turns the top of the wings toward the viewer
const PLANE_QUAT = (() => {
  const z = new THREE.Vector3().crossVectors(FORWARD, new THREE.Vector3(0, 1, 0)).normalize()
  const y = new THREE.Vector3().crossVectors(z, FORWARD)
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(FORWARD, y, z))
})()
const TAIL = PLANE_AT.clone().addScaledVector(FORWARD, TAIL_X * PLANE_SCALE)
// The rail the plane has flown: out from behind the reply, round the front of
// the bubble and up into the plane's tail.
const PATH = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0.62, -1.42, -0.45),
    new THREE.Vector3(-0.4, -1.5, 0.3),
    new THREE.Vector3(-1.3, -1.12, 0.7),
    new THREE.Vector3(-1.66, -0.3, 0.75),
    new THREE.Vector3(-1.3, 0.34, 0.55),
    TAIL.clone().addScaledVector(FORWARD, -0.2),
    TAIL.clone().addScaledVector(FORWARD, 0.25),
  ],
  false,
  'catmullrom',
  0.5,
)
const PATH_END = 0.93 // the rail stops just inside the tail
const Y_AXIS = new THREE.Vector3(0, 1, 0)
const _p = new THREE.Vector3()
const _t = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _s = new THREE.Vector3()
const _m = new THREE.Matrix4()
const _e = new THREE.Euler()

// A tube along the used part of the path (0..PATH_END) that grows out of a
// point at its start.
function railGeometry(radius, segments, radial) {
  const points = Array.from({ length: segments + 1 }, (_, i) => PATH.getPointAt((i / segments) * PATH_END))
  const curve = new THREE.CatmullRomCurve3(points)
  const geo = new THREE.TubeGeometry(curve, segments, radius, radial, false)
  const pos = geo.attributes.position
  const ring = radial + 1
  for (let i = 0; i <= segments; i++) {
    const taper = 0.2 + 0.8 * THREE.MathUtils.smoothstep(i / segments, 0, 0.18)
    curve.getPointAt(i / segments, _t)
    for (let j = 0; j < ring; j++) {
      const k = i * ring + j
      _p.fromBufferAttribute(pos, k).sub(_t).multiplyScalar(taper).add(_t)
      pos.setXYZ(k, _p.x, _p.y, _p.z)
    }
  }
  return geo
}

// where pulse i sits at a given phase: grows from nothing at the start of the
// rail, full size by the middle, and tucks in behind the tail
function dashAt(i, count, phase) {
  const u = (i / count + phase) % 1
  PATH.getPointAt(u * PATH_END, _p)
  PATH.getTangentAt(u * PATH_END, _t)
  _q.setFromUnitVectors(Y_AXIS, _t)
  const grow = THREE.MathUtils.smoothstep(u, 0, 0.25)
  const tuck = 1 - THREE.MathUtils.smoothstep(u, 0.9, 1)
  const size = grow * tuck * (0.7 + 0.3 * u)
  _s.set(size, grow * tuck, size)
  return u
}

/* A polished rail in the accent colour with pulses of light running along it
   toward the plane. */
function Trail({ compact }) {
  const count = compact ? 5 : 8
  const mesh = useRef(null)
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        dashAt(i, count, 0.04)
        _e.setFromQuaternion(_q)
        return { position: _p.toArray(), rotation: [_e.x, _e.y, _e.z], scale: _s.toArray() }
      }),
    [count],
  )
  useSceneFrame((state) => {
    const m = mesh.current
    const phase = (state.clock.elapsedTime * 0.06) % 1
    for (let i = 0; i < count; i++) {
      dashAt(i, count, phase)
      m.setMatrixAt(i, _m.compose(_p, _q, _s))
    }
    m.instanceMatrix.needsUpdate = true
  })
  const r = compact ? 0.05 : 0.03
  const rail = useDisposable(() => railGeometry(r, compact ? 56 : 96, compact ? 8 : 12), [r, compact])
  return (
    <>
      <mesh geometry={rail}>
        <MetalMaterial tone="accent" roughness={0.18} envMapIntensity={1.5} />
      </mesh>
      <Instanced items={items} ref={mesh} frustumCulled={false}>
        <capsuleGeometry args={[r * 1.75, compact ? 0.2 : 0.17, 4, 12]} />
        <EmissiveMaterial intensity={1.15} />
      </Instanced>
    </>
  )
}

export default function ContactScene({ compact = false }) {
  const plane = useRef(null)
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime
    const p = plane.current
    p.rotation.x = BANK + Math.sin(t * 0.7) * 0.09 // bank
    p.rotation.z = Math.sin(t * 0.55 + 0.8) * 0.035 // pitch
    p.position.y = Math.sin(t * 0.9) * 0.045
  })
  return (
    <Rig float={{ bob: 0.04, sway: 0.03 }} position={compact ? [0.1, -0.02, 0] : [0.06, 0, 0]} scale={compact ? 1.04 : 1}>
      <Glow size={4.4} opacity={0.18} position={[0.1, 0.3, -1.8]} />
      <AccentLight position={[-0.6, -0.9, 1.6]} intensity={4} distance={5} />
      {/* the message: out from under the plane, so each reads on its own */}
      <group
        position={compact ? [-0.42, -0.52, -0.55] : [-0.66, -0.56, -0.5]}
        rotation={[0.05, 0.42, 0.08]}
        scale={compact ? 1.12 : 1}
      >
        <Glow accent="alt" size={2.4} opacity={0.12} position={[0, 0, -0.5]} />
        <Bubble compact={compact} />
      </group>
      {!compact && (
        <group position={[0.84, -0.9, 0.3]} rotation={[0.02, -0.5, -0.07]} scale={0.6}>
          <Reply />
        </group>
      )}
      <Trail compact={compact} />
      <group position={PLANE_AT} quaternion={PLANE_QUAT} scale={compact ? PLANE_SCALE * 1.06 : PLANE_SCALE}>
        <group ref={plane} rotation={[BANK, 0, 0]}>
          <PaperPlane compact={compact} />
        </group>
      </group>
    </Rig>
  )
}
