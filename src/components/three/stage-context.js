import { createContext } from 'react'

/* What a scene can know about the placement it is drawn in. Provided by
   host.jsx around every scene, read through the hooks in kit.jsx.
   { view, accent, compact, reduced } — `view.input` is { px, py, scroll }. */
export const StageContext = createContext(null)
