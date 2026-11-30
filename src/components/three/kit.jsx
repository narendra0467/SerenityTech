/* Shared 3D kit: palette, materials, shapes and motion helpers for the scene
   files in ./scenes. Scenes import from here so the whole site reads as one set
   of rendered objects. Stage setup (camera, environment, lights, render loop)
   is host.jsx — nothing in here creates a canvas.

   House rules for scene files (see README "3D scenes"):
   - no network assets, no transmission, no post-processing
   - glow = <Glow> or GLOW_BLEND, never THREE.AdditiveBlending (see GLOW_BLEND)
   - animate with useSceneFrame / <Float> / <Spin> / <Parallax>, which stand
     still under reduced motion and while the placement is off screen
   - draw calls, not triangles, are what a frame costs: about 25 for a scene,
     about 20 for its compact variant — presets share materials, <Merge> welds
     still parts, <Instanced> draws repeats in one call
   - one built scene may be shown in several placements at once (host.jsx), so
     read the placement only through useStage() / useSceneFrame, never the DOM */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { StageContext } from './stage-context.js'

/* ── Palette ─────────────────────────────────────────────────────────────── */

export const COLORS = {
  harbor950: '#070e1b',
  harbor900: '#0b1626',
  harbor800: '#101d31',
  harbor700: '#17263d',
  fog100: '#e9f0f6',
  fog300: '#c2d1de',
  fog500: '#8fa5ba',
  tide300: '#7cf0dd',
  tide400: '#45d6c0',
  tide500: '#22b8a2',
  sand300: '#ecd3a4',
  sand400: '#e9c98f',
  sand500: '#cfa968', // deeper sand for metal and shadowed faces (3D only)
}

const ACCENTS = {
  tide: {
    name: 'tide',
    main: COLORS.tide400,
    bright: COLORS.tide300,
    deep: COLORS.tide500,
    alt: COLORS.sand400,
    altBright: COLORS.sand300,
    altDeep: COLORS.sand500,
  },
  sand: {
    name: 'sand',
    main: COLORS.sand400,
    bright: COLORS.sand300,
    deep: COLORS.sand500,
    alt: COLORS.tide400,
    altBright: COLORS.tide300,
    altDeep: COLORS.tide500,
  },
}

/* The colour set for a placement's accent: { name, main, bright, deep, alt,
   altBright, altDeep }. `alt*` is the other brand colour (sand on a tide
   placement and the reverse). */
export function accentOf(accent = 'tide') {
  return ACCENTS[accent] ?? ACCENTS.tide
}

/* ── Stage hooks ─────────────────────────────────────────────────────────── */

const IDLE_INPUT = { px: 0, py: 0, scroll: 0 }

/* What the current placement looks like: { accent, compact, reduced, input }.
   `input` is a live object — read it inside useSceneFrame, do not destructure
   it at render time: { px, py } pointer offset from the placement's centre
   (-1..1, +x right, +y up; 0,0 on touch) and { scroll } the placement's
   position in the viewport (-1 = top edge, 0 = centre, 1 = bottom edge). */
export function useStage() {
  const stage = useContext(StageContext)
  return {
    accent: stage?.accent ?? 'tide',
    compact: stage?.compact ?? false,
    reduced: stage?.reduced ?? false,
    input: stage?.view?.input ?? IDLE_INPUT,
  }
}

/* accentOf() for the placement's accent. Pass 'tide' / 'sand' to force one, or
   'alt' for the opposite of the placement's accent. */
export function useAccent(accent) {
  const stage = useContext(StageContext)
  const own = stage?.accent ?? 'tide'
  if (accent === 'alt') return accentOf(own === 'sand' ? 'tide' : 'sand')
  return accentOf(accent ?? own)
}

/* useFrame for scenes. The callback gets (state, delta, input) and is NOT
   called under reduced motion or while the placement is off screen, so a scene
   needs no checks of its own. `state.clock.elapsedTime` is stage time in
   seconds (it pauses with the stage); `delta` is capped at 50 ms. */
