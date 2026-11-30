/* Home hero: the network globe.
   A dark lacquered globe with the continents laid out as a matrix of small
   lights, a teal atmosphere on its limb, raised node pins, sand-coloured hubs,
   links that arc above the surface with light travelling along them, and two
   thin orbit bands that each carry a satellite. Decorative: the node and hub
   positions are picked by a seeded shuffle of land points, not real sites. */
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  EmissiveMaterial,
  GLOW_BLEND,
  Glow,
  Instanced,
  MetalMaterial,
  Rig,
  Spin,
  useAccent,
  useDisposable,
  useSceneFrame,
} from '../kit.jsx'

const D2R = Math.PI / 180
const R = 1.2
const COLOR_HOT = '#f2fffb'
// the pose of the travelling lights when nothing moves (reduced motion)
const STILL_TIME = 7.3

/* Coarse coastlines as [lon, lat, lon, lat, …]. Only ever sampled on a ~2°
   grid of dots, so a few dozen corners per continent is plenty. */
const LAND = [
  // North America
  [-166, 68.5, -157, 71, -141, 69.8, -128, 70.3, -115, 69, -108, 68.5, -96, 68.5, -88, 68.5, -81, 69, -78, 62.5, -70, 61, -65, 60, -61, 56, -56, 52.5, -60, 50, -66, 50, -64.5, 48, -61, 46, -66, 44, -70, 43.5, -70.5, 41.5, -74, 40.5, -76, 37, -76, 35, -80.5, 32, -81.5, 30.5, -80, 27, -80.5, 25.2, -82, 26.5, -83, 29.5, -85.5, 30, -89, 30, -91, 29.3, -94.5, 29.5, -97.3, 27.5, -97.7, 22.5, -96, 19, -91.5, 18.5, -90.5, 21, -87, 21.3, -88, 16, -84, 15.8, -83.3, 11, -79.5, 9.3, -77.5, 8.5, -80, 7.3, -83, 8.3, -85.5, 10.5, -87.5, 13, -92, 14.5, -96, 15.7, -101.5, 17.5, -105.5, 20, -105.5, 22.5, -109.5, 26, -112.5, 29.5, -114.7, 31.5, -117, 32.5, -120.5, 34.5, -122, 37, -124, 40.5, -124, 46.5, -123, 48.5, -128, 51, -131, 54.5, -135, 58, -140, 60, -146, 60.7, -151.5, 59.3, -155, 58, -161, 55, -164, 54.6, -159, 58.3, -162.5, 60, -165.5, 62.5, -161, 64.3, -166.5, 65.5, -162.5, 66.7],
  [-114.7, 31.5, -112, 27, -109.7, 23, -112, 25, -115, 28.5, -117, 32.5], // Baja
  [-80, 73, -71, 71, -62, 66.5, -66, 62, -78, 64, -85, 70], // Baffin
  [-117, 71, -108, 73, -102, 71.5, -105, 69, -115, 69], // Victoria Island
  [-90, 76, -80, 76, -64, 82, -80, 83, -92, 80], // Ellesmere
  [-59, 47.7, -53, 46.7, -53, 49, -56, 51.5], // Newfoundland
  [-84.5, 22, -80, 23, -74.5, 20.3, -77.5, 19.9], // Cuba
  [-74, 19.8, -68.5, 18.5, -71.5, 18], // Hispaniola
  // Greenland, Iceland
  [-44.5, 60, -41, 63, -35, 66, -25, 69, -22, 71.5, -20, 75.5, -18, 80, -30, 83.3, -48, 82.3, -60, 81.5, -68, 79.5, -71, 77.5, -66, 76, -58, 75, -54.5, 70.5, -52, 67, -51.5, 63.5, -48, 61],
  [-24, 65.5, -21.5, 66.3, -14.5, 66, -13.7, 64.7, -18.5, 63.5, -22.5, 63.9],
  // South America
  [-77.5, 8.5, -75.5, 11, -72, 12.2, -71.5, 10.8, -68, 11, -64, 10.5, -61, 10, -57, 6, -52, 4.5, -50, 0.5, -48, -1, -44, -2.5, -39, -3.5, -35.2, -5.5, -35, -9, -38.5, -13, -39, -18, -41, -22, -44.5, -23.2, -48.5, -26.5, -51, -31, -53.5, -34, -57, -35, -57, -38, -62, -39, -65, -41, -63.5, -42.5, -65.5, -45, -67.5, -46.5, -66, -48, -69, -51, -68.5, -53, -71, -54, -74.5, -51, -75, -46.5, -73, -42, -73.5, -37, -71.5, -31, -70.5, -23, -70.3, -18.3, -76, -14, -79.5, -7, -81.2, -5, -80, -2.5, -80.5, -0.5, -78.5, 2, -77.5, 4, -77.5, 7],
  // Africa, Madagascar
  [-17, 14.8, -16.5, 19.5, -17, 21, -14.5, 26, -10, 29.5, -9.5, 32, -6, 35.5, -2, 35.2, 3, 36.8, 10, 37.2, 11, 34, 15, 32.3, 20, 31, 20, 32.7, 25, 31.7, 29, 31, 32.3, 31.2, 34.3, 28, 35.5, 24, 37.2, 21, 37.5, 18.5, 39.5, 15.5, 43, 12, 44, 10.5, 51, 11.8, 50.5, 9, 48, 4.5, 44, 1.2, 41.5, -1.8, 39, -5, 39.5, -10, 40.5, -15, 36, -18.8, 35.3, -23.5, 32.7, -26, 32.5, -28.5, 30, -31.5, 26, -34, 20, -34.8, 18.3, -33.5, 17.5, -29.5, 15, -26.5, 12, -18, 13.5, -12, 12.2, -6, 9, -1, 9.5, 3.5, 6.5, 4.3, 4.5, 6.2, 1, 6, -4, 5.2, -7.7, 4.5, -11.5, 7, -15, 10.8],
  [49.3, -12.2, 50.3, -15.5, 47.5, -24.8, 45, -25.3, 43.5, -22, 44.5, -16.5, 48, -13.5],
  // Europe and Asia
  [-9, 37, -9, 43, -2, 43.5, -1, 46, -4.5, 48.5, 2, 51, 8, 54, 8, 57, 5, 58.5, 5, 62, 13, 67, 20, 70, 28, 71, 40, 67, 44, 68, 55, 69, 68, 69, 72, 73, 80, 73, 90, 76, 104, 77.5, 113, 74, 130, 71, 140, 73, 150, 71, 160, 70, 170, 69, 180, 68.5, 180, 65, 179, 62, 170, 60, 163, 58, 162, 55, 157, 51, 155, 58, 143, 59, 135, 55, 141, 52, 140, 47, 135, 43.5, 130, 42.5, 129, 36, 126.5, 34.5, 126, 37.5, 124.5, 40, 121, 40.5, 118, 39, 122, 37, 119.5, 35, 121.5, 31, 121, 28, 119, 25, 114, 22.5, 110, 21, 108, 21.5, 106, 19, 108.5, 16, 109.5, 12, 107, 10, 105, 9, 104.5, 10.5, 101, 13, 100, 13.5, 99.5, 10, 102, 6, 104, 1.5, 101, 3, 98.5, 8, 98, 16, 94.5, 16, 94, 19, 91.5, 22.5, 89, 22, 87, 20.5, 82, 16.5, 80, 13.5, 80, 10, 77.5, 8, 74.5, 13, 73, 19, 72.5, 21, 70, 21, 68.5, 23.5, 66.5, 25.5, 61.5, 25, 57, 25.5, 56.5, 27, 51.5, 28, 50, 30, 48.5, 30, 48, 29.5, 50, 26.5, 51.5, 24.5, 54, 24, 56.5, 26, 57, 24, 59.5, 22.5, 58, 19, 55, 17, 52, 16, 45, 13, 43.5, 13, 42.5, 16.5, 39, 21, 37, 25, 35, 28, 34.5, 31.5, 36, 36.5, 30, 36.5, 27, 37, 26.5, 39.5, 29, 41, 24, 40.5, 24, 38, 22, 36.5, 21, 38, 19.5, 41.5, 14, 45.5, 13, 43.5, 16, 41.5, 18.5, 40, 16, 38, 15.5, 40, 12, 42, 9, 44.2, 6, 43, 3.5, 43.2, 3, 41.5, 0, 39.5, -0.5, 38, -2, 36.8, -5.5, 36],
  [-180, 68.5, -170, 66, -173, 64.3, -180, 65], // Chukotka, east of the date line
  [-5.5, 50.2, -0.5, 50.8, 1.5, 51.3, 1.5, 52.8, -0.3, 54.5, -2, 56.8, -3.3, 58.6, -5.3, 58.2, -5, 55.5, -3.2, 54, -4.5, 52.8, -5, 51.7, -3.5, 51.3], // Great Britain
  [-10, 52, -6.2, 52.2, -6, 54.5, -8, 55.2, -9.8, 54], // Ireland
  [80, 9.5, 82, 7.5, 80.5, 6, 79.8, 8], // Sri Lanka
  [130, 31.5, 131.8, 33.5, 135, 33.7, 137, 34.7, 140, 35.2, 141, 38, 141.5, 41.3, 140, 41, 139.5, 38.5, 137, 37, 136, 35.8, 132.5, 35.3, 130.5, 33.8], // Japan
  [140, 42, 141.5, 45.3, 145.3, 43.7, 143, 42],
  // South-east Asia and Oceania
  [109, 1.5, 111.5, 2.5, 114.5, 5, 117, 7, 119, 5, 117.8, 1, 116, -3.8, 113, -3.3, 110, -1.5],
  [95.3, 5.5, 98, 4.2, 103.5, -1, 106, -5.5, 104.5, -5.8, 101, -2.5, 98.5, 1.5],
  [105.5, -6.5, 108.5, -6.7, 112.5, -7, 114.5, -8.3, 108, -7.8],
  [119.5, -5.5, 120.3, 0.7, 124.8, 1.3, 121.5, -0.8, 122.8, -4.5],
  [131, -0.8, 134.5, -3, 138, -1.7, 141, -2.6, 145.5, -5, 147.5, -6.5, 150.5, -10.3, 146, -8.5, 143, -9, 140, -8, 138, -7, 134, -4, 132.5, -3],
  [120.5, 18.3, 122.2, 17, 122, 14, 124, 13, 125.5, 11, 126.3, 8, 125.3, 6, 122, 7.5, 123, 10.5, 121, 13.5, 120, 15.5],
  [114, -22, 113.5, -26, 115, -31, 115, -34.3, 118, -35, 123.5, -33.9, 128, -32, 131.5, -31.5, 135, -34.5, 138, -35.5, 140, -38, 144, -38.5, 147, -39, 150, -37.3, 151.5, -33, 153.5, -28, 153, -25, 149, -21, 146, -19, 145.3, -15, 142.5, -10.8, 141.5, -14, 141, -17.3, 139, -17.5, 135.5, -15, 136.8, -12.2, 131, -11.5, 129.5, -15, 127, -14, 123.5, -17, 122, -18.5, 119, -20],
  [145, -41, 148, -41, 147.5, -43.5, 146, -43.5],
  [172.7, -34.5, 175.5, -36.5, 178.3, -37.8, 176.8, -40.5, 175, -41.5, 173.8, -39.3, 174.7, -37.5],
  [172.7, -40.6, 174.2, -41.7, 171.2, -44.3, 168.5, -46.5, 166.5, -45.8, 170.5, -42.5],
]
// seas that the outlines above run straight across
const WATER = [
  [-94, 59, -92, 63, -85, 65, -78, 62.5, -77, 56, -80, 52, -82, 55, -88, 57], // Hudson Bay
  [28, 41.3, 28.5, 45, 32, 46.5, 37.5, 45.5, 39, 47, 41.5, 42, 36, 41.3, 32, 41.8], // Black Sea
  [49, 37, 47, 43, 47.5, 46.5, 53, 46.5, 53.5, 40, 54, 37], // Caspian
  [10, 54.2, 14, 54.3, 19, 54.5, 21, 57, 24, 57.5, 23, 59.3, 29, 60, 25, 60.3, 22, 60.5, 21.5, 63, 25, 65.5, 22, 65.7, 17.5, 62, 18.5, 59.5, 16, 56.5, 13, 55.5, 11, 56], // Baltic
]

