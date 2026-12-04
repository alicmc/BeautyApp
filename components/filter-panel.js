'use client'
import { useEffect, useRef, useState } from 'react'

// One dropdown per filter type. The checkboxes stay in the form even while their dropdown is closed,
// so every pick is submitted no matter which dropdown changed.
export function FilterPanel({filters, active}) {
  const [open, setOpen] = useState(null)
  const bar = useRef(null)

  // Checkboxes are uncontrolled, so resync them when the URL changes from elsewhere (e.g. "Clear search & filters").
  useEffect(() => {
    for (const input of bar.current.querySelectorAll('input[type=checkbox]')) input.checked = !!active[input.name]?.includes(input.value)
  }, [active])

  useEffect(() => {
    if (!open) return
    const outside = event => { if (!bar.current.contains(event.target)) setOpen(null) }
    const escape = event => { if (event.key === 'Escape') { setOpen(null); bar.current.querySelector(`[aria-controls="filter-${open}"]`)?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open])

  const clear = (event, key) => {
    for (const input of bar.current.querySelectorAll(`input[name="${key}"]`)) input.checked = false
    event.currentTarget.form.requestSubmit()
  }

  return <div className="filterbar" ref={bar}>
    {filters.map(([key, label, options]) => {
      const picked = active[key] ?? []
      const isOpen = open === key
      return <div key={key} className="dropdown">
        <button type="button" className={picked.length ? 'drop-toggle on' : 'drop-toggle'} aria-expanded={isOpen} aria-controls={'filter-' + key}
          onClick={() => setOpen(isOpen ? null : key)}>
          {label}{picked.length > 0 && <b className="badge">{picked.length}</b>}<svg className="caret" viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.75 6 6.25l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <fieldset id={'filter-' + key} className="drop-menu" hidden={!isOpen}>
          <legend>{label} <span className="muted">· pick any</span></legend>
          <div className="chipset">{options.map(value => <label key={value} className="chip"><input type="checkbox" name={key} value={value} defaultChecked={picked.includes(value)}/><span>{value}</span></label>)}</div>
          <div className="drop-foot">
            <button type="button" className="linklike" disabled={!picked.length} onClick={event => clear(event, key)}>Clear</button>
            <button type="button" className="drop-done" onClick={() => setOpen(null)}>Done</button>
          </div>
        </fieldset>
      </div>
    })}
  </div>
}