export function useSceneFrame(callback) {
  const stage = useContext(StageContext)
  const cb = useRef(callback)
  cb.current = callback
  useFrame((state, delta) => {
    if (stage) {
      if (stage.reduced || !stage.view.visible) return
      cb.current(state, delta, stage.view.input)
    } else {
      cb.current(state, delta, IDLE_INPUT)
    }
  })
}

/* Frame-rate independent easing toward a target: damp(current, target, lambda, delta). */
export const damp = THREE.MathUtils.damp

/* For anything you build with `new` and hand over as a prop — a geometry, a
   material, a texture:
     const geo = useDisposable(() => new THREE.TubeGeometry(curve, 64, 0.05, 12), [curve])
     <mesh geometry={geo}>…</mesh>
   react-three-fiber frees what is written as JSX (<boxGeometry />, <meshStandardMaterial />)
   but not objects passed in as props; this hook frees them when the inputs
   change and when the scene leaves the page. The factory may return null
   (a part that only one variant of the scene has). */
export function useDisposable(factory, deps) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const object = useMemo(factory, deps)
  useEffect(() => () => object?.dispose?.(), [object])
  return object
}

/* ── Materials ───────────────────────────────────────────────────────────────
   Use as the material child of a mesh: <mesh><sphereGeometry /><BodyMaterial /></mesh>.
   Every preset takes any three.js material prop as an override. The same
   values are exported as plain objects in MATERIALS. Meshes of one placement
   that use the same preset with the same props share one material (see
   PresetMaterial below) — so do not change a preset's material through a mesh
   (mesh.material.opacity = …); give the preset a `ref` and change that. */

/* Glass without transmission: the surface turns more opaque where it faces
   away from the viewer (Fresnel) and wherever it is bright, so reflections and
   highlights stay crisp while the middle of the pane stays see-through. */
function glassShader(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    float kitFresnel = pow( 1.0 - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0.0, 1.0 ), 3.0 );
    float kitShine = max( max( outgoingLight.r, outgoingLight.g ), outgoingLight.b );
    diffuseColor.a = clamp( diffuseColor.a + kitFresnel * 0.4 + smoothstep( 0.45, 2.0, kitShine ) * 0.6, 0.0, 1.0 );
    #include <opaque_fragment>`,
  )
}

export const MATERIALS = {
  // opaque dark shell with a clear-coat: the default "product body"
  body: {
    color: '#1b3352',
    metalness: 0.4,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.35,
  },
  // see-through dark glass (no transmission: tinted, clear-coated, reflective)
  glass: {
    color: '#1c3a5a',
    transparent: true,
    opacity: 0.38,
    metalness: 0.25,
    roughness: 0.04,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.2,
    depthWrite: false,
    onBeforeCompile: glassShader,
  },
  metal: {
    color: '#9db0c4',
    metalness: 1,
    roughness: 0.3,
    envMapIntensity: 1.25,
  },
  matte: {
    color: COLORS.harbor700,
    metalness: 0.08,
    roughness: 0.8,
    envMapIntensity: 0.7,
  },
}

/* One material per look, not per mesh. A draw call costs most when its
   material differs from the previous one (three.js then uploads every uniform
   again: lights, environment, the whole physical-material set), and it sorts
   solid meshes by material. So each placement keeps a small cache: two meshes
   in it that ask for the same preset with the same props get the SAME
   THREE material, and their draws become cheap neighbours.

   A mesh gets a material of its own when it passes a `ref` (the scene animates
   that material), a prop that is not a plain value (a texture, an array), or
   sits inside <Instanced> (already a single draw call, with its own shader
   variant). The cache lives on the placement (stage.materials) and the host
   frees it when the placement goes away. */