// small deterministic random so every load draws the same globe
function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// [lon, lat] in degrees → a point on the sphere, matching SphereGeometry's UVs
function onSphere(lon, lat, radius = 1) {
  const phi = ((lon + 180) / 360) * Math.PI * 2
  const theta = (90 - lat) * D2R
  return new THREE.Vector3(
    -Math.cos(phi) * Math.sin(theta) * radius,
    Math.cos(theta) * radius,
    Math.sin(phi) * Math.sin(theta) * radius,
  )
}

function pathOf(polygons) {
  const path = new Path2D()
  for (const p of polygons) {
    path.moveTo(p[0] + 180, 90 - p[1])
    for (let i = 2; i < p.length; i += 2) path.lineTo(p[i] + 180, 90 - p[i + 1])
    path.closePath()
  }
  return path
}

/* The surface map (land as a dot matrix over a faint graticule) and the list
   of land points the nodes are picked from. */
function buildWorld(compact) {
  const W = compact ? 1024 : 2048
  const H = W / 2
  const step = compact ? 3.3 : 2.2 // dot pitch in degrees
  const dot = compact ? 1.12 : 0.74 // dot radius in degrees
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)

  // graticule: just enough to give the oceans a surface
  g.strokeStyle = 'rgba(255,255,255,0.085)'
  g.lineWidth = W / 1024
  g.beginPath()
  for (let lat = -60; lat <= 60; lat += 20) {
    const y = ((90 - lat) / 180) * H
    g.moveTo(0, y)
    g.lineTo(W, y)
  }
  for (let lon = -180; lon < 180; lon += 20) {
    const x = ((lon + 180) / 360) * W
    g.moveTo(x, H * 0.09)
    g.lineTo(x, H * 0.91)
  }
  g.stroke()

  const land = pathOf(LAND)
  const water = pathOf(WATER)
  const random = rng(11)
  const points = []
  const ry = (dot / 180) * H
  let row = 0
  for (let lat = -55; lat <= 82; lat += step, row++) {
    const n = Math.max(1, Math.round((360 * Math.cos(lat * D2R)) / step))
    for (let i = 0; i < n; i++) {
      const lon = -180 + ((i + (row % 2 ? 0.5 : 0)) * 360) / n
      const px = lon + 180
      const py = 90 - lat
      if (!g.isPointInPath(land, px, py) || g.isPointInPath(water, px, py)) continue
      points.push([lon, lat])
      const x = (px / 360) * W
      const y = (py / 180) * H
      const rx = Math.min(ry / Math.cos(lat * D2R), W / 16)
      g.fillStyle = `rgba(255,255,255,${(0.5 + random() * 0.5).toFixed(3)})`
      for (const wrap of [0, -W, W]) {
        if (x + wrap < -rx || x + wrap > W + rx) continue
        g.beginPath()
        g.ellipse(x + wrap, y, rx, ry, 0, 0, Math.PI * 2)
        g.fill()
      }
    }
  }
  return { canvas, points }
}

