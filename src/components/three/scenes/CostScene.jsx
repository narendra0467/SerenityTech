/* Cost (the Cloud Cost Clinic): spend going down, under control. A polished
   instrument gauge whose needle eases out of the sand "old spend" zone and
   settles in the tide "optimised" zone; chevrons on the scale flow the same
   way, and a few coins drift around it. No numbers, no currency glyphs. */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  AccentLight,
  BodyMaterial,
  EmissiveMaterial,
  Float,
  GlassMaterial,
  Glow,
  Instanced,
  MatteMaterial,
  MetalMaterial,
  Rig,
  damp,
  useAccent,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

const DEG = Math.PI / 180
// Angles on the dial face, counter-clockwise from +x. Low spend is on the left.
const LOW_END = 212 * DEG // bottom-left end of the scale
const HIGH_END = -32 * DEG // bottom-right end of the scale
const NEEDLE_LOW = 170 * DEG // where the needle settles (tide zone)
const NEEDLE_HIGH = 6 * DEG // where it starts from (sand zone)
const CHEVRONS = [44, 62, 80, 98, 116].map((d) => d * DEG)

/* Turned part: a profile drawn with a THREE.Path in (radius, height), spun
   round its axis, then laid so the axis points at the viewer (+z). */
function useLathe(draw, deps, segments = 96) {
  return useDisposable(() => {
    const path = new THREE.Path()
    draw(path)
    const geo = new THREE.LatheGeometry(path.getPoints(6), segments)
    geo.rotateX(Math.PI / 2)
    return geo
  }, deps)
}

const EXTRUDE = { bevelEnabled: true, bevelSegments: 2, curveSegments: 8 }

/* Flat curved bar (a slice of a ring) with bevelled edges, lying in XY. */
function ArcBar({ inner, outer, from, to, depth = 0.05, bevel = 0.012, children, ...props }) {
  const geometry = useDisposable(() => {
    const shape = new THREE.Shape()
    const i = inner + bevel
    const o = outer - bevel
    const pad = bevel / ((i + o) / 2)
    const a0 = Math.min(from, to) + pad
    const a1 = Math.max(from, to) - pad
    shape.absarc(0, 0, o, a0, a1, false)
    shape.absarc(0, 0, i, a1, a0, true)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, {
      ...EXTRUDE,
      depth: depth - 2 * bevel,
      bevelThickness: bevel,
      bevelSize: bevel,
      curveSegments: Math.max(8, Math.round(((a1 - a0) / DEG) * 0.5)),
    })
  }, [inner, outer, from, to, depth, bevel])
  return (
    <mesh geometry={geometry} {...props}>
      {children}
    </mesh>
  )
}

function Coin({ radius = 0.42, segments = 64, ...props }) {
  const sand = useAccent('sand')
  const geometry = useLathe(
    (p) => {
      const R = radius
      const t = R * 0.1
      const b = R * 0.03
      const dish = t * 0.4
      const face = (side) => {
        // rim, dished face, two fine raised rings
        const y = side * (t - dish)
        const up = side * (t - dish * 0.35)
        return [
          [R * 0.84, side * t],
          [R * 0.8, y],
          [R * 0.66, y],
          [R * 0.645, up],
          [R * 0.6, up],
          [R * 0.585, y],
          [R * 0.3, y],
          [R * 0.285, up],
          [R * 0.24, up],
          [R * 0.225, y],
          [0, y],
        ]
      }
      const back = face(-1).reverse()
      p.moveTo(back[0][0], back[0][1])
      back.slice(1).forEach(([r, y]) => p.lineTo(r, y))
      p.lineTo(R - b, -t)
      p.quadraticCurveTo(R, -t, R, -t + b)
      p.lineTo(R, t - b)
      p.quadraticCurveTo(R, t, R - b, t)
      face(1).forEach(([r, y]) => p.lineTo(r, y))
    },
    [radius, segments],
    segments,
  )
  return (
    <mesh geometry={geometry} {...props}>
      <meshStandardMaterial
        color={sand.deep}
        metalness={1}
        roughness={0.34}
        envMapIntensity={0.8}
        emissive={sand.deep}
        emissiveIntensity={0.07}
      />
    </mesh>
  )
}

