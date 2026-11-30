/* The light half of the 3D stage. No three.js in here.

   Every <Scene3D> on a page registers a "view" (its box, its 2D canvas and the
   scene it wants). The heavy half — host.jsx: three.js, react-three-fiber, the
   scenes — is downloaded the first time a view comes near the screen. The host
   owns the site's ONE WebGL context: it renders each visible view into a hidden
   WebGL canvas and copies the picture into that view's own <canvas>, which is an
   ordinary element in the page. Because of that the pictures scroll, clip, fade
   and stack exactly like any other DOM element. */

export const DPR_CAP = 1.75
// largest drawing size of one view, in device pixels (long edge / total area)
const MAX_EDGE = 1280
const MAX_AREA = 1280 * 960
// How often a placement is drawn depends on its size (longer side, CSS px):
// under SMALL_EDGE every second frame, under TINY_EDGE (the objects in cards
// and icon positions) every fourth. Their motion is slow and at that size
// moves less than a pixel per frame, and a card grid shows six of them at once.
const SMALL_EDGE = 260
const TINY_EDGE = 140

export const views = new Map()
let seq = 0
let host = null
let hostPromise = null
let supported = null
// The host chunk can fail to arrive on a flaky network. The page it failed on
// keeps its glows; placements added afterwards (the next page) get one more
// try, no sooner than HOST_RETRY_MS after the failure. A second failure
// switches the 3D off for the rest of the visit.
const HOST_RETRY_MS = 4000
let hostFailures = 0
let hostFailedAt = 0
let hostFailedSeq = 0 // the last view that existed when the host failed

/* One throwaway probe: three.js needs WebGL 2. Without it (old device, GPU
   blocklist, --disable-3d-apis) the 3D code is never downloaded. */
export function webglSupported() {
  if (supported !== null) return supported
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    supported = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    supported = false
  }
  return supported
}

function setStatus(view, status) {
  if (view.status === status || view.removed) return
  view.status = status
  view.onStatus?.(status)
}

function failAll() {
  for (const view of views.values()) setStatus(view, 'failed')
}

function ensureHost() {
  if (host || hostPromise) return
  if (!webglSupported()) {
    failAll()
    return
  }
  hostPromise = import('./host.jsx')
    .then((mod) => {
      host = mod.createHost(api)
      hostPromise = null
      host.sync()
    })
    .catch((error) => {
      // no WebGL context after all, or the chunk did not arrive: CSS glow only
      if (import.meta.env.DEV) console.warn('[Scene3D] 3D stage unavailable:', error)
      hostFailures++
      hostFailedAt = performance.now()
      hostFailedSeq = seq
      if (hostFailures > 1) supported = false
      hostPromise = null
      // the views of this page must not fire the retry themselves
      buildQueue.clear()
      clearTimeout(buildTimer)
      buildTimer = 0
      failAll()
    })
}

function measure(view) {
  const rect = view.canvas.getBoundingClientRect()
  // layout size, not the on-screen size: a tilted or scaling ancestor (TiltCard,
  // Reveal) must not change the drawing resolution
  const cssW = view.canvas.offsetWidth || rect.width
  const cssH = view.canvas.offsetHeight || rect.height
  // the canvas is larger than the placement box by the bleed on every side
  const longer = Math.max(cssW, cssH) / (1 + 2 * (view.bleed || 0))
  view.every = longer < TINY_EDGE ? 4 : longer < SMALL_EDGE ? 2 : 1
  // the box's proportions in quarter steps (4 = square, 8 = twice as wide as
  // tall): only placements of the same shape share a built scene, because a
  // scene may fit itself to the shape of its box
  if (cssW && cssH) view.shape = Math.round(Math.min(2, Math.max(0.5, cssW / cssH)) * 4)
  let dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP)
  const edge = Math.max(cssW, cssH) * dpr
  if (edge > MAX_EDGE) dpr *= MAX_EDGE / edge
  const area = cssW * cssH * dpr * dpr
  if (area > MAX_AREA) dpr *= Math.sqrt(MAX_AREA / area)
  const pw = Math.max(0, Math.round(cssW * dpr))
  const ph = Math.max(0, Math.round(cssH * dpr))
  if (pw === view.pw && ph === view.ph) return false
  view.pw = pw
  view.ph = ph
  return true
}

/* Called by <Scene3D>. Returns the handle the component drives. */
export function addView({ el, canvas, onStatus, ...props }) {
  const view = {
    id: ++seq,
    el,
    canvas,
    onStatus,
    scene: 'hero',
    accent: 'tide',
    compact: false,
    reduced: false,
    bleed: 0,
    ...props,
    status: 'idle',
    born: performance.now(),
    seen: false, // its "visible" observer has reported once (either way)
    near: false, // its scene is mounted (being built, or built)
    wanted: false, // on screen or about to be: built before the ones that are only "soon"
    visible: false, // on screen: gets rendered
    every: 1, // rendered every n-th frame, by size (set by measure)
    shape: 4, // proportions of the box (set by measure)
    pw: 0,
    ph: 0,
    dirty: 2, // frames still owed to a view that does not animate
    removed: false,
    // live inputs for the scene, refreshed by the host every frame
    input: { px: 0, py: 0, scroll: 0 },
  }
  views.set(view.id, view)
  if (supported === false) setStatus(view, 'failed')
  return view
}