/* Hubs, nodes and the links between them, from a seeded shuffle of land points. */
function buildNetwork(points, compact) {
  const random = rng(compact ? 23 : 41)
  const pool = points.map((p) => ({ lon: p[0], lat: p[1], v: onSphere(p[0], p[1]) }))
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const far = (list, p, degrees) => list.every((q) => q.v.angleTo(p.v) > degrees * D2R)
  const hubs = []
  const nodes = []
  const wantHubs = compact ? 5 : 8
  const wantNodes = compact ? 13 : 34
  for (const p of pool) {
    if (hubs.length >= wantHubs) break
    if (Math.abs(p.lat) < 58 && far(hubs, p, 44)) hubs.push(p)
  }
  for (const p of pool) {
    if (nodes.length >= wantNodes) break
    if (p.lat < 72 && far(hubs, p, compact ? 16 : 10) && far(nodes, p, compact ? 16 : 10)) nodes.push(p)
  }

  const seen = new Set()
  const links = []
  const link = (a, b) => {
    const key = a.lon < b.lon ? `${a.lon},${a.lat}|${b.lon},${b.lat}` : `${b.lon},${b.lat}|${a.lon},${a.lat}`
    if (seen.has(key) || a === b) return
    seen.add(key)
    links.push({ a: a.v, b: b.v, phase: random(), speed: 0.11 + random() * 0.09 })
  }
  const nearest = (list, p, count) =>
    list
      .filter((q) => q !== p)
      .sort((x, y) => x.v.angleTo(p.v) - y.v.angleTo(p.v))
      .slice(0, count)
  hubs.forEach((h) => {
    nearest(hubs, h, 2).forEach((o) => link(h, o))
    nearest(nodes, h, compact ? 2 : 3).forEach((o) => link(h, o))
  })
  return { hubs, nodes, links }
}

