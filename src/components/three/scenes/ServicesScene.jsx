/* Services: "network + cloud + data, end to end".
   An exploded three-tier stack seen from a three-quarter view.
     bottom  network — a lacquered board with inlaid light traces, a core switch and nodes
     middle  cloud   — a polished cloud floating over a glass deck, with compute blades
     top     data    — a database stack and data blocks on accent-tinted glass
   Three glass conduits at the left, right and back corners join the tiers, with
   light packets climbing through them; the front corner is left open so the
   contents are in clear view. */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  AccentLight,
  BodyMaterial,
  EmissiveMaterial,
  GlassMaterial,
  Glow,
  Instanced,
  MOVING,
  Merge,
  MetalMaterial,
  Puck,
  Rig,
  RoundedBox,
  roundedRectShape,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

const W = 1.9 // tier width and depth
const GAP = 0.92 // distance between tiers
const GAP_COMPACT = 0.76 // a squatter stack for small boxes
const C = 0.7 // conduit offset from the centre
// local corners: (+,+) faces the camera, (+,-) is screen right, (-,+) screen left, (-,-) the back
const CONDUITS = [
  [C, -C],
  [-C, C],
  [-C, -C],
]
const YAW = -0.72
const FLAT = [-Math.PI / 2, 0, 0]

/* ── local shapes ────────────────────────────────────────────────────────── */

// rounded square outline with a rounded square hole: tier frames and light seams
function frameShape(size, radius, band) {
  const shape = roundedRectShape(size, size, radius)
  shape.holes.push(roundedRectShape(size - band * 2, size - band * 2, Math.max(0.01, radius - band)))
  return shape
}

// a flat extrusion lying in the tier's plane (thickness along Y), optionally bevelled
function Plate({ shape, depth, bevel = 0, y = 0, detail = 7, children, ...props }) {
  const geometry = useDisposable(() => {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth - bevel * 2,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: detail > 4 ? 3 : 2,
      curveSegments: detail,
    })
    geo.center()
    return geo
  }, [shape, depth, bevel, detail])
  return (
    <mesh geometry={geometry} rotation={FLAT} position={[0, y, 0]} {...props}>
      {children}
    </mesh>
  )
}

/* ── tiers ───────────────────────────────────────────────────────────────── */

// A tier: a deck (opaque board or glass pane) in a machined metal frame, with a
// thin line of light running round the edge just under the deck.
function Tier({ y, glass = false, tint, seam = 'accent', compact, children }) {
  const band = compact ? 0.13 : 0.1
  const deck = useMemo(() => roundedRectShape(W - 0.06, W - 0.06, 0.27), [])
  const frame = useMemo(() => frameShape(W, 0.3, band), [band])
  const line = useMemo(() => frameShape(W - 0.012, 0.294, compact ? 0.07 : 0.05), [compact])
  const detail = compact ? 4 : 7
  return (
    <group position={[0, y, 0]}>
      <Plate shape={deck} depth={glass ? 0.05 : 0.07} bevel={0.012} y={glass ? 0.012 : 0} detail={detail}>
        {glass ? <GlassMaterial tint={tint} opacity={0.3} /> : <BodyMaterial tone="deep" />}
      </Plate>
      <Plate shape={frame} depth={0.11} bevel={0.022} detail={detail}>
        <MetalMaterial tone="dark" roughness={0.34} />
      </Plate>
      <Plate shape={line} depth={compact ? 0.04 : 0.026} y={-0.074} detail={detail}>
        <EmissiveMaterial accent={seam === 'alt' ? 'alt' : undefined} intensity={1.1} />
      </Plate>
      {children}
    </group>
  )
}

/* Network board: light traces from the core switch to the conduit feet and to
   edge nodes on the open front corner. */