const MATERIAL_TAGS = {
  physical: ['meshPhysicalMaterial', THREE.MeshPhysicalMaterial],
  standard: ['meshStandardMaterial', THREE.MeshStandardMaterial],
}
const InstancedContext = createContext(false)

function sharedKey(kind, props) {
  let key = kind
  for (const name of Object.keys(props).sort()) {
    const value = props[name]
    if (value === undefined) continue
    const type = typeof value
    if (type === 'number' || type === 'boolean' || type === 'string') key += `|${name}=${value}`
    else if (value?.isColor) key += `|${name}=#${value.getHexString()}`
    else return null
  }
  return key
}

function PresetMaterial({ kind, type, base, props }) {
  const stage = useContext(StageContext)
  const instanced = useContext(InstancedContext)
  const [Tag, Ctor] = MATERIAL_TAGS[type]
  const cache = stage?.materials
  const key = cache && !instanced ? sharedKey(`${kind}/${type}`, props) : null
  if (key === null) return <Tag {...base} {...props} />
  let material = cache.get(key)
  if (!material) {
    material = new Ctor()
    material.userData.shared = true // <Merge> only touches these
    const values = { ...base, ...props }
    for (const name in values) {
      const value = values[name]
      if (value === undefined) continue
      if (material[name]?.isColor) material[name].set(value)
      else material[name] = value
    }
    cache.set(key, material)
  }
  return <primitive object={material} attach="material" />
}

/* Dark glossy shell. `tone`: 'harbor' (default) | 'deep' (near-black) | 'accent'
   (lacquer in the accent colour). */
export function BodyMaterial({ tone = 'harbor', ...props }) {
  const a = useAccent()
  const color = tone === 'deep' ? '#0f1f36' : tone === 'accent' ? a.deep : MATERIALS.body.color
  return <PresetMaterial kind="body" type="physical" base={MATERIALS.body} props={{ color, ...props }} />
}

/* Dark glass. `tint`: any colour, or 'accent' for accent-tinted glass. Meshes
   using it should not be huge and overlapping — it does not write depth. For a
   solid glass block put an opaque or emissive core inside it. */
export function GlassMaterial({ tint, ...props }) {
  const a = useAccent()
  const color = tint === 'accent' ? a.deep : (tint ?? MATERIALS.glass.color)
  return <PresetMaterial kind="glass" type="physical" base={MATERIALS.glass} props={{ color, ...props }} />
}

const METAL_TONES = { steel: '#9db0c4', dark: '#3a4d68', fog: COLORS.fog100 }
const BRUSHED = { ...MATERIALS.metal, roughness: 0.42, anisotropy: 0.75 }

/* Polished / brushed metal. `tone`: 'steel' (default) | 'dark' (gunmetal) | 'fog'
   | 'accent' | 'alt' | 'tide' | 'sand'. `brushed` adds an anisotropic sheen
   (costlier shader — use on a few hero parts, not on instanced detail). */
export function MetalMaterial({ tone = 'steel', brushed = false, ...props }) {
  const a = useAccent()
  const color =
    tone === 'accent'
      ? a.main
      : tone === 'alt'
        ? a.alt
        : tone === 'tide'
          ? COLORS.tide400
          : tone === 'sand'
            ? COLORS.sand400
            : (METAL_TONES[tone] ?? METAL_TONES.steel)
  if (!brushed) {
    return <PresetMaterial kind="metal" type="standard" base={MATERIALS.metal} props={{ color, ...props }} />
  }
  return <PresetMaterial kind="brushed" type="physical" base={BRUSHED} props={{ color, ...props }} />
}

/* Soft-touch matte harbor surface: bases, backplates, recessed parts. */
export function MatteMaterial(props) {
  return <PresetMaterial kind="matte" type="standard" base={MATERIALS.matte} props={props} />
}

const EMISSIVE = { color: '#000000', roughness: 0.5, metalness: 0, toneMapped: false }

