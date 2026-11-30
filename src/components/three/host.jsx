/* The heavy half of the 3D stage (see stage.js). Loaded on demand, once.

   ONE WebGL context for the whole site: a single off-DOM WebGL canvas and one
   react-three-fiber root. Every <Scene3D> on the page is a "view" with its own
   THREE.Scene + camera (an R3F portal). Each frame the host renders every
   visible view into the corner of the WebGL canvas and copies that rectangle
   into the view's own 2D <canvas> in the page.

   Placements that show the same thing (same scene, accent, compact, reduced,
   and the same shape of box) share ONE built scene: the first of them owns it (its portal builds the
   objects), the others only bring a camera of their own. So a page can repeat
   an object in many cards and pay for building it once.

   Stage contract for scene files (./scenes): perspective camera at [0, 0, 6],
   fov 35° across the placement box's shorter side, looking at the origin; a
   code-built studio environment for reflections; soft key light, hemisphere
   fill and two rim lights in the brand colours; ACES tone mapping. */
import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useSyncExternalStore } from 'react'
import * as THREE from 'three'
import { advance, createPortal, createRoot, extend, useFrame, useThree } from '@react-three/fiber'
import { StageContext } from './stage-context.js'
import { sceneFor } from './scenes/index.js'
import { COLORS, accentOf } from './kit.jsx'

// <Canvas> registers three's classes as JSX elements; a bare createRoot() does not
extend(THREE)

const FOV = 35
const CAMERA_Z = 6
const HALF_TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
const GL_STEP = 128 // the WebGL canvas grows in steps, never shrinks
const GL_MAX = 2048
const EXPOSURE = 1.1

/* Frame pacing. Large views are painted every frame, smaller ones every second
   and the smallest every fourth (see SMALL_EDGE / TINY_EDGE in stage.js): their
   motion is slow and covers few pixels, and a card grid shows six of them at
   once. On a device that cannot keep up (see pace() in createHost) every view
   is painted half as often again.
   Scene motion is time-based, so a view that is painted less often simply
   updates less often. */
const SLOW_FRAME_MS = 25 // average time between frames above this (under 40 fps) …
const SLOW_WORK_MS = 6 // … while the stage's own work per frame is above this = cannot keep up
const FAST_FRAME_MS = 20
const SLOW_FRAMES = 36 // how long it has to stay slow before the stage backs off
const RECOVER_FRAMES = 300 // how long it has to stay fast before full rate is tried again
const RECOVER_FRAMES_MAX = 4800

/* ── Environment (reflections) ───────────────────────────────────────────────
   A small photo studio built from code and baked into a PMREM cube map, once
   per accent — no HDRI download. A dark harbor dome that is a little lighter overhead, large
   soft-edged softboxes above and front-left, a tall accent strip behind the
   subject for the rim, a counter-colour strip on the other side, an accent
   underglow and one small hot panel for crisp glints on clear-coat. */
let softPanelTexture = null
function getSoftPanelTexture() {
  if (softPanelTexture) return softPanelTexture
  const n = 64
  const data = new Uint8Array(n * n * 4)
  const edge = (t) => THREE.MathUtils.smoothstep(Math.min(t, 1 - t), 0, 0.3)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = Math.round(255 * edge((x + 0.5) / n) * edge((y + 0.5) / n))
      data.set([v, v, v, 255], (y * n + x) * 4)
    }
  }
  softPanelTexture = new THREE.DataTexture(data, n, n)
  softPanelTexture.magFilter = THREE.LinearFilter
  softPanelTexture.minFilter = THREE.LinearFilter
  softPanelTexture.needsUpdate = true
  return softPanelTexture
}

