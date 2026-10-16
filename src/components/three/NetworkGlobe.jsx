import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

const REDUCED =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Evenly distributes points on a sphere (Fibonacci lattice). */
function spherePoints(count, radius) {
  const pts = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const theta = golden * i
    pts.push(
      new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius),
    )
  }
  return pts
}

function toGeometry(flat) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3))
  return geo
}

function Globe() {
  const group = useRef()
  const hubMat = useRef()

  const { nodeGeo, hubGeo, lineGeo } = useMemo(() => {
    const pts = spherePoints(650, 2)
    const nodes = []
    const hubs = []
    pts.forEach((p, i) => {
      const target = i % 16 === 0 ? hubs : nodes
      target.push(p.x, p.y, p.z)
    })
    const lines = []
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < 0.42 && Math.random() < 0.16) {
          lines.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z)
        }
      }
    }
    return { nodeGeo: toGeometry(nodes), hubGeo: toGeometry(hubs), lineGeo: toGeometry(lines) }
  }, [])

  useFrame((state, delta) => {
    if (!group.current || REDUCED) return
    group.current.rotation.y += delta * 0.1
    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x,
      state.pointer.y * 0.18 + 0.12,
      0.04,
    )
    group.current.rotation.z = THREE.MathUtils.lerp(
      group.current.rotation.z,
      state.pointer.x * -0.08,
      0.04,
    )
    if (hubMat.current) {
      hubMat.current.opacity = 0.65 + Math.sin(state.clock.elapsedTime * 2.2) * 0.3
    }
  })

  return (
    <group ref={group} rotation={[0.12, 0, 0]}>
      <points geometry={nodeGeo}>
        <pointsMaterial
          color="#45d6c0"
          size={0.032}
          sizeAttenuation
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </points>
      <points geometry={hubGeo}>
        <pointsMaterial
          ref={hubMat}
          color="#e9c98f"
          size={0.075}
          sizeAttenuation
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </points>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#45d6c0" transparent opacity={0.14} depthWrite={false} />
      </lineSegments>
    </group>
  )
}

export default function NetworkGlobe() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      fallback={<div className="h-full w-full rounded-full bg-tide-500/10 blur-3xl" />}
    >
      <Globe />
    </Canvas>
  )
}