/* Self-lit accent: LEDs, light strips, indicator dots, glowing cores. Colour
   follows the placement's accent; `accent="alt"` uses the other brand colour.
   Not tone-mapped, so at `intensity` 1 it is the exact brand colour and above
   1 it burns toward white. */
export function EmissiveMaterial({ accent, color, intensity = 1.25, ...props }) {
  const a = useAccent(accent)
  return (
    <PresetMaterial
      kind="emissive"
      type="standard"
      base={EMISSIVE}
      props={{ emissive: color ?? a.main, emissiveIntensity: intensity, ...props }}
    />
  )
}

/* A look that no preset covers, cached and shared like the presets (and so
   welded by <Merge>): <PhysicalMaterial color="…" roughness={0.2} clearcoat={1} />.
   Write a plain <meshPhysicalMaterial /> only for a material the scene animates. */
const BLANK = {}
export function PhysicalMaterial(props) {
  return <PresetMaterial kind="custom" type="physical" base={BLANK} props={props} />
}
export function StandardMaterial(props) {
  return <PresetMaterial kind="custom" type="standard" base={BLANK} props={props} />
}

/* Blend settings for anything that should ADD light (glows, beams, sparks):
   spread onto a material — <meshBasicMaterial {...GLOW_BLEND} color=… opacity=… />.
   Do not use THREE.AdditiveBlending: the stage is drawn on a transparent
   background and copied into the page, and plain additive blending leaves
   colour without alpha there, which browsers clip to a dull smear. */
export const GLOW_BLEND = {
  transparent: true,
  depthWrite: false,
  toneMapped: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneFactor,
}

let glowTexture = null
function getGlowTexture() {
  if (glowTexture) return glowTexture
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.18, 'rgba(255,255,255,0.62)')
  grad.addColorStop(0.45, 'rgba(255,255,255,0.2)')
  grad.addColorStop(0.75, 'rgba(255,255,255,0.05)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  glowTexture = new THREE.CanvasTexture(canvas)
  glowTexture.colorSpace = THREE.SRGBColorSpace
  return glowTexture
}

/* Fake bloom: a soft round glow that always faces the camera. Put it at (or
   just behind) whatever should glow. `size` is its diameter in world units;
   objects in front of it hide it. */
export function Glow({ accent, color, size = 2, opacity = 0.5, ...props }) {
  const a = useAccent(accent)
  return (
    <sprite scale={[size, size, 1]} renderOrder={-1} {...props}>
      <spriteMaterial map={getGlowTexture()} color={color ?? a.main} opacity={opacity} {...GLOW_BLEND} />
    </sprite>
  )
}

/* Extra accent-coloured light inside a scene (the stage already has key, fill
   and two rim lights). A point light: keep it to one or two per scene. */
export function AccentLight({ accent, color, intensity = 6, distance = 6, ...props }) {
  const a = useAccent(accent)
  return <pointLight color={color ?? a.bright} intensity={intensity} distance={distance} decay={2} {...props} />
}

/* ── Shapes ──────────────────────────────────────────────────────────────── */

/* Box with every edge rounded. <RoundedBox args={[w, h, d]} radius={0.1}>
   material </RoundedBox>. Takes any mesh prop (position, rotation, …). */
export function RoundedBox({ args = [1, 1, 1], radius = 0.08, smoothness = 4, children, ...props }) {
  const [w, h, d] = args
  const geometry = useDisposable(
    () => new RoundedBoxGeometry(w, h, d, smoothness, Math.min(radius, Math.min(w, h, d) / 2 - 1e-3)),
    [w, h, d, radius, smoothness],
  )
  return (
    <mesh geometry={geometry} {...props}>
      {children}
    </mesh>
  )
}

