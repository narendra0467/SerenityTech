/* Academy: a mortarboard cap floating over a stack of three hardcover books.
   Dark lacquered covers and cap, trims and tassel in the accent metal (sand on
   the Academy page), page blocks in fog, one bookmark ribbon in the other brand
   colour. The tassel swings like a slow pendulum; the cap hovers. */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  AccentLight,
  BodyMaterial,
  COLORS,
  EmissiveMaterial,
  Glow,
  Instanced,
  MOVING,
  Merge,
  MetalMaterial,
  Rig,
  RoundedBox,
  Slab,
  roundedRectShape,
  useAccent,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

const HALF_PI = Math.PI / 2

/* Fine horizontal stripes for the page blocks, so the fore-edges read as paper. */
function makePageTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 4
  canvas.height = 64
  const g = canvas.getContext('2d')
  for (let y = 0; y < 64; y++) {
    g.fillStyle = y % 4 < 2 ? '#ffffff' : '#aab6c2'
    g.fillRect(0, y, 4, 1)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

/* Soft round contact shadow (black, fading out), laid on the top book under
   the hovering cap: the only cue that the cap is off the stack. */
function makeShadowTexture() {
  const size = 96
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(0,0,0,0.85)')
  grad.addColorStop(0.55, 'rgba(0,0,0,0.5)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(canvas)
}

/* A closed hardcover book lying flat. Local axes: x = width (spine on +x),
   y = thickness, z = length. */
function Book({ size, tone = 'harbor', pages, frame = false, compact, children, ...props }) {
  const [w, t, d] = size
  const cover = compact ? 0.07 : 0.05
  const frameShape = useMemo(() => {
    if (!frame) return null
    const shape = roundedRectShape(w - 0.34, d - 0.34, 0.08)
    shape.holes.push(roundedRectShape(w - 0.42, d - 0.42, 0.05))
    return shape
  }, [frame, w, d])
  return (
    <group {...props}>
      {/* covers */}
      <Slab size={[w, d, cover]} radius={0.06} bevel={0.016} rotation={[-HALF_PI, 0, 0]} position={[0, t / 2 - cover / 2, 0]}>
        <BodyMaterial tone={tone} />
      </Slab>
      <Slab size={[w, d, cover]} radius={0.06} bevel={0.016} rotation={[-HALF_PI, 0, 0]} position={[0, -t / 2 + cover / 2, 0]}>
        <BodyMaterial tone={tone} />
      </Slab>
      {/* spine */}
      <RoundedBox args={[0.12, t, d]} radius={0.05} position={[w / 2 - 0.06, 0, 0]}>
        <BodyMaterial tone={tone} />
      </RoundedBox>
      {/* page block */}
      <RoundedBox args={[w - 0.2, t - 2 * cover + 0.01, d - 0.12]} radius={0.012} smoothness={2} position={[-0.05, 0, 0]}>
        <meshStandardMaterial color={COLORS.fog100} map={pages ?? null} roughness={0.62} metalness={0.05} envMapIntensity={0.9} />
      </RoundedBox>
      {/* raised bands across the spine */}
      {(compact ? [0] : [-0.3, 0.3]).map((k) => (
        <RoundedBox
          key={k}
          args={[0.15, t + 0.012, compact ? 0.16 : 0.07]}
          radius={0.03}
          smoothness={3}
          position={[w / 2 - 0.066, 0, k * d]}
        >
          <MetalMaterial tone="accent" roughness={0.26} />
        </RoundedBox>
      ))}
      {/* foil frame pressed into the top cover */}
      {frameShape && (
        <Slab shape={frameShape} size={[w, d, 0.016]} bevel={0.004} rotation={[-HALF_PI, 0, 0]} position={[-0.03, t / 2 + 0.004, 0]}>
          <MetalMaterial tone="accent" roughness={0.3} />
        </Slab>
      )}
      {children}
    </group>
  )
}

/* The hanging half of the tassel: cord, collar and a skirt of threads. Its
   origin is the point where the cord leaves the board. */
function Tassel({ compact }) {
  const a = useAccent()
  const swing = useRef(null)
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime
    swing.current.rotation.z = Math.sin(t * 1.15) * 0.11
    swing.current.rotation.x = Math.sin(t * 0.8 + 1.2) * 0.07
  })
  const cord = compact ? 0.036 : 0.022
  const drop = compact ? 0.4 : 0.46
  const skirt = compact ? 0.46 : 0.5
  const threads = useMemo(() => {
    const n = 22
    return Array.from({ length: n }, (_, i) => {
      const angle = (i / n) * Math.PI * 2
      const splay = 0.15 + (i % 3) * 0.02
      const r = 0.03 + Math.sin(splay) * skirt * 0.5
      const length = 1 - (i % 4) * 0.045
      return {
        position: [Math.cos(angle) * r, -(skirt * length) / 2, Math.sin(angle) * r],
        // tilt each thread outward from the collar
        rotation: [Math.sin(angle) * splay, 0, -Math.cos(angle) * splay],
        scale: [1, length, 1],
      }
    })
  }, [skirt])
  return (
    <group ref={swing} userData={MOVING} rotation={[0.04, 0, 0.07]}>
      <mesh position={[0, -drop / 2, 0]}>
        <cylinderGeometry args={[cord, cord, drop, 10]} />
        <MetalMaterial tone="accent" roughness={0.42} />
      </mesh>
      <group position={[0, -drop, 0]}>
        {/* collar */}
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[compact ? 0.075 : 0.058, compact ? 0.095 : 0.078, 0.14, 24]} />
          <MetalMaterial tone="accent" roughness={0.2} />
        </mesh>
        <group position={[0, -0.06, 0]}>
          {compact ? (
            <mesh position={[0, -skirt / 2, 0]}>
              <cylinderGeometry args={[0.07, 0.14, skirt, 14]} />
              <meshStandardMaterial color={a.main} emissive={a.deep} emissiveIntensity={0.35} roughness={0.5} metalness={0.35} />
            </mesh>
          ) : (
            <Instanced items={threads}>
              <capsuleGeometry args={[0.017, skirt - 0.034, 3, 8]} />
              <meshStandardMaterial color={a.main} emissive={a.deep} emissiveIntensity={0.3} roughness={0.48} metalness={0.4} />
            </Instanced>
          )}
        </group>
      </group>
    </group>
  )
}

