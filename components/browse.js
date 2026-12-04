import Link from 'next/link'
import { ProductRow } from './ui'
import { SortSelect } from './sort-select'
import { LiveForm } from './live-form'
import { FilterPanel } from './filter-panel'
import { SearchBox } from './search-box'
import { filters } from '../lib/catalog'

// Search bar, filter dropdowns, sort and paginated results. `base` is the page they live on.
// `tint` turns on the page-background warm-up as the search bar scrolls into view.
export function Browse({catalog: c, base, anchor = '', tint = false}) {
  const href = n => {
    const query = new URLSearchParams()
    if (c.q) query.set('q',c.q)
    for (const [key,values] of Object.entries(c.active)) for (const value of values) query.append(key,value)
    if (c.requested) query.set('sort',c.sort)
    if (n>1) query.set('page',n)
    return (query.size ? base+'?'+query : base)+anchor
  }
  const shown = [...new Set([1,c.page-1,c.page,c.page+1,c.pages])].filter(n=>n>=1&&n<=c.pages).sort((a,b)=>a-b)
  return <>
    <LiveForm auto base={base} className="finder"><input type="hidden" name="sort" value={c.requested ?? ''}/><div className="searchline"><SearchBox defaultValue={c.q} tint={tint && !c.browsing}/><button>Search</button></div>
    <FilterPanel filters={filters} active={c.active}/></LiveForm>
    <div className="results"><h2>{c.results.length} {c.results.length===1?'product':'products'}</h2>{c.browsing&&<Link href={base} scroll={false}>Clear search &amp; filters</Link>}
      <LiveForm base={base}>
        {c.q && <input type="hidden" name="q" value={c.q}/>}
        {Object.entries(c.active).flatMap(([key,values]) => values.map(value => <input key={key+value} type="hidden" name={key} value={value}/>))}
        <SortSelect value={c.sort} options={c.sortOptions}/>
      </LiveForm>
    </div>
    {c.results.length ? <section className="rows" aria-label="Product results">{c.visible.map(p=><ProductRow key={p.slug} product={p}/>)}</section> : <p>Try another product name or loosen your filters.</p>}
    {c.pages>1 && <nav className="pager" aria-label="Pagination">
      {c.page>1 ? <Link href={href(c.page-1)} rel="prev">‹ Previous</Link> : <span aria-disabled="true">‹ Previous</span>}
      {shown.map((n,i)=><span key={n}>{i>0&&n-shown[i-1]>1&&<span className="gap">…</span>}<Link href={href(n)} aria-current={n===c.page?'page':undefined}>{n}</Link></span>)}
      {c.page<c.pages ? <Link href={href(c.page+1)} rel="next">Next ›</Link> : <span aria-disabled="true">Next ›</span>}
    </nav>}
  </>
}