function Gauge({ compact, reduced }) {
  const seg = compact ? 64 : 96
  const sand = useAccent('sand')
  const housing = useLathe((p) => {
    p.moveTo(0, -0.36)
    p.lineTo(0.86, -0.36)
    p.quadraticCurveTo(1.2, -0.35, 1.29, -0.14)
    p.lineTo(1.32, 0.0)
    p.quadraticCurveTo(1.33, 0.07, 1.26, 0.07)
    p.lineTo(0, 0.07)
  }, [seg], seg)
  const bezel = useLathe(
    (p) => {
      p.moveTo(1.1, 0.05)
      p.lineTo(1.34, 0.05)
      p.quadraticCurveTo(1.385, 0.05, 1.385, 0.1)
      p.lineTo(1.375, 0.17)
      p.quadraticCurveTo(1.36, 0.255, 1.28, 0.26)
      p.lineTo(1.21, 0.26)
      p.quadraticCurveTo(1.16, 0.26, 1.145, 0.21)
      p.lineTo(1.1, 0.05)
    },
    [seg],
    compact ? 80 : 144,
  )
  const plate = useLathe((p) => {
    p.moveTo(0, 0)
    p.lineTo(0.62, 0)
    p.lineTo(0.62, 0.02)
    p.quadraticCurveTo(0.62, 0.035, 0.6, 0.036)
    p.lineTo(0, 0.036)
  }, [seg], seg)
  const hub = useLathe(
    (p) => {
      p.moveTo(0, 0)
      p.lineTo(0.15, 0)
      p.quadraticCurveTo(0.17, 0, 0.17, 0.02)
      p.lineTo(0.16, 0.06)
      p.quadraticCurveTo(0.15, 0.1, 0.1, 0.105)
      p.lineTo(0, 0.11)
    },
    [],
    48,
  )
  const needleGeo = useDisposable(() => {
    const w = compact ? 0.085 : 0.07
    const shape = new THREE.Shape()
    shape.moveTo(-0.27, -w * 0.7)
    shape.lineTo(0, -w)
    shape.lineTo(0.79, -0.014)
    shape.quadraticCurveTo(0.84, 0, 0.79, 0.014)
    shape.lineTo(0, w)
    shape.lineTo(-0.27, w * 0.7)
    shape.quadraticCurveTo(-0.33, 0, -0.27, -w * 0.7)
    return new THREE.ExtrudeGeometry(shape, { ...EXTRUDE, depth: 0.026, bevelThickness: 0.014, bevelSize: 0.014 })
  }, [compact])
  const chevronGeo = useDisposable(() => {
    const [w, h, t] = [0.05, 0.05, 0.036]
    const shape = new THREE.Shape()
    shape.moveTo(-w, 0)
    shape.lineTo(0, h)
    shape.lineTo(w, 0)
    shape.lineTo(w, -t)
    shape.lineTo(0, h - t)
    shape.lineTo(-w, -t)
    shape.closePath()
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false })
    geo.translate(0, -(h - t) / 2, 0)
    return geo
  }, [])

  const ticks = useMemo(() => {
    const n = compact ? 9 : 25
    const out = []
    for (let i = 0; i < n; i++) {
      const ang = LOW_END + ((HIGH_END - LOW_END) * i) / (n - 1)
      const major = compact || i % 4 === 0
      const r = major ? 0.735 : 0.76
      out.push({
        position: [Math.cos(ang) * r, Math.sin(ang) * r, 0],
        rotation: [0, 0, ang],
        scale: [major ? 1 : 0.5, major ? 1 : 0.6, 1],
      })
    }
    return out
  }, [compact])

  const needle = useRef(null)
  const chevrons = useRef([])
  useSceneFrame((state, delta) => {
    const time = state.clock.elapsedTime
    // one calm cycle: ease down out of the sand zone, rest in the tide zone, drift back up
    const phase = time % 14
    const resting = phase < 10.4
    const target = resting ? NEEDLE_LOW + Math.sin(time * 1.1) * 0.012 : NEEDLE_HIGH
    needle.current.rotation.z = damp(needle.current.rotation.z, target, resting ? 1.5 : 1, delta)
    // light runs along the chevrons, from the sand end toward the tide end
    chevrons.current.forEach((m, i) => {
      if (!m) return
      const k = (time * 0.42 - i * 0.16) % 1
      m.emissiveIntensity = 0.22 + 0.95 * Math.pow(Math.max(0, Math.sin(k * Math.PI)), 3)
    })
  })

  const band = compact ? [0.83, 1.03] : [0.86, 1.01]
  return (
    <group>
      <mesh geometry={housing}>
        <BodyMaterial tone="deep" />
      </mesh>
      <mesh geometry={bezel}>
        <MetalMaterial tone="steel" roughness={0.2} envMapIntensity={1.15} />
      </mesh>
      {/* dial face, raised centre plate, light lip under the bezel */}
      <mesh position={[0, 0, 0.072]}>
        <circleGeometry args={[1.12, 72]} />
        <MatteMaterial color="#0b182a" roughness={0.55} />
      </mesh>
      <mesh geometry={plate} position={[0, 0, 0.072]}>
        <BodyMaterial tone="deep" roughness={0.3} envMapIntensity={1.1} clearcoat={0} />
      </mesh>
      <mesh position={[0, 0, 0.085]}>
        <torusGeometry args={[1.105, compact ? 0.02 : 0.013, 8, seg + 32]} />
        <EmissiveMaterial intensity={0.9} />
      </mesh>

      {/* scale: tide = optimised, dark = in between, sand = the old spend */}
      <group position={[0, 0, 0.075]}>
        <ArcBar inner={band[0]} outer={band[1]} from={130 * DEG} to={LOW_END} depth={0.06}>
          <EmissiveMaterial accent="tide" intensity={1.15} />
        </ArcBar>
        <ArcBar inner={band[0]} outer={band[1]} from={32 * DEG} to={126 * DEG}>
          <MatteMaterial color="#14263f" roughness={0.5} />
        </ArcBar>
        <ArcBar inner={band[0]} outer={band[1]} from={HIGH_END} to={28 * DEG} depth={0.06}>
          <meshStandardMaterial
            color={sand.deep}
            metalness={0.3}
            roughness={0.55}
            emissive={sand.deep}
            emissiveIntensity={0.38}
          />
        </ArcBar>
        {!compact &&
          CHEVRONS.map((ang, i) => (
            <mesh
              key={ang}
              geometry={chevronGeo}
              position={[Math.cos(ang) * 0.935, Math.sin(ang) * 0.935, 0.05]}
              rotation={[0, 0, ang]}
            >
              <EmissiveMaterial
                accent="tide"
                ref={(m) => {
                  chevrons.current[i] = m
                }}
                intensity={0.3 + i * 0.16}
              />
            </mesh>
          ))}
        <Instanced items={ticks} position={[0, 0, 0.008]}>
          <boxGeometry args={[compact ? 0.12 : 0.1, compact ? 0.03 : 0.018, 0.012]} />
          <MetalMaterial tone="fog" roughness={0.3} />
        </Instanced>
      </group>
      <Glow accent="tide" size={1.6} opacity={0.3} position={[-0.88, 0.1, 0.16]} />

      {/* falling bars under the hub: the spend trend, as plain geometry */}
      {!compact && (
        <group position={[0, -0.36, 0.112]}>
          {[0.2, 0.14, 0.085].map((h, i) => (
            <mesh key={h} position={[(i - 1) * 0.13, h / 2 - 0.1, 0]}>
              <boxGeometry args={[0.075, h, 0.02]} />
              {i === 2 ? <EmissiveMaterial accent="tide" intensity={1.15} /> : <MetalMaterial tone="sand" roughness={0.3} />}
            </mesh>
          ))}
        </group>
      )}

      {/* needle + hub */}
      <group ref={needle} position={[0, 0, 0.135]} rotation={[0, 0, reduced ? NEEDLE_LOW : NEEDLE_HIGH]}>
        <mesh geometry={needleGeo}>
          <meshStandardMaterial color="#e9f0f6" metalness={0.85} roughness={0.22} emissive="#e9f0f6" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[0.42, 0, 0.044]}>
          <boxGeometry args={[0.6, compact ? 0.02 : 0.012, 0.006]} />
          <EmissiveMaterial accent="tide" intensity={1.3} />
        </mesh>
        <Glow accent="tide" size={0.46} opacity={0.4} position={[0.74, 0, 0.06]} />
      </group>
      <mesh geometry={hub} position={[0, 0, 0.15]}>
        <MetalMaterial tone="steel" roughness={0.18} />
      </mesh>
      <mesh position={[0, 0, 0.262]}>
        <circleGeometry args={[0.05, 24]} />
        <EmissiveMaterial intensity={1.3} />
      </mesh>

      {/* lens */}
      <mesh position={[0, 0, 0.262]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.2, 1]}>
        <sphereGeometry args={[1.15, compact ? 40 : 56, compact ? 8 : 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <GlassMaterial opacity={0.13} envMapIntensity={2.4} />
      </mesh>
    </group>
  )
}

export default function CostScene({ compact = false, reduced = false }) {
  return (
    <Rig>
      <Glow size={4.6} opacity={0.14} position={[-0.2, 0.1, -1.6]} />
      <group rotation={[-0.01, -0.46, 0.03]} position={compact ? [-0.3, -0.04, 0] : [-0.14, 0.12, 0]} scale={compact ? 0.93 : 0.96}>
        <Gauge compact={compact} reduced={reduced} />
      </group>
      <Float phase={1.7} bob={0.05} sway={0.09} position={compact ? [0.84, -1.06, 0.95] : [0.98, -1.02, 0.8]}>
        <Coin radius={compact ? 0.52 : 0.43} segments={compact ? 40 : 64} rotation={[-0.2, -0.75, 0.2]} />
      </Float>
      {!compact && (
        <Float phase={4.1} bob={0.06} sway={0.12} position={[-1.42, 1.3, -0.9]}>
          <Coin radius={0.3} rotation={[-0.5, 0.6, -0.3]} />
        </Float>
      )}
      <AccentLight accent="tide" intensity={4} distance={4} position={[-1.6, 0.4, 1.6]} />
    </Rig>
  )
}