const CAP_TILT = new THREE.Euler(0.16, -0.2, 0.07)
const HANG_X = -0.4 // where along the front edge the tassel leaves the board
const CAP_UNTILT = new THREE.Quaternion().setFromEuler(CAP_TILT).invert()

function Cap({ compact }) {
  const board = 1.74
  const thick = 0.11
  const edge = board / 2
  const cordR = compact ? 0.036 : 0.02
  // the cord: from the button, across the board, over the +z edge
  const cordGeometry = useDisposable(() => {
    const top = thick / 2 + cordR * 0.8
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, top + 0.05, 0),
      new THREE.Vector3(HANG_X * 0.3, top + 0.012, 0.3),
      new THREE.Vector3(HANG_X * 0.8, top + 0.004, 0.7),
      new THREE.Vector3(HANG_X * 0.97, top - 0.01, edge - 0.02),
      new THREE.Vector3(HANG_X, top - 0.07, edge + 0.035),
      new THREE.Vector3(HANG_X, top - 0.16, edge + 0.04),
    ])
    return new THREE.TubeGeometry(curve, 40, cordR, 8, false)
  }, [cordR, edge])
  const skull = useDisposable(() => {
    const profile = [
      [0.0, -0.5],
      [0.5, -0.5],
      [0.585, -0.47],
      [0.63, -0.4],
      [0.66, -0.2],
      [0.675, 0],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(profile, 56)
  }, [])
  return (
    <group rotation={CAP_TILT}>
      {/* board: two lacquered plates with a metal pinstripe between them */}
      <Slab size={[board, board, thick * 0.55]} radius={0.09} bevel={0.022} rotation={[-HALF_PI, 0, 0]} position={[0, thick * 0.225, 0]}>
        <BodyMaterial tone="deep" color="#152a47" />
      </Slab>
      <Slab size={[board + 0.03, board + 0.03, compact ? 0.05 : 0.03]} radius={0.1} bevel={0.01} rotation={[-HALF_PI, 0, 0]} position={[0, -thick * 0.1, 0]}>
        <MetalMaterial tone="accent" roughness={0.24} />
      </Slab>
      <Slab size={[board - 0.03, board - 0.03, thick * 0.4]} radius={0.08} bevel={0.02} rotation={[-HALF_PI, 0, 0]} position={[0, -thick * 0.36, 0]}>
        <BodyMaterial tone="deep" />
      </Slab>
      {/* skull cap */}
      <mesh geometry={skull} position={[0, -thick * 0.5, 0]}>
        <BodyMaterial />
      </mesh>
      <mesh position={[0, -thick * 0.5 - 0.4, 0]} rotation={[HALF_PI, 0, 0]}>
        <torusGeometry args={[0.632, compact ? 0.04 : 0.024, 12, 64]} />
        <MetalMaterial tone="accent" roughness={0.26} />
      </mesh>
      {/* button */}
      <mesh position={[0, thick / 2 + 0.03, 0]} scale={[1, 0.5, 1]}>
        <sphereGeometry args={[compact ? 0.15 : 0.115, 32, 20]} />
        <MetalMaterial tone="accent" roughness={0.2} />
      </mesh>
      <mesh geometry={cordGeometry}>
        <MetalMaterial tone="accent" roughness={0.42} />
      </mesh>
      {/* the tassel hangs straight down whatever the cap's tilt */}
      <group position={[HANG_X, thick / 2 - 0.13, edge + 0.04]} quaternion={CAP_UNTILT}>
        <Tassel compact={compact} />
      </group>
    </group>
  )
}