/* A flat outline with rounded corners (centred on 0,0), for extrusions. */
export function roundedRectShape(width, height, radius) {
  const w = width / 2
  const h = height / 2
  const r = Math.max(0, Math.min(radius, w, h))
  const shape = new THREE.Shape()
  shape.moveTo(-w + r, -h)
  shape.lineTo(w - r, -h)
  shape.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false)
  shape.lineTo(w, h - r)
  shape.absarc(w - r, h - r, r, 0, Math.PI / 2, false)
  shape.lineTo(-w + r, h)
  shape.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false)
  shape.lineTo(-w, -h + r)
  shape.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5, false)
  return shape
}

/* A plate: rounded-rectangle face in XY, thickness along Z, with a machined
   bevel on the front and back edges — cards, tiles, screens, coins of any
   outline. <Slab size={[w, h, depth]} radius={0.2} bevel={0.03}>material</Slab>.
   Pass `shape` (a THREE.Shape) to extrude a custom outline instead. */
export function Slab({ size = [2, 1.2, 0.16], radius = 0.16, bevel = 0.03, shape, children, ...props }) {
  const [w, h, d] = size
  const geometry = useDisposable(() => {
    const b = Math.min(bevel, d / 2 - 1e-3)
    const outline = shape ?? roundedRectShape(w - 2 * b, h - 2 * b, Math.max(0, radius - b))
    const geo = new THREE.ExtrudeGeometry(outline, {
      depth: d - 2 * b,
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 3,
      curveSegments: 10,
    })
    geo.center()
    return geo
  }, [w, h, d, radius, bevel, shape])
  return (
    <mesh geometry={geometry} {...props}>
      {children}
    </mesh>
  )
}

/* A disc with rounded rims (lathe-turned), axis along Y: pads, platforms,
   database discs, knobs. <Puck radius={0.3} height={0.12} bevel={0.025}>material</Puck>. */
export function Puck({ radius = 0.3, height = 0.12, bevel = 0.025, segments = 48, children, ...props }) {
  const geometry = useDisposable(() => {
    const h = height / 2
    const b = Math.min(bevel, h - 1e-3, radius / 2)
    const pts = [new THREE.Vector2(0, -h), new THREE.Vector2(radius - b - 0.002, -h)]
    for (let i = 0; i <= 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * (Math.PI / 2)
      pts.push(new THREE.Vector2(radius - b + Math.cos(a) * b, -h + b + Math.sin(a) * b))
    }
    for (let i = 0; i <= 5; i++) {
      const a = (i / 5) * (Math.PI / 2)
      pts.push(new THREE.Vector2(radius - b + Math.cos(a) * b, h - b + Math.sin(a) * b))
    }
    pts.push(new THREE.Vector2(radius - b - 0.002, h), new THREE.Vector2(0, h))
    return new THREE.LatheGeometry(pts, segments)
  }, [radius, height, bevel, segments])
  return (
    <mesh geometry={geometry} {...props}>
      {children}
    </mesh>
  )
}

const _obj = new THREE.Object3D()
const _color = new THREE.Color()

/* Many copies of one shape in a single draw call.
     <Instanced items={[{ position: [x, y, z], rotation?: [x, y, z], scale?: 1 | [x, y, z], color?: '#…' }, …]}>
       <sphereGeometry args={[0.05, 12, 12]} />
       <EmissiveMaterial />
     </Instanced>
   Keep `items` stable (useMemo) — the instances are rewritten when it changes.
   The ref (`ref` prop) is the THREE.InstancedMesh if you animate instances. */
export function Instanced({ items, children, ref, ...props }) {
  const local = useRef(null)
  const mesh = ref ?? local
  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    items.forEach((item, i) => {
      _obj.position.set(...(item.position ?? [0, 0, 0]))
      _obj.rotation.set(...(item.rotation ?? [0, 0, 0]))
      const s = item.scale ?? 1
      if (Array.isArray(s)) _obj.scale.set(...s)
      else _obj.scale.setScalar(s)
      _obj.updateMatrix()
      m.setMatrixAt(i, _obj.matrix)
      if (item.color) m.setColorAt(i, _color.set(item.color))
    })
    m.count = items.length
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
  }, [items, mesh])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} {...props}>
      <InstancedContext.Provider value={true}>{children}</InstancedContext.Provider>
    </instancedMesh>
  )
}

