'use client'
import { useState } from 'react'

export function FilterPanel({filters, active}) {
  const count = Object.values(active).reduce((sum, values) => sum + values.length, 0)
  const [open, setOpen] = useState(count > 0)
  return <details className="filters" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Filters{count ? ' · ' + count : ''}</summary>
    <p className="muted filter-hint">Pick any that apply. Products matching the most picks come first.</p>
    {filters.map(([key, label, options]) => <fieldset key={key} className="chipgroup"><legend>{label}</legend>
      <div className="chipset">{options.map(value => <label key={value} className="chip"><input type="checkbox" name={key} value={value} defaultChecked={active[key]?.includes(value)}/><span>{value}</span></label>)}</div>
    </fieldset>)}
  </details>
}
