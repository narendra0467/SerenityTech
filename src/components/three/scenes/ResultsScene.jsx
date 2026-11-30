/* Results: outcomes and proof. Bevelled columns climb across a polished
   plinth, a trend ribbon rises over their tops and ends in a pulsing peak
   marker. Heights are decorative, not data; there are no numbers in here. */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  AccentLight,
  BodyMaterial,
  EmissiveMaterial,
  GLOW_BLEND,
  GlassMaterial,
  Glow,
  Instanced,
  MatteMaterial,
  MetalMaterial,
  Rig,
  RoundedBox,
  Slab,
  useAccent,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

const FULL = {
  width: 0.44,
  lift: 0.32,
  columns: [
    { x: -1.05, h: 0.5 },
    { x: -0.35, h: 0.86 },
    { x: 0.35, h: 1.3 },
    { x: 1.05, h: 1.92 },
  ],
}
const COMPACT = {
  width: 0.58,
  lift: 0.36,
  columns: [
    { x: -0.86, h: 0.62 },
    { x: 0, h: 1.16 },
    { x: 0.86, h: 1.86 },
  ],
}

const FLAT = [-Math.PI / 2, 0, 0]

/* Deck top is y = 0: foot, base, light line, polished deck, matte inlay. */
function Plinth({ compact }) {
  return (
    <group>
      <Slab size={[2.9, 1.3, 0.07]} radius={0.26} bevel={0.02} rotation={FLAT} position={[0, -0.375, 0]}>
        <MetalMaterial tone="dark" roughness={0.36} />
      </Slab>
      <Slab size={[3.3, 1.7, 0.2]} radius={0.34} bevel={0.05} rotation={FLAT} position={[0, -0.245, 0]}>
        <BodyMaterial tone="deep" />
      </Slab>
      <Slab size={[3.22, 1.62, 0.04]} radius={0.3} bevel={0} rotation={FLAT} position={[0, -0.128, 0]}>
        <EmissiveMaterial intensity={compact ? 1.15 : 1} />
      </Slab>
      <Slab size={[3.3, 1.7, 0.11]} radius={0.34} bevel={0.035} rotation={FLAT} position={[0, -0.055, 0]}>
        <BodyMaterial tone="deep" roughness={0.16} clearcoatRoughness={0.05} envMapIntensity={1.6} />
      </Slab>
      {!compact && (
        <Slab size={[2.96, 1.36, 0.02]} radius={0.2} bevel={0.006} rotation={FLAT} position={[0, 0.004, 0]}>
          <MatteMaterial color="#13233a" roughness={0.62} />
        </Slab>
      )}
    </group>
  )
}

function Column({ x, h, width, hero, compact }) {
  const band = compact ? 0.06 : 0.036
  const r = compact ? 0.09 : 0.07
  return (
    <group position={[x, 0, 0]}>
      {hero ? (
        <>
          {/* the tallest column: a lit core inside accent-tinted glass */}
          <RoundedBox args={[width * 0.56, h - 0.1, width * 0.56]} radius={0.05} smoothness={2} position={[0, h / 2, 0]}>
            <EmissiveMaterial intensity={0.82} />
          </RoundedBox>
          <RoundedBox args={[width, h, width]} radius={r} position={[0, h / 2, 0]}>
            <GlassMaterial tint="accent" opacity={0.42} envMapIntensity={2.6} />
          </RoundedBox>
        </>
      ) : (
        <RoundedBox args={[width, h, width]} radius={r} position={[0, h / 2, 0]}>
          <BodyMaterial color="#213e62" envMapIntensity={1.55} />
        </RoundedBox>
      )}
      {/* light strip let into the column, just under its top */}
      <RoundedBox
        args={[width + 0.008, band, width + 0.008]}
        radius={Math.min(r, band / 2 - 0.002)}
        smoothness={2}
        position={[0, h - (compact ? 0.17 : 0.13), 0]}
      >
        <EmissiveMaterial accent={hero ? 'alt' : undefined} intensity={hero ? 1.1 : 1.15} />
      </RoundedBox>
      {/* machined foot */}
      <RoundedBox args={[width + 0.08, 0.05, width + 0.08]} radius={0.022} smoothness={2} position={[0, 0.03, 0]}>
        <MetalMaterial tone={hero ? 'accent' : 'dark'} roughness={0.3} />
      </RoundedBox>
    </group>
  )
}

