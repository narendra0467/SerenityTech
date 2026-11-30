/* About: three crafts, one team.
   Three machined rings — dark lacquer with a light line, brushed steel, and
   the second brand colour as polished metal — linked as Borromean rings: no
   two are joined to each other, yet the three cannot come apart. They turn
   slowly about their shared axis around a small lit core, and a bead of light
   travels round each one. */
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  AccentLight,
  BodyMaterial,
  EmissiveMaterial,
  GlassMaterial,
  Glow,
  MetalMaterial,
  Rig,
  Spin,
  useAccent,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

/* Cross-section of a ring: a rounded rectangle, `w` across the ring's radius
   and `h` along its axis, as points with outward normals. `cx`, `cy` shift it
   (used to seat the inlaid strips on a face). */
function profile(w, h, r, corner, cx = 0, cy = 0) {
  const pts = []
  const rr = Math.min(r, w / 2, h / 2)
  const centres = [
    [w / 2 - rr, h / 2 - rr],
    [-(w / 2 - rr), h / 2 - rr],
    [-(w / 2 - rr), -(h / 2 - rr)],
    [w / 2 - rr, -(h / 2 - rr)],
  ]
  centres.forEach(([x, y], k) => {
    for (let i = 0; i <= corner; i++) {
      const ang = (k + i / corner) * (Math.PI / 2)
      const nx = Math.cos(ang)
      const ny = Math.sin(ang)
      pts.push({ x: cx + x + nx * rr, y: cy + y + ny * rr, nx, ny })
    }
  })
  return pts
}

const _p = new THREE.Vector3()
const _n = new THREE.Vector3()

// the ring's centre line: an ellipse in XY, semi-axes a (x) and b (y)
function ellipsePoint(a, b, t, p, n) {
  const c = Math.cos(t)
  const s = Math.sin(t)
  p.set(a * c, b * s, 0)
  n.set(b * c, a * s, 0).normalize() // outward, in the ring's plane
}

/* Sweep a cross-section round the ellipse. Smooth normals, UVs along and
   around (the brushed finish runs along the ring). */
function ringGeometry(a, b, section, segments) {
  const P = section.length
  const positions = []
  const normals = []
  const uvs = []
  const index = []
  for (let i = 0; i <= segments; i++) {
    ellipsePoint(a, b, (i / segments) * Math.PI * 2, _p, _n)
    for (let j = 0; j <= P; j++) {
      const q = section[j % P]
      positions.push(_p.x + _n.x * q.x, _p.y + _n.y * q.x, q.y)
      normals.push(_n.x * q.nx, _n.y * q.nx, q.ny)
      uvs.push((i / segments) * 12, j / P)
    }
  }
  const row = P + 1
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < P; j++) {
      const A = i * row + j
      const B = (i + 1) * row + j
      index.push(A, B, A + 1, B, B + 1, A + 1)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(index)
  return geo
}

// ring k is ring 0 turned k thirds of a turn about the diagonal (1,1,1): each
// lies in its own coordinate plane with its long axis along the next axis,
// which is what links them
const DIAGONAL = new THREE.Vector3(1, 1, 1).normalize()
const PLANES = [0, 1, 2].map((k) => new THREE.Quaternion().setFromAxisAngle(DIAGONAL, (k * Math.PI * 2) / 3))
// turns the rings' shared diagonal (1,1,1) upright, so they spin about it
const UPRIGHT = new THREE.Quaternion().setFromUnitVectors(DIAGONAL, new THREE.Vector3(0, 1, 0))

function Ring({ index, dims, geo, strips, kind, bead }) {
  const a = useAccent()
  const beadColor = kind === 'lacquer' ? a.bright : kind === 'alt' ? a.altBright : '#f2f8fc'
  return (
    <group quaternion={PLANES[index]}>
      <mesh geometry={geo}>
        {kind === 'lacquer' && <BodyMaterial clearcoatRoughness={0.08} envMapIntensity={1.7} />}
        {kind === 'steel' && <MetalMaterial tone="steel" brushed roughness={0.32} />}
        {kind === 'alt' && <MetalMaterial tone="alt" roughness={0.2} envMapIntensity={1.35} />}
      </mesh>
      {/* only the lacquer ring carries the light line; the metal rings stay clean */}
      {kind === 'lacquer' &&
        strips.map((strip, i) => (
          <mesh key={i} geometry={strip}>
            <EmissiveMaterial intensity={1.02} />
          </mesh>
        ))}
      <group ref={bead}>
        <mesh>
          <sphereGeometry args={[dims.bead, 20, 14]} />
          <EmissiveMaterial color={beadColor} intensity={1.7} />
        </mesh>
        <Glow color={beadColor} size={dims.bead * 11} opacity={0.6} />
      </group>
    </group>
  )
}