const HUB = [0.2, 0.2]
const TRACES = [
  // to the conduit feet
  [HUB, [0.2, -C], [C, -C]],
  [HUB, [-C, 0.2], [-C, C]],
  [HUB, [-0.22, 0.2], [-0.22, -0.3], [-C, -0.3], [-C, -C]],
  // to the edge nodes on the open front corner
  [HUB, [0.2, 0.66], [0.44, 0.66]],
  [HUB, [0.66, 0.2], [0.66, 0.44]],
  [[0.2, 0.46], [-0.3, 0.46], [-0.3, 0.68]],
  [[0.46, 0.2], [0.46, -0.3], [0.68, -0.3]],
  [[0.44, 0.66], [0.66, 0.66], [0.66, 0.44]],
]
const NODES = [
  [0.44, 0.66],
  [0.66, 0.44],
  [0.66, 0.66],
  [-0.3, 0.68],
  [0.68, -0.3],
  [-0.22, -0.3],
]

function NetworkBoard({ compact }) {
  const width = compact ? 0.05 : 0.026
  const segments = useMemo(() => {
    const out = []
    for (const path of TRACES) {
      for (let i = 0; i < path.length - 1; i++) {
        const [x1, z1] = path[i]
        const [x2, z2] = path[i + 1]
        const dx = Math.abs(x2 - x1)
        const dz = Math.abs(z2 - z1)
        out.push({
          position: [(x1 + x2) / 2, 0.041, (z1 + z2) / 2],
          scale: [dx + width, 1, dz + width],
        })
      }
    }
    return out
  }, [width])
  const nodes = useMemo(() => NODES.map(([x, z]) => ({ position: [x, 0.065, z] })), [])
  const caps = useMemo(() => NODES.map(([x, z]) => ({ position: [x, 0.103, z] })), [])
  const r = compact ? 0.085 : 0.06
  return (
    <group>
      <Instanced items={segments}>
        <boxGeometry args={[1, 0.012, 1]} />
        <EmissiveMaterial intensity={0.95} />
      </Instanced>
      <Instanced items={nodes}>
        <cylinderGeometry args={[r, r * 1.12, 0.06, 24]} />
        <MetalMaterial tone="steel" roughness={0.25} />
      </Instanced>
      <Instanced items={caps}>
        <cylinderGeometry args={[r * 0.55, r * 0.55, 0.02, 20]} />
        <EmissiveMaterial accent="alt" intensity={1.3} />
      </Instanced>
      {/* core switch */}
      <group position={[HUB[0], 0.04, HUB[1]]}>
        {/* same metal as the tier frames and same light as their seams: one draw call each */}
        <Puck radius={0.25} height={0.09} bevel={0.03} segments={compact ? 28 : 48} position={[0, 0.045, 0]}>
          <MetalMaterial tone="dark" roughness={0.34} />
        </Puck>
        <mesh position={[0, 0.095, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 0.016, compact ? 28 : 48]} />
          <EmissiveMaterial intensity={1.1} />
        </mesh>
        <Puck radius={0.15} height={0.07} bevel={0.025} segments={compact ? 24 : 40} position={[0, 0.13, 0]}>
          <BodyMaterial />
        </Puck>
      </group>
    </group>
  )
}

/* Cloud deck: a polished cloud floating over the glass at the open front
   corner, faced to the camera, flanked by compute blades. */
const PUFFS = [
  [-0.27, 0.0, 0.0, 0.17],
  [-0.07, 0.11, 0.0, 0.23],
  [0.17, 0.05, 0.0, 0.19],
  [0.34, -0.02, 0.0, 0.135],
  [0.04, -0.02, 0.09, 0.17],
]
const CLOUD_AT = 0.44 // x and z: toward the open front corner
const CLOUD_Y = 0.27
// compute blades: two along the left edge, two along the right edge, faces turned inward
const BLADES = [
  [-0.6, 0.42, Math.PI / 2],
  [-0.6, 0.12, Math.PI / 2],
  [0.42, -0.6, 0],
  [0.12, -0.6, 0],
]
const BLADE_BODIES = BLADES.map(([x, z, turn]) => ({ position: [x, 0.2, z], rotation: [0, turn, 0] }))
// three status lights on the face of each blade; the top light of every second blade is the other colour
const bladeLeds = (alt) =>
  BLADES.flatMap(([x, z, turn], i) =>
    [0.08, 0, -0.08]
      .filter((dy) => (dy === 0.08 && i % 2 === 1) === alt)
      .map((dy) => ({
        position: [x + Math.sin(turn) * 0.102, 0.2 + dy, z + Math.cos(turn) * 0.102],
        rotation: [0, turn, 0],
      })),
  )
