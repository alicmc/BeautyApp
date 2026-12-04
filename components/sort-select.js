'use client'

export function SortSelect({value, options}) {
  return <label className="sort-control">Sort by
    <select name="sort" defaultValue={value} key={value}
      onChange={event => event.currentTarget.form.requestSubmit()}>
      {Object.entries(options).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
    <noscript><button>Sort</button></noscript>
  </label>
}