// a link's path: a great-circle arc that lifts off the surface in the middle
function arcCurve(a, b, compact) {
  const angle = a.angleTo(b)
  const lift = 0.03 + (compact ? 0.2 : 0.34) * Math.pow(angle / Math.PI, 1.15)
  const steps = Math.max(8, Math.round(angle / (5 * D2R)))
  const pts = []
  const sinA = Math.sin(angle)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const p = a
      .clone()
      .multiplyScalar(Math.sin((1 - t) * angle) / sinA)
      .addScaledVector(b, Math.sin(t * angle) / sinA)
    pts.push(p.multiplyScalar(R * (1.012 + lift * Math.sin(Math.PI * t))))
  }
  return new THREE.CatmullRomCurve3(pts)
}

const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _up = new THREE.Vector3(0, 1, 0)
const _m = new THREE.Matrix4()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()
const _unit = new THREE.Quaternion()

// instance item standing on the surface at `v`, its +y along the normal
function standing(v, height, scale = 1) {
  _e.setFromQuaternion(_q.setFromUnitVectors(_up, v))
  const p = v.clone().multiplyScalar(R + height)
  return { position: [p.x, p.y, p.z], rotation: [_e.x, _e.y, _e.z], scale }
}

/* ── shaders ─────────────────────────────────────────────────────────────── */