function createStudio(renderer) {
  const scene = new THREE.Scene()
  const disposables = []
  const add = (geometry, material, place) => {
    const mesh = new THREE.Mesh(geometry, material)
    place?.(mesh)
    scene.add(mesh)
    disposables.push(geometry, material)
    return mesh
  }

  // dome: vertical gradient, so nothing reflects pure black
  const dome = new THREE.SphereGeometry(40, 32, 16)
  const top = new THREE.Color('#22395a').multiplyScalar(0.85)
  const horizon = new THREE.Color('#0f1d31').multiplyScalar(0.7)
  const floor = new THREE.Color('#04080f')
  const colors = []
  const c = new THREE.Color()
  const pos = dome.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) / 40
    if (t >= 0) c.copy(horizon).lerp(top, Math.pow(t, 0.8))
    else c.copy(horizon).lerp(floor, Math.pow(-t, 0.6))
    colors.push(c.r, c.g, c.b)
  }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  add(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }))

  const panel = (color, power, w, h, position) =>
    add(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        map: getSoftPanelTexture(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      (mesh) => {
        mesh.position.set(...position)
        mesh.lookAt(0, 0, 0)
      },
    )
  panel(COLORS.fog100, 2.6, 13, 9, [0, 11, -1]) // overhead softbox: gradients on top faces
  panel(COLORS.fog100, 3.8, 8, 11, [-11, 4, 7]) // key softbox, front left
  panel(COLORS.fog300, 1.15, 24, 18, [1, 1, 14]) // weak front fill: faces toward the camera stay readable
  // the three panels that carry the accent; coloured per bake
  const rim = panel('#000000', 1, 3.5, 14, [11, 2, -6]) // accent rim strip, back right
  const counter = panel('#000000', 1, 3, 11, [-11, -1, -8]) // counter-colour strip, back left
  const underglow = panel('#000000', 1, 12, 12, [0, -11, 0]) // accent underglow
  panel('#ffffff', 22, 2, 2, [6, 8, 8]) // small hot panel: crisp glints

  // one generator for both accents: its blur shader is compiled once
  const pmrem = new THREE.PMREMGenerator(renderer)
  return {
    bake(accent) {
      const a = accentOf(accent)
      rim.material.color.set(a.bright).multiplyScalar(10)
      counter.material.color.set(a.altBright).multiplyScalar(5.5)
      underglow.material.color.set(a.main).multiplyScalar(1.8)
      return pmrem.fromScene(scene, 0.035)
    },
    dispose() {
      pmrem.dispose()
      disposables.forEach((d) => d.dispose())
    },
  }
}

const ENV_KEYS = ['tide', 'sand']
const envKey = (accent) => (accent === 'sand' ? 'sand' : 'tide')