export default function AcademyScene({ compact = false }) {
  const pages = useDisposable(() => (compact ? null : makePageTexture()), [compact])
  const shadowMap = useDisposable(makeShadowTexture, [])
  const cap = useRef(null)
  const shadow = useRef(null)
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime
    const lift = Math.sin(t * 0.85)
    cap.current.position.y = lift * 0.06
    shadow.current.opacity = 0.66 - lift * 0.1
    cap.current.rotation.y = Math.sin(t * 0.4) * 0.12
    cap.current.rotation.z = Math.sin(t * 0.6 + 0.6) * 0.025
  })
  const bookmark = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.075, 0)
    shape.lineTo(0.075, 0)
    shape.lineTo(0.075, -0.46)
    shape.lineTo(0, -0.38)
    shape.lineTo(-0.075, -0.46)
    shape.closePath()
    return shape
  }, [])
  return (
    <Rig float={{ bob: 0.04, sway: 0.025 }} parallax={{ strength: 0.24 }}>
      <Glow size={4.6} opacity={0.2} position={[0.1, 0.2, -1.6]} />
      <Glow accent="alt" size={2.6} opacity={0.12} position={[-1.1, -0.9, -1.2]} />
      <AccentLight position={[1.6, 1.4, 2.2]} intensity={5} />
      {/* the books are welded into one mesh per material, and so is the cap
          (which moves as one); the swinging tassel is a part of its own */}
      <Merge rotation={[0.33, -0.62, 0]} position={compact ? [-0.2, 0.26, 0] : [0, 0.3, 0]} scale={compact ? 0.95 : 1.04}>
        {/* light spilling from under the hovering cap */}
        <AccentLight position={[0.1, -0.2, 0.6]} intensity={2.5} distance={2.2} />
        {/* the stack */}
        <group position={[0, -1.1, 0]} scale={0.92}>
          <Book size={[1.5, 0.3, 2.05]} tone="deep" pages={pages} compact={compact} position={[0, 0, 0]} rotation={[0, 0.1, 0]} />
          <Book size={[1.4, 0.27, 1.92]} tone="harbor" pages={pages} compact={compact} position={[-0.02, 0.288, 0.03]} rotation={[0, -0.16, 0]}>
            {/* bookmark ribbon out of the head of the book */}
            <group position={[0.36, 0.02, 0.9]}>
              <Slab shape={bookmark} size={[0.15, 0.46, 0.014]} bevel={0.004} position={[0, -0.21, 0.075]}>
                <EmissiveMaterial accent="alt" intensity={0.95} />
              </Slab>
              <RoundedBox args={[0.15, 0.02, 0.16]} radius={0.008} smoothness={2} position={[0, 0.012, 0]}>
                <EmissiveMaterial accent="alt" intensity={0.95} />
              </RoundedBox>
            </group>
          </Book>
          <Book size={[1.28, 0.25, 1.78]} tone="accent" pages={pages} frame={!compact} compact={compact} position={[0.03, 0.551, -0.02]} rotation={[0, 0.2, 0]} />
          <mesh position={[0.03, 0.551 + 0.125 + 0.014, -0.02]} rotation={[-HALF_PI, 0, 0]} scale={[0.6, 0.72, 1]} renderOrder={2}>
            <circleGeometry args={[1, 40]} />
            <meshBasicMaterial ref={shadow} map={shadowMap} transparent opacity={0.66} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
        {/* the cap */}
        <group position={[0, 0.48, 0]}>
          <group ref={cap} userData={MOVING}>
            <Cap compact={compact} />
          </group>
        </group>
      </Merge>
    </Rig>
  )
}
