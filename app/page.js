import Link from 'next/link'
import { Header, ProductCard } from '../components/ui'
import { db } from '../lib/data'
import { patterns, levels, tags, types } from '../lib/options.mjs'
const filters = [['type','Product type',types],['pattern','Curl pattern',patterns],['porosity','Porosity',levels],['density','Density',levels],['tag','Tags',tags]]
export default async function Catalog({searchParams}) {
  const params = await searchParams
  const q = typeof params.q==='string' ? params.q.trim() : ''
  const active = Object.fromEntries(filters.filter(([key,,opts])=>opts.includes(params[key])).map(([key])=>[key,params[key]]))
  const all = await db.product.findMany({where:{bestsellerRank:{not:null}},include:{reviews:{select:{stars:true}}},orderBy:{bestsellerRank:'asc'}})
  const fields = {pattern:'patterns',porosity:'porosities',density:'densities',tag:'tags'}
  const results = all.filter(p=>(p.name+' '+p.brand).toLowerCase().includes(q.toLowerCase()) && Object.entries(active).every(([key,v])=>key==='type'?p.type===v:p[fields[key]].includes(v)))
  return <><Header/><main>
    <section className="catalog-cover">
      <div className="cover-copy">
        <h1>Find your<br/><em>curl crush.</em></h1>
        <p>Explore 100 curl-care products from <a href="https://curlwarehouse.com/collections/all?sort_by=best-selling">Curl Warehouse’s bestseller list</a>, in sales order as of December 3, 2026.</p>
      </div>
    </section>
    <form action="/" className="finder"><div className="searchline"><label className="searchbox"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search products or brands" name="q" defaultValue={q} placeholder="Search products or brands"/></label><button>Search</button></div>
    <details className="filters" open={Object.keys(active).length>0 || undefined}><summary>Filters{Object.keys(active).length?' · '+Object.keys(active).length:''}</summary><div className="filtergrid">{filters.map(([key,label,opts])=><label key={key}>{label}<select name={key} defaultValue={active[key]||''}><option value="">Any</option>{opts.map(v=><option key={v}>{v}</option>)}</select></label>)}</div><button>Apply filters</button></details></form>
    <div className="results"><h2>{results.length} {results.length===1?'product':'products'}</h2>{(q || Object.keys(active).length>0)&&<Link href="/">Clear search &amp; filters</Link>}</div>
    {results.length ? <section className="gallery" aria-label="Product results">{results.map(p=><ProductCard key={p.slug} product={p}/>)}</section> : <p>Try another product name or loosen your filters.</p>}
  </main></>
}
