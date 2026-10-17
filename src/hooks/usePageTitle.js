import { useEffect } from 'react'

const DEFAULT_TITLE = 'SerenityTech — Cloud Consulting, Data Engineering & Training'

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title || DEFAULT_TITLE
    return () => {
      document.title = DEFAULT_TITLE
    }
  }, [title])
}