/* Fewer draw calls. What a frame costs is mostly the NUMBER of things drawn,
   not their triangles, so wrap the parts of a scene that are built from many
   meshes in <Merge>: after they are built, all meshes inside it that share a
   preset material (see PresetMaterial) are welded into one mesh per material.
   Nothing changes on screen.

     <Merge>
       <Tier /> <Tier /> <Tier />            still parts: welded
       <group ref={cloud} userData={MOVING}> a part the scene animates: mark it —
         …                                   it is welded on its own and moves as one
       </group>
     </Merge>

   Rules: anything the scene moves by itself (a ref whose position / rotation /
   scale changes) must carry userData={MOVING}, or it will be frozen where it
   was built — in development a warning names the mesh. Left alone: glass and
   other see-through materials (they are sorted by depth, one by one), meshes
   with a material of their own, <Instanced>, sprites. */
export const MOVING = { moving: true }

const _merge = new THREE.Matrix4()

function weldable(mesh, body) {
  const material = mesh.material
  return (
    mesh.isMesh &&
    !mesh.isInstancedMesh &&
    mesh !== body &&
    !mesh.userData.welded &&
    mesh.children.length === 0 &&
    !!material?.userData?.shared &&
    !material.transparent &&
    !!mesh.geometry?.attributes?.position
  )
}

// the mesh's geometry in the coordinates of `body`: position + normal, no index
function weldPart(mesh, body) {
  const source = mesh.geometry
  const geo = source.index ? source.toNonIndexed() : source.clone()
  geo.clearGroups()
  geo.morphAttributes = {}
  for (const name of Object.keys(geo.attributes)) {
    if (name !== 'position' && name !== 'normal') geo.deleteAttribute(name)
  }
  if (!geo.attributes.normal) geo.computeVertexNormals()
  _merge.copy(body.matrixWorld).invert().multiply(mesh.matrixWorld)
  geo.applyMatrix4(_merge)
  if (_merge.determinant() < 0) {
    // mirrored: turn every triangle round so it still faces outward
    for (const attribute of [geo.attributes.position, geo.attributes.normal]) {
      const a = attribute.array
      for (let i = 0; i < a.length; i += 9) {
        for (let k = 3; k < 6; k++) [a[i + k], a[i + k + 3]] = [a[i + k + 3], a[i + k]]
      }
    }
  }
  return geo
}

export function Merge({ children, ...props }) {
  const root = useRef(null)
  // no dependency list: the scene re-renders only when its props change, and
  // then everything inside may have been rebuilt
  useLayoutEffect(() => {
    const top = root.current
    top.updateWorldMatrix(true, true)
    const bodies = new Map() // body → Map(material → meshes)
    const visit = (object, body) => {
      if (object !== top && object.userData.moving) body = object
      if (weldable(object, body)) {
        let byMaterial = bodies.get(body)
        if (!byMaterial) bodies.set(body, (byMaterial = new Map()))
        const list = byMaterial.get(object.material)
        if (list) list.push(object)
        else byMaterial.set(object.material, [object])
      }
      for (const child of object.children) visit(child, body)
    }
    visit(top, top)

    const welded = []
    for (const [body, byMaterial] of bodies) {
      for (const [material, meshes] of byMaterial) {
        if (meshes.length < 2) continue
        const parts = meshes.map((mesh) => weldPart(mesh, body))
        const geometry = mergeGeometries(parts)
        parts.forEach((part) => part.dispose())
        if (!geometry) continue
        const mesh = new THREE.Mesh(geometry, material)
        mesh.userData.welded = true
        body.add(mesh)
        meshes.forEach((m) => (m.visible = false))
        welded.push({ body, mesh, meshes })
      }
    }

    let check = 0
    if (import.meta.env.DEV && welded.length) {
      // a welded mesh that moves afterwards was animated without MOVING
      const local = (mesh, body) => _merge.copy(body.matrixWorld).invert().multiply(mesh.matrixWorld).toArray()
      const before = welded.flatMap(({ body, meshes }) => meshes.map((mesh) => [mesh, body, local(mesh, body)]))
      check = setTimeout(() => {
        top.updateWorldMatrix(true, true)
        for (const [mesh, body, was] of before) {
          const now = local(mesh, body)
          if (now.some((v, i) => Math.abs(v - was[i]) > 1e-4)) {
            console.warn('[kit] <Merge>: a welded mesh has moved — give the group that moves it userData={MOVING}', mesh)
            break
          }
        }
      }, 2500)
    }

    return () => {
      clearTimeout(check)
      for (const { body, mesh, meshes } of welded) {
        body.remove(mesh)
        mesh.geometry.dispose()
        meshes.forEach((m) => (m.visible = true))
      }
    }
  })
  return (
    <group ref={root} {...props}>
      {children}
    </group>
  )
}