// soft round lights that face the camera; one instance each, scale = diameter
const DOT_VERT = /* glsl */ `
  uniform float uLift;
  varying vec2 vUv;
  varying vec3 vTint;
  void main() {
    vUv = uv;
    vTint = vec3(1.0);
    #ifdef USE_INSTANCING_COLOR
      vTint = instanceColor;
    #endif
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float size = length(instanceMatrix[0].xyz);
    mv.xy += position.xy * size;
    mv.z += uLift;
    gl_Position = projectionMatrix * mv;
  }`
const DOT_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vTint;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - d), 2.4) * 0.8 + smoothstep(0.3, 0.0, d) * 0.5;
    gl_FragColor = vec4(uColor * vTint, a * uOpacity);
    #include <colorspace_fragment>
  }`

// links: a dim line with a comet of light running along it
const ARC_VERT = /* glsl */ `
  attribute float aPhase;
  attribute float aSpeed;
  varying float vU;
  varying float vPhase;
  varying float vSpeed;
  void main() {
    vU = uv.x;
    vPhase = aPhase;
    vSpeed = aSpeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`
const ARC_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uHot;
  uniform float uTime;
  uniform float uBase;
  varying float vU;
  varying float vPhase;
  varying float vSpeed;
  void main() {
    float head = fract(uTime * vSpeed + vPhase) * 1.7 - 0.2;
    float d = head - vU;
    float comet = d > 0.0 ? pow(max(0.0, 1.0 - d / 0.34), 2.6) : smoothstep(0.015, 0.0, -d);
    float ends = smoothstep(0.0, 0.08, vU) * smoothstep(1.0, 0.92, vU);
    float a = uBase * (0.45 + 0.55 * ends) + comet;
    gl_FragColor = vec4(mix(uColor, uHot, comet * 0.75), a);
    #include <colorspace_fragment>
  }`

// atmosphere: a Fresnel sheen on the surface and a halo that fades outward
const AIR_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`
const AIR_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uHalo;
  uniform float uEdge;
  uniform float uPower;
  uniform float uGain;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec3 n = normalize(vN);
    float d = dot(n, normalize(vV));
    float i = uHalo > 0.5 ? pow(clamp(-d / uEdge, 0.0, 1.0), uPower) : pow(1.0 - clamp(d, 0.0, 1.0), uPower);
    // brighter toward the stage's accent rim light (upper right)
    float lit = mix(0.38, 1.0, smoothstep(-0.7, 0.8, dot(n, normalize(vec3(0.72, 0.55, 0.0)))));
    gl_FragColor = vec4(uColor, i * uGain * lit);
    #include <colorspace_fragment>
  }`

function GlowDots({ items, color, opacity = 1, lift = 0.05, ref }) {
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uLift: { value: lift } }),
    [color, opacity, lift],
  )
  return (
    <Instanced items={items} ref={ref} frustumCulled={false} renderOrder={3}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial uniforms={uniforms} vertexShader={DOT_VERT} fragmentShader={DOT_FRAG} {...GLOW_BLEND} />
    </Instanced>
  )
}