export default function ResultsScene({ compact = false, reduced = false }) {
  const a = useAccent()
  const { columns, width, lift } = compact ? COMPACT : FULL
  const last = columns[columns.length - 1]

  // the trend line: over each column top, with a small dip before the last climb
  const { curve, nodes } = useMemo(() => {
    const over = columns.map((c, i) => new THREE.Vector3(c.x, c.h + lift + (i === columns.length - 2 ? -0.1 : 0), 0))
    over[over.length - 1].set(last.x + 0.16, last.h + lift + 0.26, 0)
    const pts = [new THREE.Vector3(columns[0].x - 0.6, columns[0].h + lift * 0.4, 0), ...over]
    return {
      curve: new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5),
      nodes: over.slice(0, -1).map((p) => ({ position: p.toArray() })),
    }
  }, [columns, lift, last])

  const ribbonGeo = useDisposable(
    () => new THREE.TubeGeometry(curve, compact ? 48 : 96, compact ? 0.05 : 0.034, compact ? 8 : 12, false),
    [curve, compact],
  )
  const peak = useMemo(() => curve.getPointAt(1).toArray(), [curve])
  const sparkRest = useMemo(() => curve.getPointAt(0.5).toArray(), [curve])
  const gridLines = useMemo(() => [0.5, 1.0, 1.5, 2.0].map((y) => ({ position: [0, y, 0.034] })), [])

  const spark = useRef(null)
  const pulse = useRef(null)
  const pulseMat = useRef(null)
  const orb = useRef(null)
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime
    // a glint of light travels up the trend line
    const u = (t * 0.17) % 1
    curve.getPointAt(u, spark.current.position)
    spark.current.position.z += 0.06
    spark.current.material.opacity = Math.sin(u * Math.PI) * 0.8
    // the peak marker breathes and sends out a ring
    const p = (t * 0.42) % 1
    pulse.current.scale.setScalar(1 + p * 1.9)
    pulseMat.current.opacity = (1 - p) * (1 - p) * 0.7
    orb.current.scale.setScalar(1 + Math.sin(t * 2.6) * 0.07)
  })

  const ring = compact ? 0.25 : 0.19
  return (
    <Rig>
      <Glow size={4.4} opacity={0.13} position={[0.3, 0.3, -1.6]} />
      <group rotation={[0.3, -0.6, 0]} position={compact ? [-0.14, -0.86, 0] : [-0.1, -0.84, 0]} scale={compact ? 0.8 : 0.82}>
        <Plinth compact={compact} />

        {/* glass back panel with faint scale lines: the "chart" behind the columns */}
        {!compact && (
          <group position={[0, 0, -0.58]}>
            <Slab size={[2.86, 2.5, 0.05]} radius={0.2} bevel={0.015} position={[0, 1.27, 0]}>
              <GlassMaterial opacity={0.26} />
            </Slab>
            <Instanced items={gridLines}>
              <boxGeometry args={[2.46, 0.012, 0.004]} />
              <meshBasicMaterial color={a.main} opacity={0.32} {...GLOW_BLEND} />
            </Instanced>
          </group>
        )}

        {columns.map((c, i) => (
          <Column key={c.x} x={c.x} h={c.h} width={width} hero={i === columns.length - 1} compact={compact} />
        ))}

        {/* trend ribbon: a flattened tube, wide in depth */}
        <group position={[0, 0, 0.04]}>
          <mesh geometry={ribbonGeo} scale={[1, 1, compact ? 3.4 : 3.6]}>
            <meshPhysicalMaterial
              color={a.main}
              emissive={a.main}
              emissiveIntensity={0.5}
              metalness={0.55}
              roughness={0.22}
              clearcoat={1}
              clearcoatRoughness={0.1}
              envMapIntensity={1.4}
            />
          </mesh>
          {!compact && (
            <Instanced items={nodes}>
              <sphereGeometry args={[0.075, 20, 16]} />
              <MetalMaterial tone="fog" roughness={0.18} />
            </Instanced>
          )}
          <Glow ref={spark} color={a.bright} size={compact ? 0.7 : 0.55} opacity={reduced ? 0.55 : 0} position={sparkRest} />

          {/* peak marker */}
          <group position={peak}>
            <Glow color={a.bright} size={compact ? 1.5 : 1.2} opacity={0.6} position={[0, 0, -0.05]} />
            <mesh ref={orb}>
              <sphereGeometry args={[compact ? 0.15 : 0.11, 28, 20]} />
              <EmissiveMaterial color={a.bright} intensity={1.5} />
            </mesh>
            <group rotation={[-0.3, 0.6, 0]}>
              <mesh>
                <torusGeometry args={[ring, compact ? 0.028 : 0.018, 12, 64]} />
                <MetalMaterial tone="fog" roughness={0.2} />
              </mesh>
              <mesh ref={pulse} scale={reduced ? 1.7 : 1}>
                <torusGeometry args={[ring, compact ? 0.016 : 0.011, 8, 64]} />
                <meshBasicMaterial ref={pulseMat} color={a.bright} opacity={reduced ? 0.3 : 0} {...GLOW_BLEND} />
              </mesh>
            </group>
          </group>
        </group>

        <AccentLight intensity={5} distance={3.2} position={[peak[0] - 0.2, peak[1] + 0.1, 0.9]} />
      </group>
    </Rig>
  )
}
