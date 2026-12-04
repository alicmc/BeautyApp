'use client'
import { useRef } from 'react'
export function HotScroller({children}) {
  const track = useRef(null)
  const go = dir => track.current.scrollBy({left:dir*track.current.clientWidth*.8,behavior:'smooth'})
  return <div className="hot-wrap">
    <button type="button" className="hot-arrow prev" aria-label="Scroll hot products back" onClick={()=>go(-1)}>‹</button>
    <div className="hot-row" ref={track} tabIndex={0} role="region" aria-label="Top 10 hot products">{children}</div>
    <button type="button" className="hot-arrow next" aria-label="Scroll hot products forward" onClick={()=>go(1)}>›</button>
  </div>
}