function StageLights({ accent }) {
  const a = accentOf(accent)
  return (
    <>
      <hemisphereLight args={[COLORS.fog100, COLORS.harbor800, 0.9]} />
      <directionalLight position={[-3.5, 4.5, 5]} intensity={2.3} color={COLORS.fog100} />
      <directionalLight position={[4.5, 2.4, -3.5]} intensity={3.4} color={a.bright} />
      <directionalLight position={[-4.5, -1.6, -3]} intensity={1.5} color={a.altBright} />
    </>
  )
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    this.props.onError?.(error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/* Above every view. An error that gets past a view's own boundary (one thrown
   while a scene is being removed, say) would otherwise take the whole R3F root
   down for the rest of the visit; here the views are rebuilt instead. After a
   few such rebuilds the stage gives up and every placement shows its glow. */
const MAX_REBUILDS = 6
class StageBoundary extends Component {
  state = { broken: false, generation: 0 }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  componentDidCatch(error) {
    if (import.meta.env.DEV) console.warn('[Scene3D] stage rebuilt after an error:', error)
    this.setState((state) => ({ broken: false, generation: state.generation + 1 }))
  }
  render() {
    const { broken, generation } = this.state
    if (broken) return null
    return <StageViews key={generation} host={this.props.host} failed={generation > MAX_REBUILDS} />
  }
}

// Mirrors the view's pointer offset into R3F's state.pointer for this portal.
function PointerBridge({ view }) {
  const pointer = useThree((s) => s.pointer)
  useFrame(() => pointer.set(view.input.px, view.input.py))
  return null
}

// Sits beside the scene inside <Suspense>: its effect runs once the scene's
// chunk has loaded and its objects exist.
function Committed({ host, view, token }) {
  useLayoutEffect(() => {
    host.committed(view)
  }, [host, view, token])
  return null
}

function ViewContents({ host, entry }) {
  const { view, scene, accent, compact, reduced } = entry
  const Scene = useMemo(() => sceneFor(scene), [scene])
  // What the kit reads through StageContext. `view` is not the placement itself
  // but the scene's stand-in for all placements that share it ({ visible,
  // input }, see stageFor); `materials` is the scene's cache of shared
  // materials (kit.jsx, PresetMaterial).
  const stage = useMemo(
    () => ({
      view: host.stageFor(view),
      scene,
      accent,
      compact,
      reduced,
      materials: new Map(),
      fail: (error) => host.fail(view, error),
    }),
    [host, view, scene, accent, compact, reduced],
  )
  useLayoutEffect(() => {
    host.stats.builds++
  }, [host, stage])
  useEffect(
    () => () => {
      // the cached materials are handed to meshes as ready-made objects, which
      // react-three-fiber does not free
      for (const material of stage.materials.values()) material.dispose()
      stage.materials.clear()
    },
    [stage],
  )
  useLayoutEffect(() => {
    if (!Scene) host.fail(view, new Error(`Unknown scene "${scene}"`))
  }, [Scene, host, view, scene])
  if (!Scene) return null
  return (
    <StageContext.Provider value={stage}>
      {/* a scene that throws (or whose chunk fails to load) takes only its own placement down */}
      <SceneBoundary key={scene} onError={(error) => host.fail(view, error)}>
        <StageLights accent={accent} />
        <PointerBridge view={stage.view} />
        <Suspense fallback={null}>
          <Scene accent={accent} compact={compact} reduced={reduced} />
          <Committed host={host} view={view} token={`${scene}|${accent}|${compact}|${reduced}`} />
        </Suspense>
      </SceneBoundary>
    </StageContext.Provider>
  )
}

function ViewPortal({ host, entry }) {
  const three = host.objectsFor(entry.view, entry.accent)
  return createPortal(<ViewContents host={host} entry={entry} />, three.scene, { camera: three.camera })
}

function StageViews({ host, failed }) {
  const entries = useSyncExternalStore(host.subscribe, host.getSnapshot)
  useLayoutEffect(() => {
    if (failed) host.failAll()
  }, [host, failed])
  if (failed) return null
  return entries.map((entry) => <ViewPortal key={entry.view.id} host={host} entry={entry} />)
}

function HostRoot({ host }) {
  // priority 1: runs after every scene's own useFrame and replaces R3F's default render
  useFrame(() => host.renderAll(), 1)
  return <StageBoundary host={host} />
}

export function createHost(stage) {
  const { views, setStatus, measure } = stage
  const glCanvas = document.createElement('canvas')
  // throws when no WebGL 2 context can be had: stage.js falls back to CSS
  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    alpha: true,
    antialias: true,
    powerPreference: 'default',
  })
  let glW = 512
  let glH = 512
  renderer.setPixelRatio(1)
  renderer.setSize(glW, glH, false)
  renderer.setClearColor(0x000000, 0)

  const root = createRoot(glCanvas)
  root.configure({
    gl: renderer,
    size: { width: glW, height: glH, top: 0, left: 0 },
    dpr: 1,
    frameloop: 'never',
    camera: { position: [0, 0, CAMERA_Z], fov: FOV },
  })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = EXPOSURE
  renderer.outputColorSpace = THREE.SRGBColorSpace

  // view.id → { scene, camera, owner, key, stage, accent, aspect, bleed }
  // `owner` is the view whose portal fills `scene`: the view itself, or the
  // one it shares the scene with. `stage` is what an owned scene's kit hooks see.
  const objects = new Map()
  let envs = {} // accent → PMREM render target
  const listeners = new Set()
  let snapshot = []
  let lost = false
  let destroyed = false
  let raf = 0
  let lastNow = 0
  let time = 0
  const pointer = { x: 0, y: 0, active: false }
  const stats = { frames: 0, paints: 0, builds: 0, stride: 1 } // read by the dev handle window.__stage
  let stride = 1 // 1 = every view every frame, 2 = every view every second frame
  let frameMs = 1000 / 60 // running averages
  let workMs = 0
  let slowRun = 0
  let fastRun = 0
  let patience = RECOVER_FRAMES
  let probation = 0
  let geometryStale = true // view rectangles need reading again
  let geometryAt = 0

  let studio = null // the environment studio, kept until both accents are baked
  let cancelBake = null // the bake that is scheduled, if any
  let bakeUrgent = false

  /* Baking an environment blocks the main thread for a moment (the first one
     also compiles the blur shader), so it never happens inside a React render
     or in the task that evaluated this chunk. The accent a mounted placement
     is waiting for gets a task of its own right away — host.sync() keeps that
     placement out of the React tree until then; the other accent is baked
     when the browser is idle, so a page that mixes both never pays for it in
     the middle of a scroll. */
  function bake(key) {
    if (envs[key] || lost || destroyed) return
    try {
      studio ??= createStudio(renderer)
      envs[key] = studio.bake(key)
    } catch (error) {
      if (import.meta.env.DEV) console.warn('[Scene3D] environment bake failed:', error)
      return
    }
    if (ENV_KEYS.every((k) => envs[k])) {
      studio.dispose()
      studio = null
    }
    for (const three of objects.values()) {
      if (envKey(three.accent) === key) three.scene.environment = envs[key].texture
    }
  }

  function scheduleBakes() {
    if (lost || destroyed) return
    let wanted = null
    for (const view of views.values()) {
      if (view.near && view.status !== 'failed' && !envs[envKey(view.accent)]) {
        wanted = envKey(view.accent)
        break
      }
    }
    const key = wanted ?? ENV_KEYS.find((k) => !envs[k])
    if (!key) return
    if (cancelBake) {
      if (bakeUrgent || !wanted) return
      cancelBake() // an idle bake was pending, but now a placement is waiting
    }
    const run = () => {
      cancelBake = null
      bake(key)
      host.sync()
      host.kick()
      scheduleBakes()
    }
    bakeUrgent = !!wanted
    if (wanted || !window.requestIdleCallback) {
      const id = setTimeout(run, wanted ? 0 : 2000)
      cancelBake = () => clearTimeout(id)
    } else {
      const id = window.requestIdleCallback(run, { timeout: 6000 })
      cancelBake = () => window.cancelIdleCallback(id)
    }
  }

  const shareKey = (view) => `${view.scene}|${view.accent}|${view.compact}|${view.reduced}|${view.shape}`
  const newStage = () => ({ visible: false, input: { px: 0, py: 0, scroll: 0 } })

  function ensure(view) {
    let three = objects.get(view.id)
    if (!three) {
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
      camera.position.set(0, 0, CAMERA_Z)
      camera.lookAt(0, 0, 0)
      camera.manual = true // the host owns the projection (see fitCamera)
      three = {
        scene: new THREE.Scene(),
        camera,
        owner: view,
        key: '',
        stage: newStage(),
        accent: null,
        aspect: 0,
        bleed: -1,
      }
      objects.set(view.id, three)
    }
    return three
  }

  // `view` and every placement that shows the scene it owns
  function sharing(view) {
    const members = [view]
    for (const other of views.values()) {
      if (other !== view && objects.get(other.id)?.owner === view) members.push(other)
    }
    return members
  }

  const host = {
    stats,
    renderer,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getSnapshot: () => snapshot,

    // Rebuild the list of mounted views. Entries keep their identity while
    // nothing about them changed, so React re-renders only what did.
    sync() {
      if (destroyed) return
      const previous = new Map(snapshot.map((e) => [e.view.id, e]))
      const next = []
      let changed = false
      let waiting = false
      const baked = (view) => !!envs[envKey(view.accent)]
      // Who owns which built scene. An owner keeps its scene while it still
      // shows the same thing (or is waiting for its environment, see below).
      const owners = new Map()
      for (const view of views.values()) {
        if (!view.near || view.status === 'failed') continue
        const three = objects.get(view.id)
        if (three?.owner === view && three.key && (three.key === shareKey(view) || !baked(view))) {
          owners.set(three.key, view)
        }
      }
      for (const view of views.values()) {
        if (!view.near || view.status === 'failed') continue
        const old = previous.get(view.id)
        if (!baked(view)) {
          // its environment is not baked yet: it joins (or changes) when it is
          waiting = true
          if (old) next.push(old)
          continue
        }
        const key = shareKey(view)
        const owner = owners.get(key) ?? view
        const three = ensure(view)
        if (owner !== view) {
          // the same object is already built for another placement: use that
          const lead = objects.get(owner.id)
          if (three.owner !== owner || three.scene !== lead.scene) {
            three.owner = owner
            three.scene = lead.scene
            three.accent = view.accent
            view.live = owner.live || 0
            view.dirty = 2
          }
          three.key = key
          continue
        }
        owners.set(key, view)
        if (three.owner !== view) {
          // it used another placement's scene until now: it builds its own
          three.owner = view
          three.scene = new THREE.Scene()
          three.stage = newStage()
          three.accent = null
          view.live = 0
        }
        three.key = key
        host.objectsFor(view, view.accent)
        if (
          old &&
          old.scene === view.scene &&
          old.accent === view.accent &&
          old.compact === view.compact &&
          old.reduced === view.reduced
        ) {
          next.push(old)
        } else {
          changed = true
          next.push({
            view,
            scene: view.scene,
            accent: view.accent,
            compact: view.compact,
            reduced: view.reduced,
          })
        }
      }
      // A view that leaves while its shaders are still compiling stays mounted
      // until they are done (see whenCompiled): deleting a program in mid-link
      // makes the browser log a GL warning.
      const lingering = new Set()
      for (const old of snapshot) {
        if (old.view.removed && old.view.compiling) {
          next.push(old)
          lingering.add(old.view.id)
        }
      }
      if (next.length !== snapshot.length) changed = true
      for (const id of objects.keys()) if (!views.has(id) && !lingering.has(id)) objects.delete(id)
      if (waiting) scheduleBakes()
      if (!changed) return
      snapshot = next
      listeners.forEach((fn) => fn())
    },

    objectsFor(view, accent) {
      const three = ensure(view)
      if (three.owner === view && three.accent !== accent) {
        three.accent = accent
        // sync() only lets a view through once its environment is baked
        three.scene.environment = envs[envKey(accent)]?.texture ?? null
      }
      return three
    },

    // What the scene owned by `view` sees as "its placement" (kit.jsx reads
    // .visible and .input): on screen when any placement sharing it is, with
    // the pointer and scroll input of the first of those (see readInputs).
    stageFor: (view) => ensure(view).stage,

    // The scene's objects exist. Compile its shaders off the critical path,
    // then let it render; the first painted frame flips the view to "ready".
    committed(view) {
      const three = objects.get(view.id)
      // (a scene whose file did not arrive reports the failure first and is
      // then "committed" with nothing in it: it stays failed)
      if (!three || view.removed || view.status === 'failed') return
      const token = (view.commitToken = (view.commitToken ?? 0) + 1)
      const go = () => {
        if (view.removed || view.commitToken !== token || view.live === token) return
        if (view.status === 'failed') return
        for (const member of sharing(view)) {
          member.live = token
          member.dirty = 2
        }
        host.kick()
      }
      if (view.live) {
        // already on screen and only its props changed: keep rendering
        go()
        return
      }
      whenCompiled(three, view, go)
    },

    failAll() {
      for (const view of views.values()) {
        view.live = 0
        setStatus(view, 'failed')
      }
      host.sync()
    },

    fail(view, error) {
      if (import.meta.env.DEV) console.warn(`[Scene3D] scene "${view.scene}" failed:`, error)
      // the placements that share the scene would fail the same way
      for (const member of sharing(view)) {
        member.live = 0
        setStatus(member, 'failed')
      }
      host.sync()
    },

    kick() {
      if (raf || destroyed || !shouldRun()) return
      lastNow = 0
      raf = requestAnimationFrame(tick)
    },

    // Size changed: repaint at the new size before the browser paints, so the
    // picture never flashes blank or stretched.
    resize(view) {
      if (view.live && view.visible && !lost && !destroyed) paint(view)
      // and let the scene react to its new shape (a static view owes two frames)
      host.kick()
    },

    renderAll() {
      if (lost) return
      let turn = stats.frames
      for (const view of views.values()) {
        if (!view.live || !view.visible) continue
        if (view.reduced && view.dirty <= 0) continue
        // Smaller views are painted every second or fourth frame, and under
        // load (see pace) every view half as often again; the views take turns,
        // so the work is spread over the frames. An owed frame is always painted.
        const every = (view.every || 1) * stride
        if (every > 1 && view.dirty <= 0 && turn++ % every !== 0) continue
        paint(view)
        if (view.dirty > 0) view.dirty--
      }
    },

    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      raf = 0
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onGeometry, true)
      window.removeEventListener('resize', onGeometry)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      glCanvas.removeEventListener('webglcontextlost', onLost)
      glCanvas.removeEventListener('webglcontextrestored', onRestored)
      cancelBake?.()
      root.unmount()
      studio?.dispose()
      Object.values(envs).forEach((t) => t.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }

  /* Start compiling the scene's shaders (in parallel where the driver can) and
     call `done` when they are ready or 2.5 s have passed. A view that is removed
     meanwhile is kept mounted (host.sync) until then and never gets `done`.
     Not renderer.compileAsync: its polling throws when a material is disposed
     while it waits.

     Before `done` the programs are also "first used" — three.js reads each
     program's uniforms and attributes the first time it draws with it, dozens
     of blocking calls per program, which made a scene's first frame stall the
     page for up to half a second. Here that happens a few milliseconds at a time. */
  function whenCompiled(three, view, done) {
    let pending
    try {
      pending = renderer.compile(three.scene, three.camera)
    } catch {
      pending = null
    }
    const started = performance.now()
    const programs = new Set()
    view.compiling = true
    const finish = () => {
      view.compiling = false
      if (view.removed) return host.sync() // it was only waiting for this: let it unmount now
      // A scene built ahead of time is drawn once into a corner of the WebGL
      // canvas now, which uploads its geometry and textures, so that its first
      // real frame — when it scrolls into view — is an ordinary one.
      if (!view.visible && !lost) {
        try {
          renderer.setViewport(0, 0, 64, 64)
          renderer.setScissor(0, 0, 64, 64)
          renderer.setScissorTest(true)
          renderer.render(three.scene, three.camera)
        } catch {
          /* the first frame will do it */
        }
      }
      done()
    }
    const warm = () => {
      if (destroyed) return
      const sliceEnd = performance.now() + 6
      for (const program of programs) {
        programs.delete(program)
        try {
          if (!lost && !view.removed) {
            program.getUniforms()
            program.getAttributes()
          }
        } catch {
          /* the first frame will do it */
        }
        if (performance.now() > sliceEnd) break
      }
      if (programs.size) setTimeout(warm, 0)
      else finish()
    }
    const check = () => {
      if (destroyed) return
      if (!pending || lost || performance.now() - started > 2500) return finish()
      for (const material of pending) {
        const program = renderer.properties.get(material).currentProgram
        if (program && !program.isReady()) continue
        if (program) programs.add(program)
        pending.delete(material)
      }
      if (pending.size) setTimeout(check, 16)
      else warm()
    }
    check()
  }

  const isAnimating = (view) => view.live && view.visible && (!view.reduced || view.dirty > 0)

  function shouldRun() {
    if (lost || document.hidden) return false
    for (const view of views.values()) if (isAnimating(view)) return true
    return false
  }

  function tick(now) {
    raf = 0
    if (destroyed || !shouldRun()) return
    raf = requestAnimationFrame(tick)
    const elapsed = lastNow ? now - lastNow : 0
    const delta = lastNow ? Math.min(elapsed / 1000, 0.05) : 1 / 60
    lastNow = now
    time += delta
    stats.frames++
    const started = performance.now()
    readInputs(now)
    // runs every useFrame (scene motion), then HostRoot's renderAll
    advance(time, true, store.getState())
    if (elapsed) pace(elapsed, performance.now() - started)
  }

  /* Back off when the device cannot keep up, come back when it can. "Cannot keep
     up" needs both signs: frames arriving slowly AND the stage doing real work
     in them — a display that simply runs at 30 Hz (battery saver) is left alone.
     A return to full rate that fails doubles the wait before the next try. */
  function pace(elapsed, work) {
    if (elapsed > 250) return // a stall (tab switch, navigation, GC) says nothing about steady load
    frameMs += (elapsed - frameMs) * 0.1
    workMs += (work - workMs) * 0.1
    if (probation > 0) probation--
    if (stride === 1) {
      slowRun = frameMs > SLOW_FRAME_MS && workMs > SLOW_WORK_MS ? slowRun + 1 : 0
      if (slowRun >= SLOW_FRAMES) {
        if (probation > 0) patience = Math.min(patience * 2, RECOVER_FRAMES_MAX)
        stride = 2
        slowRun = fastRun = 0
      }
    } else {
      fastRun = frameMs < FAST_FRAME_MS ? fastRun + 1 : 0
      if (fastRun >= patience) {
        stride = 1
        probation = RECOVER_FRAMES
        slowRun = fastRun = 0
      }
    }
    stats.stride = stride
  }

  /* Pointer offset and scroll position of each visible view, for parallax. The
     rectangles are read again only after a scroll or resize and a few times a
     second (for layout shifts and CSS transforms), not on every frame: on a
     page with running CSS animations each read forces a style and layout pass. */
  function readInputs(now) {
    const vw = window.innerWidth || 1
    const vh = window.innerHeight || 1
    const fresh = geometryStale || now - geometryAt > 250
    if (fresh) {
      geometryStale = false
      geometryAt = now
    }
    for (const view of views.values()) {
      if (!view.live || !view.visible) continue
      if (fresh || !view.center) {
        const rect = view.el.getBoundingClientRect()
        view.center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      }
      const cx = view.center.x
      const cy = view.center.y
      const input = view.input
      input.scroll = THREE.MathUtils.clamp((cy - vh / 2) / (vh / 2), -1, 1)
      if (pointer.active) {
        input.px = THREE.MathUtils.clamp((pointer.x - cx) / (vw / 2), -1, 1)
        input.py = THREE.MathUtils.clamp(-(pointer.y - cy) / (vh / 2), -1, 1)
      } else {
        input.px = 0
        input.py = 0
      }
    }
    // A built scene moves while any placement that shows it is on screen, and
    // follows the pointer and scroll position of the first of those.
    for (const three of objects.values()) three.stage.visible = false
    for (const view of views.values()) {
      if (!view.visible) continue
      const own = objects.get(view.id)
      const stage = own && objects.get(own.owner.id)?.stage
      if (!stage || stage.visible || !view.live) continue
      stage.visible = true
      stage.input.px = view.input.px
      stage.input.py = view.input.py
      stage.input.scroll = view.input.scroll
    }
  }

  /* The box is framed at fov 35° across its shorter side; the canvas is larger
     than the box by `bleed` on every side, so the frustum is widened to match
     and the scene keeps its size relative to the box. */
  function fitCamera(view, three) {
    const aspect = view.pw / view.ph
    if (three.aspect === aspect && three.bleed === view.bleed) return
    three.aspect = aspect
    three.bleed = view.bleed
    const vertical = aspect >= 1 ? HALF_TAN : HALF_TAN / aspect
    three.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(vertical * (1 + 2 * view.bleed)))
    three.camera.aspect = aspect
    three.camera.updateProjectionMatrix()
  }

  function paint(view) {
    const three = objects.get(view.id)
    if (!three) return
    if (!view.pw || !view.ph) measure(view)
    const { pw, ph, canvas } = view
    if (!pw || !ph) return
    if (!view.ctx) view.ctx = canvas.getContext('2d')
    const ctx = view.ctx
    if (!ctx) return

    if (pw > glW || ph > glH) {
      glW = Math.min(GL_MAX, Math.max(glW, Math.ceil(pw / GL_STEP) * GL_STEP))
      glH = Math.min(GL_MAX, Math.max(glH, Math.ceil(ph / GL_STEP) * GL_STEP))
      renderer.setSize(glW, glH, false)
    }
    const w = Math.min(pw, glW)
    const h = Math.min(ph, glH)
    fitCamera(view, three)
    renderer.setViewport(0, 0, w, h)
    renderer.setScissor(0, 0, w, h)
    renderer.setScissorTest(true)
    renderer.render(three.scene, three.camera)

    // resizing a 2D canvas clears it, so it happens here, right before the copy
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw
      canvas.height = ph
    }
    ctx.globalCompositeOperation = 'copy'
    // WebGL's origin is bottom-left: the view sits at the bottom of the GL canvas
    ctx.drawImage(glCanvas, 0, glH - h, w, h, 0, 0, pw, ph)
    stats.paints++
    if (view.status !== 'ready') setStatus(view, 'ready')
  }

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return
    pointer.x = e.clientX
    pointer.y = e.clientY
    pointer.active = true
  }
  const onPointerLeave = () => {
    pointer.active = false
  }
  const onVisibility = () => {
    if (!document.hidden) host.kick()
  }
  const onGeometry = () => {
    geometryStale = true
  }
  const onLost = (e) => {
    // keep the context restorable; the 2D canvases keep showing their last frame
    e.preventDefault()
    lost = true
  }
  const onRestored = () => {
    lost = false
    // baked environment maps do not survive a context loss; their GPU objects
    // went with the old context, so they are dropped, not disposed
    envs = {}
    studio = null
    cancelBake?.()
    cancelBake = null
    for (const three of objects.values()) {
      three.scene.environment = null
      bake(envKey(three.accent))
    }
    for (const view of views.values()) view.dirty = 2
    host.sync()
    host.kick()
    scheduleBakes()
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('scroll', onGeometry, { passive: true, capture: true })
  window.addEventListener('resize', onGeometry)
  document.documentElement.addEventListener('pointerleave', onPointerLeave)
  document.addEventListener('visibilitychange', onVisibility)
  glCanvas.addEventListener('webglcontextlost', onLost)
  glCanvas.addEventListener('webglcontextrestored', onRestored)

  const store = root.render(<HostRoot host={host} />)
  scheduleBakes()
  if (import.meta.env.DEV) host.objects = objects // for the console and the test scripts
  return host
}