const BLADE_LEDS = bladeLeds(false)
const BLADE_LEDS_ALT = bladeLeds(true)

// `lift` adds a little self-light: the compact scene has no accent lights to brighten the cloud
function CloudMaterial({ lift = 0 }) {
  return (
    <meshPhysicalMaterial
      color="#b4c6d9"
      metalness={0.58}
      roughness={0.2}
      clearcoat={1}
      clearcoatRoughness={0.08}
      envMapIntensity={1.55}
      emissive="#8fa5ba"
      emissiveIntensity={lift}
    />
  )
}

function CloudDeck({ compact }) {
  const cloud = useRef(null)
  const bladeGeometry = useDisposable(() => new RoundedBoxGeometry(0.22, 0.3, 0.2, 2, 0.035), [])
  // the puffs and the flat underside (like the cloud glyph) as one mesh
  const cloudGeometry = useDisposable(() => {
    const parts = PUFFS.map(([px, py, pz, r]) =>
      new THREE.SphereGeometry(r, compact ? 20 : 32, compact ? 14 : 22).translate(px, py, pz),
    )
    parts.push(
      new THREE.CapsuleGeometry(0.095, 0.6, compact ? 5 : 8, compact ? 14 : 24)
        .rotateZ(Math.PI / 2)
        .translate(0.035, -0.085, 0),
    )
    const geo = mergeGeometries(parts)
    parts.forEach((part) => part.dispose())
    return geo
  }, [compact])
  // the compact stack is squatter: the cloud sits lower and further out to stay in view
  const at = compact ? 0.52 : CLOUD_AT
  const y = compact ? 0.24 : CLOUD_Y
  useSceneFrame((state) => {
    cloud.current.position.y = y + Math.sin(state.clock.elapsedTime * 0.8) * 0.022
  })
  return (
    <group>
      <group ref={cloud} userData={MOVING} position={[at, y, at]} rotation={[0, -YAW, 0]}>
        <mesh geometry={cloudGeometry}>
          <CloudMaterial lift={compact ? 0.22 : 0} />
        </mesh>
        <Glow size={1.3} opacity={0.32} position={[0.04, -0.05, -0.3]} />
      </group>
      {/* landing light under the cloud */}
      <mesh position={[at, 0.045, at]} rotation={FLAT}>
        <ringGeometry args={[0.27, compact ? 0.34 : 0.3, compact ? 32 : 64]} />
        <EmissiveMaterial intensity={0.95} side={THREE.DoubleSide} />
      </mesh>
      {!compact && (
        <>
          <Instanced items={BLADE_BODIES} geometry={bladeGeometry}>
            <BodyMaterial />
          </Instanced>
          <Instanced items={BLADE_LEDS}>
            <boxGeometry args={[0.13, 0.02, 0.006]} />
            <EmissiveMaterial intensity={1.2} />
          </Instanced>
          <Instanced items={BLADE_LEDS_ALT}>
            <boxGeometry args={[0.13, 0.02, 0.006]} />
            <EmissiveMaterial accent="alt" intensity={1.2} />
          </Instanced>
        </>
      )}
    </group>
  )
}

/* Data deck: a database stack, and data blocks on the open front corner. */
const BLOCKS = [
  [0.64, 0.64, 0.2, false],
  [0.68, 0.26, 0.16, true],
  [0.26, 0.68, 0.16, false],
  [0.7, -0.04, 0.12, false],
]

