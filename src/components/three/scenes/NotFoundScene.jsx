/* 404: the link that came unplugged.
   Two halves of one connector — a plug with its status ring lit, and the
   socket it belongs in, drifting off at an angle with its light gone dim.
   Packets of light still leave the plug, cross part of the gap and fall away
   before they arrive. */
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  AccentLight,
  BodyMaterial,
  EmissiveMaterial,
  Float,
  GLOW_BLEND,
  Glow,
  Instanced,
  MatteMaterial,
  MetalMaterial,
  Rig,
  useAccent,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

/* Turn a polyline of [radius, y] corners into a lathe profile with rounded
   corners. Flats stay flat: each fillet is fenced by a point just outside it. */
function turned(corners, fillet, radial, steps) {
  const pts = []
  const n = corners.length
  const v = (i) => new THREE.Vector2(corners[i][0], corners[i][1])
  pts.push(v(0))
  for (let i = 1; i < n - 1; i++) {
    const p = v(i)
    const toPrev = v(i - 1).sub(p)
    const toNext = v(i + 1).sub(p)
    const r = Math.min(fillet, toPrev.length() * 0.4, toNext.length() * 0.4)
    const a = p.clone().addScaledVector(toPrev.normalize(), r)
    const b = p.clone().addScaledVector(toNext.normalize(), r)
    pts.push(p.clone().addScaledVector(toPrev, r * 1.12))
    for (let k = 0; k <= steps; k++) {
      const t = k / steps
      // quadratic Bézier a → p → b
      pts.push(
        new THREE.Vector2(
          (1 - t) * (1 - t) * a.x + 2 * t * (1 - t) * p.x + t * t * b.x,
          (1 - t) * (1 - t) * a.y + 2 * t * (1 - t) * p.y + t * t * b.y,
        ),
      )
    }
    pts.push(p.clone().addScaledVector(toNext, r * 1.12))
  }
  pts.push(v(n - 1))
  return new THREE.LatheGeometry(pts, radial)
}

function Turned({ corners, fillet = 0.03, radial = 48, steps = 4, children, ...props }) {
  const key = corners.flat().join(',')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geo = useDisposable(() => turned(corners, fillet, radial, steps), [key, fillet, radial, steps])
  return (
    <mesh geometry={geo} {...props}>
      {children}
    </mesh>
  )
}

// ribbed rubber boot where the cable enters: radius r0 at y0 growing to r1 at y1
function bootCorners(y0, y1, r0, r1, ribs) {
  const out = [[0, y0]]
  const pitch = (y1 - y0) / ribs
  for (let i = 0; i < ribs; i++) {
    const r = r0 + ((r1 - r0) * i) / (ribs - 1)
    const y = y0 + i * pitch
    out.push([r, y + pitch * 0.08], [r, y + pitch * 0.62], [r - 0.028, y + pitch * 0.7], [r - 0.028, y + pitch * 0.98])
  }
  out.push([0, y1])
  return out
}

// grip ring: a band with turned grooves
function gripCorners(y0, y1, rIn, rOut, ridges) {
  const out = [[rIn, y0]]
  const pitch = (y1 - y0) / ridges
  for (let i = 0; i < ridges; i++) {
    const y = y0 + i * pitch
    out.push([rOut, y + pitch * 0.06], [rOut, y + pitch * 0.74])
    if (i < ridges - 1) out.push([rOut - 0.022, y + pitch * 0.8], [rOut - 0.022, y + pitch])
  }
  out.push([rIn, y1])
  return out
}

/* A cable that leaves along -y and fades out before the edge of the picture. */
function Cable({ points, radius, radial }) {
  const geo = useDisposable(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, 40, radius, radial, false)
  }, [points, radius, radial])
  const fade = useDisposable(() => {
    const n = 64
    const data = new Uint8Array(n * 4)
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const v = Math.round(255 * (1 - THREE.MathUtils.smoothstep(t, 0.3, 0.97)))
      data.set([v, v, v, 255], i * 4)
    }
    const tex = new THREE.DataTexture(data, n, 1)
    tex.magFilter = THREE.LinearFilter
    tex.minFilter = THREE.LinearFilter
    tex.needsUpdate = true
    return tex
  }, [])
  return (
    <mesh geometry={geo}>
      <MatteMaterial color="#1a2c46" roughness={0.55} alphaMap={fade} transparent />
    </mesh>
  )
}

