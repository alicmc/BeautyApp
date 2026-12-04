'use client'
import { useEffect, useRef } from 'react'

const ease = t => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x) }

// Warms the page background as the search bar scrolls up into view, peaking while it sits mid-screen
// and fading back once you scroll past it into the products. Off while a search or filters are applied.
export function SearchBox({defaultValue, quiet}) {
  const box = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    if (quiet) { root.style.setProperty('--tint', 0); return }
    let frame = 0
    const update = () => {
      frame = 0
      const {top, height} = box.current.getBoundingClientRect()
      const at = (top + height / 2) / innerHeight // 1 = bottom edge of the screen, 0 = top edge
      root.style.setProperty('--tint', Math.min(ease((1 - at) / 0.45), ease((at + 0.2) / 0.35)).toFixed(3))
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', schedule, {passive: true})
    addEventListener('resize', schedule)
    return () => {
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      root.style.setProperty('--tint', 0)
    }
  }, [quiet])

  return <label ref={box} className="searchbox">
    <span aria-hidden="true">⌕</span>
    <input type="search" aria-label="Search products or brands" name="q" defaultValue={defaultValue} placeholder="Search products or brands"/>
  </label>
}