function DataDeck({ compact }) {
  const discs = useRef([])
  useSceneFrame((state) => {
    // small placements: the discs stand still (and are welded with the rest)
    if (compact) return
    const t = state.clock.elapsedTime
    discs.current.forEach((d, i) => {
      if (d) d.position.y = 0.13 + i * 0.165 + Math.max(0, Math.sin(t * 0.9 - i * 0.7)) * 0.02 * i
    })
  })
  const R = compact ? 0.42 : 0.38
  return (
    <group>
      <group position={compact ? [0, 0.03, 0] : [-0.08, 0.03, -0.08]}>
        {[0, 1, 2].map((i) => (
          <group
            key={i}
            ref={(el) => {
              discs.current[i] = el
            }}
            userData={compact ? undefined : MOVING}
            position={[0, 0.13 + i * 0.165, 0]}
          >
            <Puck radius={R} height={0.12} bevel={0.035} segments={compact ? 32 : 48}>
              <BodyMaterial />
            </Puck>
            <mesh position={[0, -0.075, 0]}>
              <cylinderGeometry args={[R * 0.9, R * 0.9, 0.04, compact ? 32 : 48]} />
              <EmissiveMaterial accent={i === 2 ? 'alt' : undefined} intensity={1.25} />
            </mesh>
            {i === 2 && (
              <mesh position={[0, 0.062, 0]} rotation={FLAT}>
                <ringGeometry args={[R * 0.5, R * 0.64, 48]} />
                <MetalMaterial tone="alt" roughness={0.25} side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        ))}
      </group>
      {!compact &&
        BLOCKS.map(([x, z, s, lit], i) => (
          <RoundedBox key={i} args={[s, s, s]} radius={s * 0.2} smoothness={3} position={[x, 0.045 + s / 2, z]}>
            {lit ? <EmissiveMaterial accent="alt" intensity={1.1} /> : <MetalMaterial tone="steel" roughness={0.3} />}
          </RoundedBox>
        ))}
    </group>
  )
}

/* ── conduits ────────────────────────────────────────────────────────────── */

const PULSES_PER_CONDUIT = 2
const _pulse = new THREE.Matrix4()

function Conduits({ gap, compact }) {
  const pulses = useRef([])
  const Y0 = -gap - 0.02
  const Y1 = gap + 0.16
  const r = compact ? 0.075 : 0.058
  const capsules = useRef(null)
  // k in 0..1 along the conduit; a pulse fades in and out at the ends
  const heightAt = (k) => Y0 + (Y1 - Y0) * k
  const sizeAt = (k) => 0.25 + 0.75 * Math.min(1, Math.min(k, 1 - k) * 7)
  const restOf = (n) => (0.3 + Math.floor(n / PULSES_PER_CONDUIT) * 0.17 + (n % PULSES_PER_CONDUIT) * 0.5) % 1
  // the capsules of all pulses are one instanced mesh; each pulse's glow is a
  // sprite of its own that travels with it
  const capsuleItems = useMemo(
    () =>
      Array.from({ length: CONDUITS.length * PULSES_PER_CONDUIT }, (_, n) => {
        const [x, z] = CONDUITS[Math.floor(n / PULSES_PER_CONDUIT)]
        return { position: [x, heightAt(restOf(n)), z], scale: sizeAt(restOf(n)) }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [Y0, Y1],
  )
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime
    const mesh = capsules.current
    for (let n = 0; n < capsuleItems.length; n++) {
      const c = Math.floor(n / PULSES_PER_CONDUIT)
      const i = n % PULSES_PER_CONDUIT
      const k = (t * 0.17 + c * 0.37 + i / PULSES_PER_CONDUIT) % 1
      const y = heightAt(k)
      const s = sizeAt(k)
      const glow = pulses.current[n] // none in small placements
      if (glow) {
        glow.position.y = y
        glow.scale.setScalar(s)
      }
      _pulse.makeScale(s, s, s).setPosition(CONDUITS[c][0], y, CONDUITS[c][1])
      mesh.setMatrixAt(n, _pulse)
    }
    mesh.instanceMatrix.needsUpdate = true
  })
  const collars = useMemo(
    () =>
      CONDUITS.flatMap(([x, z]) => [
        ...[-gap, 0, gap].map((y) => ({ position: [x, y + 0.08, z] })),
        { position: [x, Y1, z], scale: [0.92, 0.8, 0.92] },
      ]),
    [gap, Y1],
  )
  return (
    <group>
      {CONDUITS.map(([x, z], c) => (
        <group key={c} position={[x, 0, z]}>
          {/* light core */}
          <mesh position={[0, (Y0 + Y1) / 2, 0]}>
            <cylinderGeometry args={[r * (compact ? 0.34 : 0.2), r * (compact ? 0.34 : 0.2), Y1 - Y0, 8]} />
            <EmissiveMaterial intensity={0.7} />
          </mesh>
          {/* glass tube; small placements show the light core and the packets only */}
          {!compact && (
            <mesh position={[0, (Y0 + Y1) / 2, 0]}>
              <cylinderGeometry args={[r, r, Y1 - Y0, 20, 1, true]} />
              <GlassMaterial opacity={0.22} />
            </mesh>
          )}
          {Array.from({ length: compact ? 0 : PULSES_PER_CONDUIT }, (_, i) => {
            const n = c * PULSES_PER_CONDUIT + i
            return (
              <group
                key={i}
                ref={(el) => {
                  pulses.current[n] = el
                }}
                userData={MOVING}
                position={[0, heightAt(restOf(n)), 0]}
                scale={sizeAt(restOf(n))}
              >
                <Glow size={compact ? 0.85 : 0.7} opacity={0.9} />
              </group>
            )
          })}
        </group>
      ))}
      <Instanced items={capsuleItems} ref={capsules} frustumCulled={false}>
        <capsuleGeometry args={[r * 0.56, 0.1, 4, 10]} />
        <EmissiveMaterial color="#d2fff7" intensity={1.6} />
      </Instanced>
      <Instanced items={collars}>
        <cylinderGeometry args={[r * 1.5, r * 1.5, 0.06, 20]} />
        <MetalMaterial tone="steel" roughness={0.22} />
      </Instanced>
    </group>
  )
}

/* ── scene ───────────────────────────────────────────────────────────────── */

export default function ServicesScene({ compact = false }) {
  const sway = useRef(null)
  const gap = compact ? GAP_COMPACT : GAP
  useSceneFrame((state) => {
    sway.current.rotation.y = YAW + Math.sin(state.clock.elapsedTime * 0.28) * 0.12
  })
  return (
    <Rig float={{ bob: 0.05, sway: 0.025 }} parallax={{ strength: 0.22 }}>
      <Glow size={4.8} opacity={0.2} position={[0, -0.3, -1.6]} />
      <Glow accent="alt" size={2.6} opacity={0.12} position={[-1.1, 0.9, -1.4]} />
      <group
        position={compact ? [-0.1, -0.16, 0] : [0, -0.04, 0]}
        rotation={[0.4, 0, 0]}
        scale={compact ? 0.95 : 1.06}
      >
        <group ref={sway} rotation={[0, YAW, 0]}>
          {/* the still parts (frames, seams, switch, blocks, light cores) are
              welded into one mesh per material; the moving ones carry MOVING */}
          <Merge>
            <Tier y={-gap} compact={compact}>
              <NetworkBoard compact={compact} />
            </Tier>
            <Tier y={0} glass compact={compact}>
              <CloudDeck compact={compact} />
            </Tier>
            <Tier y={gap} glass tint="accent" seam="alt" compact={compact}>
              <DataDeck compact={compact} />
            </Tier>
            <Conduits gap={gap} compact={compact} />
          </Merge>
          {/* small placements go without the extra lights: they cost more than they show */}
          {!compact && (
            <>
              <AccentLight intensity={5} distance={3} position={[0.6, -0.4, 0.6]} />
              <AccentLight accent="alt" intensity={3} distance={2.5} position={[0.7, 0.5, 0.7]} />
            </>
          )}
        </group>
      </group>
    </Rig>
  )
}