// camera-facing soft lights, one instance each (scale = diameter)
const DOT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    mv.xy += position.xy * length(instanceMatrix[0].xyz);
    mv.z += 0.05;
    gl_Position = projectionMatrix * mv;
  }`
const DOT_FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - d), 2.2) * 0.85 + smoothstep(0.32, 0.0, d) * 0.7;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }`

const PLUG_CABLE = [
  [0, -1.02, 0],
  [0, -1.3, 0],
  [0.1, -1.62, -0.1],
  [0.34, -1.9, -0.3],
]
const SOCKET_CABLE = [
  [0, -0.98, 0],
  [0, -1.25, 0],
  [-0.12, -1.55, -0.1],
  [-0.4, -1.8, -0.3],
]

function Plug({ compact, radial }) {
  return (
    <group>
      {!compact && <Cable points={PLUG_CABLE} radius={0.085} radial={12} />}
      <Turned corners={bootCorners(-1.1, -0.72, 0.15, 0.25, compact ? 2 : 5)} fillet={0.012} steps={2} radial={radial}>
        <MatteMaterial color="#182a44" roughness={0.6} />
      </Turned>
      <Turned
        corners={[
          [0, -0.78],
          [0.4, -0.78],
          [0.4, -0.16],
          [0, -0.16],
        ]}
        fillet={0.085}
        radial={radial}
      >
        <BodyMaterial />
      </Turned>
      <Turned corners={gripCorners(-0.58, -0.32, 0.36, 0.44, compact ? 2 : 4)} fillet={0.014} steps={2} radial={radial}>
        <MetalMaterial tone="steel" roughness={0.26} envMapIntensity={1.5} />
      </Turned>
      {/* status ring: lit */}
      <Turned
        corners={[
          [0.38, -0.262],
          [0.413, -0.262],
          [0.413, -0.222],
          [0.38, -0.222],
        ]}
        fillet={0.006}
        radial={radial}
      >
        <EmissiveMaterial intensity={1.35} />
      </Turned>
      {/* the barrel that goes into the socket, with its contact pin */}
      <Turned
        corners={[
          [0, -0.2],
          [0.285, -0.2],
          [0.285, 0.14],
          [0.215, 0.14],
          [0.215, -0.03],
          [0, -0.03],
        ]}
        fillet={0.024}
        radial={radial}
      >
        <MetalMaterial tone="dark" roughness={0.24} envMapIntensity={1.6} />
      </Turned>
      <Turned
        corners={[
          [0, -0.04],
          [0.078, -0.04],
          [0.078, 0.1],
          [0, 0.1],
        ]}
        fillet={0.03}
        radial={24}
      >
        <MetalMaterial tone="alt" roughness={0.22} />
      </Turned>
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.055, 20, 14]} />
        <EmissiveMaterial intensity={1.7} />
      </mesh>
    </group>
  )
}

function Socket({ compact, radial }) {
  return (
    <group>
      {!compact && <Cable points={SOCKET_CABLE} radius={0.085} radial={12} />}
      <Turned corners={bootCorners(-1.04, -0.66, 0.15, 0.25, compact ? 2 : 5)} fillet={0.012} steps={2} radial={radial}>
        <MatteMaterial color="#182a44" roughness={0.6} />
      </Turned>
      {/* body and mouth in one piece */}
      <Turned
        corners={[
          [0, -0.72],
          [0.42, -0.72],
          [0.42, 0.2],
          [0.325, 0.2],
          [0.325, -0.12],
          [0, -0.12],
        ]}
        fillet={0.06}
        radial={radial}
      >
        <BodyMaterial />
      </Turned>
      <Turned corners={gripCorners(-0.54, -0.28, 0.38, 0.46, compact ? 2 : 4)} fillet={0.014} steps={2} radial={radial}>
        <MetalMaterial tone="steel" roughness={0.26} envMapIntensity={1.5} />
      </Turned>
      {/* trim round the mouth */}
      <Turned
        corners={[
          [0.4, 0.035],
          [0.442, 0.035],
          [0.442, 0.105],
          [0.4, 0.105],
        ]}
        fillet={0.014}
        radial={radial}
      >
        <MetalMaterial tone="alt" roughness={0.22} />
      </Turned>
      {/* status ring just inside the mouth: gone dim */}
      <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.322, 0.014, 8, 64]} />
        <EmissiveMaterial accent="alt" intensity={0.62} />
      </mesh>
      {/* inside: the contact and a second dim light on the floor */}
      <mesh position={[0, -0.112, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.022, 10, 48]} />
        <EmissiveMaterial accent="alt" intensity={0.8} />
      </mesh>
      <Turned
        corners={[
          [0, -0.13],
          [0.11, -0.13],
          [0.11, -0.06],
          [0.06, -0.06],
          [0.06, -0.11],
          [0, -0.11],
        ]}
        fillet={0.012}
        radial={24}
      >
        <MetalMaterial tone="steel" roughness={0.25} />
      </Turned>
    </group>
  )
}