function Air({ color, halo = false, scale, power, gain }) {
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uHalo: { value: halo ? 1 : 0 },
      // on the halo shell, |n·v| at the globe's silhouette
      uEdge: { value: Math.sqrt(1 - 1 / (scale * scale)) },
      uPower: { value: power },
      uGain: { value: gain },
    }),
    [color, halo, scale, power, gain],
  )
  return (
    <mesh scale={R * scale} renderOrder={halo ? -1 : 1}>
      <sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={AIR_VERT}
        fragmentShader={AIR_FRAG}
        side={halo ? THREE.BackSide : THREE.FrontSide}
        {...GLOW_BLEND}
      />
    </mesh>
  )
}

/* A thin band around the globe with one bead travelling on it. */
function Orbit({ radius, tube, tone, satellite, speed, phase = 0, compact, ...props }) {
  const a = useAccent()
  const beadColor = satellite === 'alt' ? a.altBright : a.bright
  const glow = useMemo(() => [{ position: [radius, 0, 0], scale: compact ? 0.5 : 0.36 }], [radius, compact])
  return (
    <group {...props}>
      <mesh scale={[1, 1, 2.6]}>
        <torusGeometry args={[radius, tube, 6, compact ? 96 : 160]} />
        <MetalMaterial tone={tone} roughness={0.22} envMapIntensity={1.6} />
      </mesh>
      <Spin axis="z" speed={speed} rotation={[0, 0, phase]}>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[compact ? 0.062 : 0.042, 20, 14]} />
          <MetalMaterial tone="fog" roughness={0.18} />
        </mesh>
        <mesh position={[radius, 0, 0]} scale={[1, 1, 0.5]}>
          <torusGeometry args={[compact ? 0.062 : 0.042, compact ? 0.02 : 0.013, 8, 24]} />
          <EmissiveMaterial accent={satellite === 'alt' ? 'alt' : undefined} intensity={1.5} />
        </mesh>
        <GlowDots items={glow} color={beadColor} opacity={0.75} lift={0.1} />
      </Spin>
    </group>
  )
}