const KINDS = ['lacquer', 'steel', 'alt']
const ROCK_REST = -0.18
const BEADS = [
  { speed: 0.3, phase: 0.6 },
  { speed: -0.24, phase: 2.9 },
  { speed: 0.27, phase: 4.4 },
]

export default function AboutScene({ compact = false, reduced = false }) {
  const dims = useMemo(
    () =>
      compact
        ? { a: 1.45, b: 0.85, w: 0.27, h: 0.27, r: 0.08, bead: 0.08, segments: 96, corner: 3 }
        : { a: 1.45, b: 0.88, w: 0.2, h: 0.2, r: 0.058, bead: 0.05, segments: 160, corner: 5 },
    [compact],
  )
  const geo = useDisposable(
    () => ringGeometry(dims.a, dims.b, profile(dims.w, dims.h, dims.r, dims.corner), dims.segments),
    [dims],
  )
  // inlaid lines: one round the outer face, one on each flat side
  const outer = useDisposable(
    () =>
      ringGeometry(dims.a, dims.b, profile(0.012, dims.h * 0.12, 0.003, 1, dims.w / 2 - 0.002, 0), dims.segments),
    [dims],
  )
  const sideA = useDisposable(
    () =>
      ringGeometry(dims.a, dims.b, profile(dims.w * 0.12, 0.012, 0.003, 1, 0, dims.h / 2 - 0.002), dims.segments),
    [dims],
  )
  const sideB = useDisposable(
    () =>
      ringGeometry(dims.a, dims.b, profile(dims.w * 0.12, 0.012, 0.003, 1, 0, -dims.h / 2 + 0.002), dims.segments),
    [dims],
  )
  const strips = useMemo(() => [outer, sideA, sideB], [outer, sideA, sideB])

  const beads = [useRef(null), useRef(null), useRef(null)]
  const placeBeads = (time) => {
    beads.forEach((ref, i) => {
      if (!ref.current) return
      ellipsePoint(dims.a, dims.b, time * BEADS[i].speed + BEADS[i].phase, _p, _n)
      ref.current.position.copy(_p).addScaledVector(_n, dims.w / 2 + dims.bead * 0.55)
    })
  }
  useLayoutEffect(() => {
    placeBeads(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dims])
  const rock = useRef(null)
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime
    placeBeads(t)
    rock.current.rotation.y = ROCK_REST + Math.sin(t * 0.23) * 0.26
  })

  return (
    <Rig float={{ bob: 0.05, sway: 0.03, speed: 0.8 }}>
      <Glow size={4.4} opacity={0.14} position={[0, 0, -1.4]} />
      {/* seen from near the rings' shared axis, where none of the three is ever
          edge-on; they turn slowly about that axis and the whole piece rocks */}
      <group ref={rock} rotation={[0, ROCK_REST, 0]} scale={compact ? 1.02 : 1.06}>
       <Spin speed={0.05} rotation={[1.1, reduced ? 0.35 : 0, 0]}>
        <group quaternion={UPRIGHT}>
          {KINDS.map((kind, i) => (
            <Ring key={kind} index={i} dims={dims} geo={geo} strips={strips} kind={kind} bead={beads[i]} />
          ))}
        </group>
        {/* the shared core */}
        <mesh>
          <sphereGeometry args={[compact ? 0.2 : 0.16, 32, 24]} />
          <EmissiveMaterial intensity={1.35} />
        </mesh>
        <mesh>
          <sphereGeometry args={[compact ? 0.34 : 0.3, 48, 32]} />
          <GlassMaterial tint="accent" opacity={0.3} />
        </mesh>
        <Glow size={1.5} opacity={0.5} />
        <AccentLight intensity={2.2} distance={3.2} />
       </Spin>
      </group>
    </Rig>
  )
}
