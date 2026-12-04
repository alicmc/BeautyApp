'use client'
import { useEffect, useRef, useState } from 'react'

// Washes the search bar in a warm color the first time it scrolls into view.
// Skipped when the page loads with a search or filters already applied, since the bar is in use.
export function SearchBox({defaultValue, quiet}) {
  const box = useRef(null)
  const [nudge, setNudge] = useState(false)

  useEffect(() => {
    const el = box.current
    if (quiet) return
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      if (!el.contains(document.activeElement)) setNudge(true)
    }, {threshold: 1, rootMargin: '0px 0px -12% 0px'})
    seen.observe(el)
    return () => seen.disconnect()
  }, [])

  return <label ref={box} className={nudge ? 'searchbox nudge' : 'searchbox'} onAnimationEnd={event => { if (event.target === box.current) setNudge(false) }}>
    <span aria-hidden="true">⌕</span>
    <input type="search" aria-label="Search products or brands" name="q" defaultValue={defaultValue} placeholder="Search products or brands" onFocus={() => setNudge(false)}/>
  </label>
}
