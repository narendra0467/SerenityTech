import { lazy, useContext, useLayoutEffect } from 'react'
import { StageContext } from '../stage-context.js'

/* Scene registry: key → scene file. <Scene3D scene="key" /> looks the key up
   here. Each scene is its own lazy chunk, fetched the first time a placement
   that uses it comes near the screen. To add a scene: create
   <Name>Scene.jsx in this folder and add one line below. */
const loaders = {
  hero: () => import('./HeroScene.jsx'),
  services: () => import('./ServicesScene.jsx'),
  process: () => import('./ProcessScene.jsx'),
  results: () => import('./ResultsScene.jsx'),
  cost: () => import('./CostScene.jsx'),
  academy: () => import('./AcademyScene.jsx'),
  insights: () => import('./InsightsScene.jsx'),
  about: () => import('./AboutScene.jsx'),
  contact: () => import('./ContactScene.jsx'),
  notfound: () => import('./NotFoundScene.jsx'),
}

export const SCENE_KEYS = Object.keys(loaders)

const RETRY_MS = 1500
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const cache = new Map()

/* What a placement renders when its scene file did not arrive: nothing, and it
   tells the stage to show the glow. Nothing is thrown, so a missing chunk does
   not reach the page's error reporting as an uncaught exception. */
function missingScene(error) {
  return function MissingScene() {
    const stage = useContext(StageContext)
    useLayoutEffect(() => {
      stage?.fail?.(error)
    }, [stage])
    return null
  }
}

/* A scene file that does not arrive (flaky network, a deploy in between) is
   asked for once more. If that fails too the placement gets the stand-in
   above, and the key gets a fresh loader, so a placement mounted later in the
   visit tries again. */
function sceneLoader(key) {
  const load = loaders[key]
  return lazy(() =>
    load()
      .catch(() => wait(RETRY_MS).then(load))
      .catch((error) => {
        cache.delete(key)
        return { default: missingScene(error) }
      }),
  )
}

/* The lazy component for a scene key, or undefined for an unknown key. */
export function sceneFor(key) {
  if (!loaders[key]) return undefined
  if (!cache.has(key)) cache.set(key, sceneLoader(key))
  return cache.get(key)
}