export function removeView(view) {
  if (!view || view.removed) return
  view.removed = true
  views.delete(view.id)
  buildQueue.delete(view)
  host?.sync()
}

export function updateView(view, props) {
  if (!view || view.removed) return
  let changed = false
  for (const key in props) {
    if (view[key] !== props[key]) {
      view[key] = props[key]
      changed = true
    }
  }
  if (!changed) return
  view.dirty = 2
  host?.sync()
  host?.kick()
}

/* Building a scene costs main-thread time (its geometry, its shaders), so
   scenes are built strictly one at a time: the next one starts only when the
   ones already started are built and compiled (the host sets view.live). What
   is on screen goes first, then what is about to be (within 360px, "near"),
   then what is within a screen and a half ("soon") — those are built ahead of
   time, so the object is there when the visitor arrives. A fast scroll down a
   long page therefore never starts nine builds at once.

   The browser reports a page's placements in no particular order, and often
   an off-screen card's "soon" before the hero's "visible". So nothing is
   picked in the task that makes a request (the whole batch of reports is
   collected first), and a "soon" build waits until every placement has
   reported whether it is on screen. */
const BUILD_POLL_MS = 120
const BUILD_MAX_WAITS = 40 // do not wait more than ~5 s on a scene that is stuck
const SEEN_GRACE_MS = 800 // … nor longer than this for a placement's first report
const buildQueue = new Set()
let buildTimer = 0
let buildWaits = 0

// once mounted a scene stays mounted until its <Scene3D> goes away: scrolling
// back up must not rebuild it
function mount(view) {
  view.near = true
  if (view.status === 'idle') setStatus(view, 'loading')
  if (host) host.sync()
  else ensureHost()
}

function building() {
  for (const view of views.values()) {
    if (view.near && !view.live && view.status !== 'failed') return true
  }
  return false
}

// every placement on the page has said whether it is on screen
function settled() {
  const now = performance.now()
  for (const view of views.values()) {
    if (!view.seen && now - view.born < SEEN_GRACE_MS) return false
  }
  return true
}

const rank = (view) => (view.visible ? 2 : view.wanted ? 1 : 0)

function pumpBuilds() {
  buildTimer = 0
  if (!buildQueue.size) return
  if (buildWaits < BUILD_MAX_WAITS && building()) {
    buildWaits++
    buildTimer = setTimeout(pumpBuilds, BUILD_POLL_MS)
    return
  }
  buildWaits = 0
  let pick = null
  for (const view of buildQueue) {
    if (view.removed || view.near) buildQueue.delete(view)
    else if (!pick || rank(view) > rank(pick)) pick = view
  }
  if (!pick) return
  if (rank(pick) === 0 && !settled()) {
    // only "soon" requests so far: something on screen may still be to come
    buildTimer = setTimeout(pumpBuilds, BUILD_POLL_MS)
    return
  }
  buildQueue.delete(pick)
  mount(pick)
  buildTimer = setTimeout(pumpBuilds, BUILD_POLL_MS)
}

function requestBuild(view) {
  if (view.near || supported === false || view.status === 'failed') return
  let delay = 0
  if (hostFailures && !host) {
    // after a failed host download: only a later page may try again, and not at once
    if (view.id <= hostFailedSeq) return
    delay = Math.max(0, hostFailedAt + HOST_RETRY_MS - performance.now())
  }
  buildQueue.add(view)
  // the host download does not depend on which scene goes first: start it now
  if (!delay) ensureHost()
  // not in this task: see the note above (a microtask would not do either —
  // microtasks run between two observer callbacks)
  if (!buildTimer) buildTimer = setTimeout(pumpBuilds, delay)
}

// within 360px of the viewport: about to be seen
export function setNear(view, near) {
  if (!view || view.removed || !near) return
  view.wanted = true
  requestBuild(view)
}

// within a screen and a half: worth building ahead of time
export function setSoon(view) {
  if (!view || view.removed) return
  requestBuild(view)
}

export function setVisible(view, visible) {
  if (!view || view.removed) return
  view.seen = true
  if (view.visible === visible) return
  view.visible = visible
  if (visible) {
    view.dirty = 2
    view.wanted = true
    requestBuild(view)
    host?.kick()
  }
}

export function resizeView(view) {
  if (!view || view.removed) return
  const shape = view.shape
  if (!measure(view)) return
  view.dirty = 2
  if (view.shape !== shape) host?.sync()
  // the host resizes the 2D canvas and repaints it in the same frame
  host?.resize(view)
}

/* What the host is handed. */
const api = { views, setStatus, measure }

if (import.meta.env.DEV) {
  // development handle for the console and the test scripts:
  // __stage.views (Map), __stage.host.stats ({ frames, paints, builds }), __stage.host.renderer,
  // __stage.host.objects (view.id → its THREE scene, camera and owner)
  window.__stage = {
    views,
    get host() {
      return host
    },
  }
  // an edit to the stage itself cannot be hot-swapped: release the WebGL context and reload
  import.meta.hot?.dispose(() => host?.destroy())
}