const PACKETS = 5
const _m = new THREE.Matrix4()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()
const _q = new THREE.Quaternion()
const STILL_TIME = 1.15

export default function NotFoundScene({ compact = false }) {
  const a = useAccent()
  const radial = compact ? 24 : 44
  const k = compact ? 1.3 : 1 // overall size of each half

  // where the two halves sit (assembly space): position, yaw toward the camera, roll
  const plug = useMemo(
    () => ({ position: compact ? [-0.52, -0.14, 0] : [-0.5, -0.1, 0], rotation: [0, -0.34, -Math.PI / 2 + 0.06] }),
    [compact],
  )
  const socket = useMemo(
    () => ({ position: compact ? [0.78, 0.3, 0.1] : [0.72, 0.24, 0.12], rotation: [0.3, 0.72, Math.PI / 2 + 0.4] }),
    [compact],
  )

  // the plug's tip and the way it points, for the packets
  const launch = useMemo(() => {
    const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(...plug.rotation))
    const dir = new THREE.Vector3(0, 1, 0).applyQuaternion(quat)
    const tip = new THREE.Vector3(...plug.position).addScaledVector(dir, 0.13 * k)
    return { dir, tip }
  }, [plug, k])

  const packets = useRef(null)
  const tipGlow = useRef(null)
  const packetItems = useMemo(() => Array.from({ length: PACKETS }, () => ({ position: [0, 0, 0], scale: 0 })), [])
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color(a.bright) } }), [a.bright])
  const place = (time) => {
    const mesh = packets.current
    if (!mesh) return
    for (let i = 0; i < PACKETS; i++) {
      const u = (((time / 3.4 + i / PACKETS) % 1) + 1) % 1
      // out along the plug's axis, then sagging and fading short of the socket
      _p.copy(launch.tip).addScaledVector(launch.dir, u * 0.78 * k + 0.04)
      _p.y -= u * u * 0.42 * k
      _p.z += u * u * 0.1
      const size = Math.sin(Math.PI * Math.pow(u, 0.7)) * (1 - u * 0.45) * (compact ? 0.42 : 0.3)
      mesh.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(Math.max(0, size))))
    }
    mesh.instanceMatrix.needsUpdate = true
    if (tipGlow.current) {
      const pulse = 0.82 + 0.18 * Math.sin(time * ((Math.PI * 2 * PACKETS) / 3.4))
      tipGlow.current.scale.setScalar(pulse)
    }
  }
  useLayoutEffect(() => {
    place(STILL_TIME)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launch, compact])
  useSceneFrame((state) => place(state.clock.elapsedTime + STILL_TIME))

  return (
    <Rig float={false} parallax={{ strength: 0.24 }}>
      <Glow size={4.2} opacity={0.13} position={[0, 0, -1.4]} />
      <group rotation={[0.08, 0, 0.4]} position={compact ? [-0.2, -0.1, 0] : [-0.06, -0.04, 0]} scale={compact ? 1 : 1.14}>
        <Float bob={0.035} sway={0.025} speed={0.9}>
          <group position={plug.position} rotation={plug.rotation} scale={k}>
            <Plug compact={compact} radial={radial} />
          </group>
        </Float>
        <Float bob={0.07} sway={0.07} speed={0.6} phase={1.7}>
          <group position={socket.position} rotation={socket.rotation} scale={k}>
            <Socket compact={compact} radial={radial} />
          </group>
        </Float>

        <group position={launch.tip}>
          <group ref={tipGlow}>
            <Glow color={a.bright} size={compact ? 1.1 : 0.8} opacity={0.34} />
          </group>
          <AccentLight intensity={0.9} distance={2} />
        </group>
        <Instanced items={packetItems} ref={packets} frustumCulled={false} renderOrder={3}>
          <planeGeometry args={[1, 1]} />
          <shaderMaterial uniforms={uniforms} vertexShader={DOT_VERT} fragmentShader={DOT_FRAG} {...GLOW_BLEND} />
        </Instanced>
      </group>
    </Rig>
  )
}
