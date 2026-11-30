import { Link, useSearchParams } from 'react-router-dom'
import Scene3D from '../components/three/Scene3D.jsx'
import { SCENE_KEYS } from '../components/three/scenes/index.js'

/* Development-only contact sheet for the 3D scenes (route /__scenes, wired in
   App.jsx behind import.meta.env.DEV — it is not part of any build).

     /__scenes                         every scene: 560px tide, 560px sand, 220px compact ×2
     /__scenes?only=cost               one scene, as large as the window allows
     /__scenes?only=cost&accent=sand   … in the sand accent
     /__scenes?only=cost&compact=1     … the compact variant at 220px
     ?reduced=1                        force the reduced-motion (static) pose
     ?frame=0                          hide the dashed outline of the placement box

   The dashed outline is the placement box the scene is framed on; the picture
   may spill past it by the default 14% bleed. */
function Frame({ scene, accent, compact, reduced, size, frame, label }) {
  return (
    <figure className="m-0">
      <div
        className={`relative ${frame ? 'outline outline-1 outline-dashed outline-fog-100/15' : ''}`}
        style={{ width: size, height: size }}
      >
        <Scene3D scene={scene} accent={accent} compact={compact} reduced={reduced} />
      </div>
      <figcaption className="mt-2 font-mono text-[11px] text-fog-500">{label}</figcaption>
    </figure>
  )
}

export default function SceneGallery() {
  const [params] = useSearchParams()
  const only = params.get('only')
  const reduced = params.get('reduced') === '1' ? true : undefined
  const frame = params.get('frame') !== '0'
  const accent = params.get('accent') === 'sand' ? 'sand' : 'tide'
  const compact = params.get('compact') === '1'
  const suffix = reduced ? ' · reduced' : ''

  if (only) {
    return (
      <section className="flex min-h-svh flex-col items-center justify-center bg-harbor-900 px-6 pt-20 pb-10">
        <Frame
          scene={only}
          accent={accent}
          compact={compact}
          reduced={reduced}
          frame={frame}
          size={compact ? 220 : 'min(78vh, 78vw, 720px)'}
          label={`${only} · ${accent}${compact ? ' · compact 220px' : ''}${suffix}`}
        />
        <Link to="/__scenes" className="mt-6 font-mono text-xs text-tide-300 underline underline-offset-4">
          all scenes
        </Link>
      </section>
    )
  }

  return (
    <section className="bg-harbor-900 px-6 pt-24 pb-24">
      <h1 className="font-display text-2xl font-bold">3D scenes (development gallery)</h1>
      <p className="mt-2 max-w-3xl text-sm text-fog-500">
        Every key in <code>src/components/three/scenes/index.js</code>, large in both accents and
        compact at 220px. Dashed outline = the placement box. Add <code>?only=key</code>,{' '}
        <code>&amp;accent=sand</code>, <code>&amp;compact=1</code>, <code>?reduced=1</code>,{' '}
        <code>?frame=0</code>.
      </p>
      <div className="mt-10 space-y-16">
        {SCENE_KEYS.map((key) => (
          <div key={key} id={`scene-${key}`}>
            <h2 className="eyebrow mb-6 text-tide-400">
              <Link to={`/__scenes?only=${key}`}>{key}</Link>
            </h2>
            <div className="flex flex-wrap items-start gap-x-16 gap-y-20 pl-10">
              <Frame scene={key} accent="tide" reduced={reduced} frame={frame} size={560} label={`${key} · tide · 560px${suffix}`} />
              <Frame scene={key} accent="sand" reduced={reduced} frame={frame} size={560} label={`${key} · sand · 560px${suffix}`} />
              <div className="space-y-16">
                <Frame scene={key} accent="tide" compact reduced={reduced} frame={frame} size={220} label={`${key} · tide · compact 220px${suffix}`} />
                <Frame scene={key} accent="sand" compact reduced={reduced} frame={frame} size={220} label={`${key} · sand · compact 220px${suffix}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