export default function HeroScene({ compact = false, reduced = false }) {
  const a = useAccent()

  const world = useMemo(() => buildWorld(compact), [compact])
  const map = useDisposable(() => {
    const t = new THREE.CanvasTexture(world.canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = THREE.RepeatWrapping
    t.anisotropy = 8
    return t
  }, [world])
  const net = useMemo(() => buildNetwork(world.points, compact), [world, compact])

  const curves = useMemo(() => net.links.map((l) => arcCurve(l.a, l.b, compact)), [net, compact])
  const arcGeo = useDisposable(() => {
    const parts = curves.map((curve, i) => {
      const segs = Math.max(10, Math.round(curve.points.length * (compact ? 2 : 3.2)))
      const geo = new THREE.TubeGeometry(curve, segs, compact ? 0.013 : 0.0085, 5, false)
      const n = geo.attributes.position.count
      geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(new Float32Array(n).fill(net.links[i].phase), 1))
      geo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(new Float32Array(n).fill(net.links[i].speed), 1))
      return geo
    })
    const merged = mergeGeometries(parts)
    parts.forEach((p) => p.dispose())
    return merged
  }, [curves, net, compact])
  const arcUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(a.main) },
      uHot: { value: new THREE.Color(COLOR_HOT) },
      uTime: { value: STILL_TIME },
      uBase: { value: compact ? 0.55 : 0.5 },
    }),
    [a.main, compact],
  )

  const nodeSize = compact ? 1.9 : 1
  const pins = useMemo(() => {
    const nodeBases = net.nodes.map((n) => standing(n.v, 0.004 * nodeSize, nodeSize))
    const nodeLamps = net.nodes.map((n) => standing(n.v, 0.014 * nodeSize, nodeSize))
    const nodeGlows = net.nodes.map((n) => ({ ...standing(n.v, 0.02), scale: 0.19 * nodeSize }))
    const hubBases = net.hubs.map((h) => standing(h.v, 0.006 * nodeSize, nodeSize))
    const hubRings = net.hubs.map((h) => {
      const item = standing(h.v, 0.006 * nodeSize, nodeSize)
      return item
    })
    const hubLamps = net.hubs.map((h) => standing(h.v, 0.026 * nodeSize, nodeSize))
    const hubGlows = net.hubs.map((h) => ({ ...standing(h.v, 0.04), scale: 0.42 * (compact ? 1.5 : 1) }))
    return { nodeBases, nodeLamps, nodeGlows, hubBases, hubRings, hubLamps, hubGlows }
  }, [net, nodeSize, compact])

  // lies flat on the surface: instances stand with +y along the normal
  const hubRingGeo = useDisposable(() => new THREE.TorusGeometry(0.082, 0.006, 6, 40).rotateX(Math.PI / 2), [])

  // the lights at the head of each comet
  const heads = useRef(null)
  const headItems = useMemo(() => curves.map(() => ({ position: [0, 0, 0], scale: 0 })), [curves])
  const headSize = compact ? 0.3 : 0.17
  const placeHeads = (time) => {
    const mesh = heads.current
    if (!mesh) return
    curves.forEach((curve, i) => {
      const { phase, speed } = net.links[i]
      const u = (((time * speed + phase) % 1) + 1) % 1
      const head = u * 1.7 - 0.2
      if (head <= 0 || head >= 1) {
        _s.setScalar(0)
        _p.set(0, 0, 0)
      } else {
        curve.getPointAt(head, _p)
        // fade in and out at the ends of the link
        _s.setScalar(headSize * Math.min(1, head / 0.1, (1 - head) / 0.1))
      }
      mesh.setMatrixAt(i, _m.compose(_p, _unit, _s))
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  useLayoutEffect(() => {
    placeHeads(STILL_TIME)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curves, headSize])
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime + STILL_TIME
    arcUniforms.uTime.value = t
    placeHeads(t)
  })

  return (
    <Rig float={{ bob: 0.045, sway: 0.022, speed: 0.8 }} parallax={{ strength: 0.2, shift: 0.06 }} scale={1.07}>
      <Glow size={5} opacity={0.13} position={[0.15, 0.1, -1.6]} />
      <Air color={a.bright} halo scale={1.17} power={3.4} gain={0.62} />

      {/* the globe turns west to east about a tilted axis; North America faces
          the camera in the resting pose */}
      <Spin speed={0.055} rotation={[0.36, reduced ? -0.2 : -0.35, -0.13]}>
        <mesh>
          <sphereGeometry args={[R, compact ? 48 : 96, compact ? 32 : 64]} />
          <meshPhysicalMaterial
            color="#0a1a30"
            metalness={0.55}
            roughness={0.42}
            clearcoat={1}
            clearcoatRoughness={0.16}
            envMapIntensity={0.72}
            emissive={a.main}
            emissiveMap={map}
            emissiveIntensity={0.95}
          />
        </mesh>

        <mesh geometry={arcGeo} renderOrder={2}>
          <shaderMaterial uniforms={arcUniforms} vertexShader={ARC_VERT} fragmentShader={ARC_FRAG} {...GLOW_BLEND} />
        </mesh>
        <GlowDots items={headItems} ref={heads} color={a.bright} opacity={0.95} lift={0.04} />

        {/* nodes: a machined foot with a small lamp on it */}
        <Instanced items={pins.nodeBases}>
          <cylinderGeometry args={[0.02, 0.026, 0.012, 14]} />
          <MetalMaterial tone="dark" roughness={0.35} />
        </Instanced>
        <Instanced items={pins.nodeLamps}>
          <sphereGeometry args={[0.017, 10, 8]} />
          <EmissiveMaterial color={a.bright} intensity={1.6} />
        </Instanced>
        <GlowDots items={pins.nodeGlows} color={a.main} opacity={0.75} />

        {/* hubs: a wider foot, a ring around it and a lamp in the other brand colour */}
        <Instanced items={pins.hubBases}>
          <cylinderGeometry args={[0.04, 0.05, 0.016, 24]} />
          <MetalMaterial tone="alt" roughness={0.25} />
        </Instanced>
        <Instanced items={pins.hubRings} geometry={hubRingGeo}>
          <MetalMaterial tone="alt" roughness={0.25} />
        </Instanced>
        <Instanced items={pins.hubLamps}>
          <sphereGeometry args={[0.027, 16, 12]} />
          <EmissiveMaterial accent="alt" color={a.altBright} intensity={1.7} />
        </Instanced>
        <GlowDots items={pins.hubGlows} color={a.alt} opacity={0.8} />
      </Spin>

      <Air color={a.bright} scale={1.004} power={3.6} gain={0.66} />

      <Orbit
        radius={1.6}
        tube={compact ? 0.011 : 0.0065}
        tone="accent"
        satellite="main"
        speed={0.22}
        phase={0.6}
        compact={compact}
        rotation={[Math.PI / 2 - 0.42, 0.3, 0]}
      />
      {!compact && (
        <Orbit
          radius={1.8}
          tube={0.0036}
          tone="fog"
          satellite="alt"
          speed={-0.14}
          phase={2.4}
          compact={compact}
          rotation={[Math.PI / 2 + 0.5, -0.32, 0]}
        />
      )}
    </Rig>
  )
}