/* ── Motion ──────────────────────────────────────────────────────────────────
   All of these hold their resting pose under reduced motion. Outer props
   (position, rotation, scale) place the group; the motion happens inside it. */

/* Gentle idle bob and sway. `speed` multiplies time, `bob` is the vertical
   travel, `sway` the tilt in radians, `phase` offsets copies from each other. */
export function Float({ speed = 1, bob = 0.07, sway = 0.05, phase = 0, children, ...props }) {
  const inner = useRef(null)
  useSceneFrame((state) => {
    const t = state.clock.elapsedTime * speed + phase
    const g = inner.current
    g.position.y = Math.sin(t * 0.9) * bob
    g.rotation.x = Math.sin(t * 0.7) * sway
    g.rotation.z = Math.cos(t * 0.55) * sway * 0.7
  })
  return (
    <group {...props}>
      <group ref={inner}>{children}</group>
    </group>
  )
}

/* Constant rotation about one axis, in radians per second. */
export function Spin({ speed = 0.2, axis = 'y', children, ...props }) {
  const inner = useRef(null)
  useSceneFrame((_, delta) => {
    inner.current.rotation[axis] += delta * speed
  })
  return (
    <group {...props}>
      <group ref={inner}>{children}</group>
    </group>
  )
}

/* Leans the content toward the pointer and tips it slightly as the placement
   travels through the viewport (that part also works on touch screens).
   `strength` = max lean in radians, `shift` = max slide in world units,
   `scroll` = tilt across a full scroll pass, `damping` = how quickly it follows. */
export function Parallax({ strength = 0.28, shift = 0.08, scroll = 0.16, damping = 3.5, children, ...props }) {
  const inner = useRef(null)
  useSceneFrame((_, delta, input) => {
    const g = inner.current
    g.rotation.y = damp(g.rotation.y, input.px * strength, damping, delta)
    g.rotation.x = damp(g.rotation.x, -input.py * strength * 0.7 + input.scroll * scroll, damping, delta)
    g.position.x = damp(g.position.x, input.px * shift, damping, delta)
    g.position.y = damp(g.position.y, input.py * shift, damping, delta)
  })
  return (
    <group {...props}>
      <group ref={inner}>{children}</group>
    </group>
  )
}

/* The usual wrapper for a whole scene: pointer parallax + idle float in one.
   <Rig> … </Rig>. `float` / `parallax` take the props of <Float> / <Parallax>,
   or false to switch one off. */
export function Rig({ float, parallax, children, ...props }) {
  const floated = float === false ? children : <Float {...float}>{children}</Float>
  if (parallax === false) return <group {...props}>{floated}</group>
  return (
    <Parallax {...parallax} {...props}>
      {floated}
    </Parallax>
  )
}
